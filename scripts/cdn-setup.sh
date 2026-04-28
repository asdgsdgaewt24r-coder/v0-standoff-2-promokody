#!/usr/bin/env bash
#
# scripts/cdn-setup.sh
# ----------------------------------------------------------------------
# Автоматически создаёт в ServerSpace CDN два location:
#   /api/*    — с правильным CORS и заголовками no-store
#   /admin/*  — с правильным CORS и заголовками no-store
# и (опционально) очищает кеш CDN после изменений.
#
# ИСПОЛЬЗОВАНИЕ:
#
#   export SS_API_TOKEN="ваш_токен_от_serverspace"
#   bash scripts/cdn-setup.sh --domain udgiz.ru
#
# или передать токен флагом:
#   bash scripts/cdn-setup.sh --domain udgiz.ru --token xxx
#
# Если у тебя несколько CDN-ресурсов, можно сразу указать ID:
#   bash scripts/cdn-setup.sh --resource-id 12345
#
# Опции:
#   --domain <name>      доменное имя CDN-ресурса (например udgiz.ru)
#   --resource-id <id>   прямой ID CDN-ресурса (если знаешь)
#   --token <key>        API-токен ServerSpace (можно через env SS_API_TOKEN)
#   --origin <url>       https://udgiz.ru — origin для CORS Allowed origins
#                        (по умолчанию вычисляется из --domain)
#   --base <url>         base URL API (по умолчанию https://api.serverspace.us)
#   --skip-purge         не очищать кеш после настройки
#   --dry-run            ничего не отправлять, только показать что будет
#
# Требует: curl, jq
# ----------------------------------------------------------------------

set -euo pipefail

# ---------- defaults ----------
API_BASE="${SS_API_BASE:-https://api.serverspace.us}"
TOKEN="${SS_API_TOKEN:-}"
DOMAIN=""
RESOURCE_ID=""
ORIGIN=""
SKIP_PURGE=0
DRY_RUN=0

# ---------- parse args ----------
while [[ $# -gt 0 ]]; do
  case "$1" in
    --domain)       DOMAIN="$2"; shift 2 ;;
    --resource-id)  RESOURCE_ID="$2"; shift 2 ;;
    --token)        TOKEN="$2"; shift 2 ;;
    --origin)       ORIGIN="$2"; shift 2 ;;
    --base)         API_BASE="$2"; shift 2 ;;
    --skip-purge)   SKIP_PURGE=1; shift ;;
    --dry-run)      DRY_RUN=1; shift ;;
    -h|--help)
      sed -n '2,30p' "$0"; exit 0 ;;
    *) echo "Unknown arg: $1"; exit 1 ;;
  esac
done

# ---------- checks ----------
command -v curl >/dev/null || { echo "curl is required"; exit 1; }
command -v jq   >/dev/null || { echo "jq is required (apt install jq)"; exit 1; }

if [[ -z "$TOKEN" ]]; then
  echo "ERROR: укажи API-токен через --token или env SS_API_TOKEN"
  exit 1
fi
if [[ -z "$DOMAIN" && -z "$RESOURCE_ID" ]]; then
  echo "ERROR: нужно указать --domain или --resource-id"
  exit 1
fi
if [[ -z "$ORIGIN" && -n "$DOMAIN" ]]; then
  ORIGIN="https://$DOMAIN"
fi

AUTH=( -H "X-API-KEY: $TOKEN" -H "Content-Type: application/json" )

say()  { printf '\n\033[1;36m▶ %s\033[0m\n' "$*"; }
ok()   { printf '  \033[1;32m✓\033[0m %s\n' "$*"; }
warn() { printf '  \033[1;33m!\033[0m %s\n' "$*"; }
err()  { printf '  \033[1;31m✗\033[0m %s\n' "$*"; }

# ---------- request helper ----------
req() {
  # req METHOD PATH [BODY]
  local method="$1" path="$2" body="${3:-}"
  if [[ "$DRY_RUN" -eq 1 ]]; then
    echo "[dry-run] $method $API_BASE$path"
    [[ -n "$body" ]] && echo "          body: $body"
    echo '{"dry":true}'
    return 0
  fi
  if [[ -n "$body" ]]; then
    curl -sS -X "$method" "$API_BASE$path" "${AUTH[@]}" -d "$body"
  else
    curl -sS -X "$method" "$API_BASE$path" "${AUTH[@]}"
  fi
}

