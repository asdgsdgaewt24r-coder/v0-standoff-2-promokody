# Standoff 2 Promo Codes

A modern gaming website for sharing exclusive Standoff 2 promo codes with analytics, push notifications, and admin panel.

## Features

- 🎮 **Dark Gaming Theme** - Optimized for gaming audience with orange accent colors
- 🔔 **Push Notifications** - Send notifications to all subscribed users
- 📊 **Analytics Dashboard** - Track visits and clicks
- 🎯 **Admin Panel** - Manage codes, notifications, and settings
- 📱 **Responsive Design** - Works on all devices
- ✨ **Animated Effects** - Floating particles and smooth transitions

## Tech Stack

- **Frontend**: Next.js 16 with React 19
- **Database**: PostgreSQL (собственный сервер, через `pg`)
- **Styling**: Tailwind CSS v4
- **Authentication**: Custom JWT (bcrypt + sessions)
- **Analytics**: Custom event tracking

## Setup Instructions

### 1. Environment Variables

Make sure you have these environment variables set in your Vercel project:

- `DATABASE_URL` - PostgreSQL connection string: `postgresql://user:password@host:5432/dbname`
- `DATABASE_SSL` - Set to `true` if your server uses SSL, `false` for local server

### 2. Database Setup

Run the migration script to create all necessary tables:

```bash
DATABASE_URL=postgresql://... node scripts/001_create_tables.js
```

The migration will create:
- `site_settings` - Configuration table
- `analytics` - Visit and click tracking
- `push_subscriptions` - User push notification subscriptions
- `push_notifications` - Notification history
- `notification_delivery` - Delivery status tracking

### 3. Deploy

Push to your GitHub repository and Vercel will automatically deploy on every commit.

## Usage

### Landing Page

- **URL**: `/`
- The main landing page with hero section, features, and latest codes
- Animated particles background
- Displays stats and call-to-action buttons

### Redirect Page

- **URL**: `/go`
- Tracks clicks and redirects users to Telegram
- Used for analytics purposes

### Admin Dashboard

- **URL**: `/admin`
- **Password**: `admin2024` (change this in production!)
- Features:
  - **Analytics Tab**: View visits and clicks
  - **Notifications Tab**: Send push notifications to all subscribers
  - **Subscriptions Tab**: View total active subscriptions
  - **Settings Tab**: Configure redirect URL

## API Routes

### POST `/api/analytics`

Track page visits and clicks.

```json
{
  "event_type": "visit" | "click",
  "visitor_id": "optional_visitor_id"
}
```

### POST `/api/push/subscribe`

Subscribe a user to push notifications.

```json
{
  "endpoint": "push_endpoint_url",
  "keys": {
    "p256dh": "key",
    "auth": "key"
  }
}
```

### POST `/api/push/unsubscribe`

Unsubscribe a user from push notifications.

```json
{
  "endpoint": "push_endpoint_url"
}
```

## Dark Theme Colors

- **Primary**: `#ff6b35` (Orange)
- **Secondary**: `#1a2847` (Dark Blue)
- **Background**: `#0a0e27` (Very Dark Blue)
- **Accent**: `#e94560` (Red/Pink)
- **Surface**: `#16213e` (Dark Blue)
- **Border**: `#2a3f5f` (Muted Blue)
- **Text**: `#ffffff` (White)
- **Muted**: `#8892a0` (Gray)

## Performance Optimizations

- Service Worker for offline support
- Image optimization with Next.js
- CSS-in-JS for component styling
- Debounced analytics tracking
- Optimized push notifications with batch sending

## Security

- Row Level Security (RLS) on all database tables
- No authentication required for public features (as per requirements)
- Admin panel protected with password (upgrade to proper auth in production)
- Environment variables for sensitive data
- Secure headers with Vercel

## Future Enhancements

- Email notifications
- User accounts and profiles
- Promo code verification
- Social media integration
- Advanced analytics with charts
- Multi-language support
- Dark/Light theme toggle

## Support

For issues or questions, create an issue in the repository.

## License

© 2024 Standoff 2 Codes. Not affiliated with PvPSoft.
