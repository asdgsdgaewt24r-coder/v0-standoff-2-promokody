#!/bin/bash
# ─────────────────────────────────────────────
#  rebrand.sh — уникализация проекта
#  Использование:
#    bash scripts/rebrand.sh \
#      --brand "VAULT" \
#      --domain "lampcourse.click" \
#      --email "admin@lampcourse.click" \
#      --ym-id "12345678"
# ─────────────────────────────────────────────

set -e

BRAND=""
DOMAIN=""
EMAIL=""
YM_ID=""

# Парсим аргументы
while [[ $# -gt 0 ]]; do
  case $1 in
    --brand)   BRAND="$2";  shift 2 ;;
    --domain)  DOMAIN="$2"; shift 2 ;;
    --email)   EMAIL="$2";  shift 2 ;;
    --ym-id)   YM_ID="$2";  shift 2 ;;
    *) echo "Неизвестный аргумент: $1"; exit 1 ;;
  esac
done

# Проверяем обязательные параметры
if [[ -z "$BRAND" || -z "$DOMAIN" || -z "$EMAIL" ]]; then
  echo "Ошибка: --brand, --domain и --email обязательны."
  echo "Пример: bash scripts/rebrand.sh --brand VAULT --domain lampcourse.click --email admin@lampcourse.click --ym-id 12345678"
  exit 1
fi

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TARGETS=$(find "$ROOT" \
  -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.json" -o -name "*.txt" -o -name "*.xml" -o -name "*.webmanifest" \) \
  ! -path "*/node_modules/*" \
  ! -path "*/.next/*" \
  ! -path "*/scripts/rebrand.sh")

echo "──────────────────────────────────────"
echo " Бренд:   $BRAND"
echo " Домен:   $DOMAIN"
echo " Email:   $EMAIL"
echo " YM ID:   ${YM_ID:-'не задан (убираем из кода)'}"
echo "──────────────────────────────────────"

escape_sed() {
  # Экранируем спецсимволы sed в строке замены
  echo "$1" | sed 's/[&/\]/\\&/g'
}

replace() {
  local from="$1"
  local to
  to=$(escape_sed "$2")
  echo "$TARGETS" | while read -r file; do
    if grep -q "$from" "$file" 2>/dev/null; then
      sed -i "s|$from|$to|g" "$file"
      echo "  [ok] $file  ($from → $2)"
    fi
  done
}

echo ""
echo "1. Заменяем старые бренды → $BRAND"
replace "SO2Guide"   "$BRAND"
replace "so2guide"   "$(echo "$BRAND" | tr '[:upper:]' '[:lower:]')"

echo ""
echo "2. Заменяем старые домены → $DOMAIN"
replace "oadd\.ru"          "$DOMAIN"
replace "standoff2codes\.ru" "$DOMAIN"
replace "checkadf\.ru"      "$DOMAIN"
replace "lampcourse\.click" "$DOMAIN"

echo ""
echo "3. Заменяем email → $EMAIL"
replace "hello@oadd\.ru"   "$EMAIL"
replace "admin@lampcourse\.click" "$EMAIL"

echo ""
echo "4. Заменяем дефолтные URL → https://$DOMAIN"
replace "https://t\.me/standoff2codes" "https://$DOMAIN"
replace "https://standoff2codes\.ru"   "https://$DOMAIN"
replace "https://lampcourse\.click"    "https://$DOMAIN"

echo ""
echo "5. Яндекс.Метрика"
if [[ -n "$YM_ID" ]]; then
  replace "process\.env\.NEXT_PUBLIC_YM_ID ?? ''" "process.env.NEXT_PUBLIC_YM_ID ?? ''"
  # Прописываем в .env
  ENV_FILE="$ROOT/.env"
  if grep -q "NEXT_PUBLIC_YM_ID" "$ENV_FILE" 2>/dev/null; then
    sed -i "s|NEXT_PUBLIC_YM_ID=.*|NEXT_PUBLIC_YM_ID=$YM_ID|" "$ENV_FILE"
  else
    echo "NEXT_PUBLIC_YM_ID=$YM_ID" >> "$ENV_FILE"
  fi
  echo "  [ok] .env → NEXT_PUBLIC_YM_ID=$YM_ID"
else
  echo "  [skip] YM ID не задан — счётчик отключён"
fi

echo ""
echo "──────────────────────────────────────"
echo " Готово! Теперь пересобери проект:"
echo " cd /var/www/html/app && pnpm build && pm2 restart nextapp"
echo "──────────────────────────────────────"