# ---------- 1. resolve resource id by domain ----------
if [[ -z "$RESOURCE_ID" ]]; then
  say "Ищу CDN-ресурс для домена $DOMAIN"
  resp=$(req GET "/cdn/resources" || echo "{}")
  RESOURCE_ID=$(echo "$resp" | jq -r --arg d "$DOMAIN" '
    (.resources // .data // . // [])
    | (if type=="array" then . else (.items // []) end)
    | map(select(
        (.cname == $d) or
        (.domain == $d) or
        (.name == $d) or
        ((.domains // []) | any(. == $d))
      ))
    | .[0].id // empty
  ')
  if [[ -z "$RESOURCE_ID" || "$RESOURCE_ID" == "null" ]]; then
    err "Не нашёл CDN-ресурс для $DOMAIN. Проверь имя или укажи --resource-id."
    echo "Сырой ответ /cdn/resources:"
    echo "$resp" | jq '.' 2>/dev/null || echo "$resp"
    exit 1
  fi
  ok "Resource ID: $RESOURCE_ID"
fi

# ---------- 2. payload templates ----------

# CORS-настройки общие для /api/* и /admin/*:
# — все методы, allow credentials, явный origin (а не *), Set-Cookie в exposed
build_location_payload() {
  local pattern="$1"
  jq -n \
    --arg pattern "$pattern" \
    --arg origin "$ORIGIN" \
    '{
      pattern: $pattern,
      cors: {
        allow_credentials: true,
        allowed_methods: ["GET","HEAD","OPTIONS","POST","PUT","PATCH","DELETE"],
        allowed_headers: ["Content-Type","Cache-Control","User-Agent","Range","Cookie","Authorization","X-Requested-With"],
        allowed_origins: [$origin],
        exposed_headers: ["Set-Cookie"],
        preflight_max_age: 1800
      },
      headers: [
        { name: "Cache-Control",     value: "no-store, no-cache, must-revalidate, max-age=0" },
        { name: "CDN-Cache-Control", value: "no-store" },
        { name: "Pragma",            value: "no-cache" },
        { name: "Expires",           value: "0" }
      ]
    }'
}

# ---------- 3. create / update location ----------
upsert_location() {
  local pattern="$1"
  local payload
  payload=$(build_location_payload "$pattern")

  say "Настраиваю location: $pattern"

  # пробуем взять список locations и найти уже существующий
  local list
  list=$(req GET "/cdn/resources/$RESOURCE_ID/locations" || echo "{}")
  local existing_id
  existing_id=$(echo "$list" | jq -r --arg p "$pattern" '
    (.locations // .data // . // [])
    | (if type=="array" then . else (.items // []) end)
    | map(select(.pattern == $p or .path == $p))
    | .[0].id // empty
  ')

  local resp
  if [[ -n "$existing_id" && "$existing_id" != "null" ]]; then
    warn "Location уже существует (id=$existing_id), обновляю"
    resp=$(req PUT "/cdn/resources/$RESOURCE_ID/locations/$existing_id" "$payload" || echo "{}")
  else
    resp=$(req POST "/cdn/resources/$RESOURCE_ID/locations" "$payload" || echo "{}")
  fi

  if echo "$resp" | jq -e '.id // .location.id // .data.id' >/dev/null 2>&1; then
    ok "OK: $(echo "$resp" | jq -r '.id // .location.id // .data.id')"
  elif [[ "$DRY_RUN" -eq 1 ]]; then
    ok "(dry-run, реально не отправлено)"
  else
    err "Ответ от API:"
    echo "$resp" | jq '.' 2>/dev/null || echo "$resp"
  fi
}

upsert_location "/api/*"
upsert_location "/admin/*"

# ---------- 4. purge cache ----------
if [[ "$SKIP_PURGE" -eq 0 ]]; then
  say "Очищаю кеш CDN"
  resp=$(req POST "/cdn/resources/$RESOURCE_ID/purge" '{"type":"all"}' || echo "{}")
  if [[ "$DRY_RUN" -eq 1 ]]; then
    ok "(dry-run)"
  else
    ok "Запрос на purge отправлен. Ответ:"
    echo "$resp" | jq '.' 2>/dev/null || echo "$resp"
  fi
fi

say "Готово"
echo "Проверь: curl -I https://$DOMAIN/api/admin/session"
echo "В заголовках должно быть: cdn-cache-control: no-store, x-cache: MISS/BYPASS"
