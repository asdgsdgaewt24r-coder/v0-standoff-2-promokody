# Деплой на свой сервер

## Требования

- Node.js 20+
- pnpm 9+
- Supabase проект (существующий)

---

## 1. Переменные окружения

Скопируй `.env.example` в `.env.local` и заполни все значения:

```bash
cp .env.example .env.local
```

### Генерация VAPID-ключей (один раз)

```bash
npx web-push generate-vapid-keys
```

Вставь результат в `.env.local`:
- `NEXT_PUBLIC_VAPID_PUBLIC_KEY` — публичный ключ
- `VAPID_PRIVATE_KEY` — приватный ключ

---

## 2. Сборка

```bash
pnpm install
pnpm build
```

---

## 3. Запуск

```bash
pnpm start
# Сервер запустится на http://localhost:3000
```

Для работы в фоне рекомендуется PM2:

```bash
npm install -g pm2
pm2 start "pnpm start" --name standoff2
pm2 save
pm2 startup
```

---

## 4. Nginx (reverse proxy)

Пример конфига `/etc/nginx/sites-available/standoff2`:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Активируй и перезапусти:

```bash
ln -s /etc/nginx/sites-available/standoff2 /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
```

Добавь HTTPS через Certbot:

```bash
certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

---

## 5. Переменные окружения в продакшне

На сервере задай переменные через systemd или PM2 ecosystem file, а не через `.env.local` в репозитории.

Пример `ecosystem.config.js` для PM2:

```js
module.exports = {
  apps: [{
    name: 'standoff2',
    script: 'node_modules/.bin/next',
    args: 'start',
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
      NEXT_PUBLIC_SUPABASE_URL: '...',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: '...',
      SUPABASE_SERVICE_ROLE_KEY: '...',
      NEXT_PUBLIC_VAPID_PUBLIC_KEY: '...',
      VAPID_PRIVATE_KEY: '...',
      VAPID_EMAIL: 'mailto:admin@yourdomain.com',
    }
  }]
}
```

---

## 6. Service Worker и Push-уведомления

- SW регистрируется автоматически при открытии сайта
- HTTPS обязателен для Push API (localhost работает без HTTPS)
- При смене VAPID-ключей все существующие подписки станут недействительными — пользователям придётся снова разрешить уведомления

---

## 7. Аналитика геолокации

По умолчанию страна/город определяется из заголовков:
- `cf-ipcountry` / `cf-ipcity` — если сервер за Cloudflare
- `x-vercel-ip-country` — если на Vercel

Без прокси значения будут `null`. Для определения геолокации без CDN можно добавить MaxMind GeoIP или `geoip-lite`.
