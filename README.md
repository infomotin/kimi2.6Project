# 🏨 Online Hotel Booking SaaS

A complete multi-tenant hotel booking SaaS platform built with Laravel (backend) and React + Tailwind CSS (frontend).

## Architecture

```
├── backend/          # Laravel API
│   ├── app/
│   │   ├── Http/Controllers/Api/  # API Controllers
│   │   ├── Models/                # Eloquent Models
│   │   └── Http/Middleware/       # Role & Tenant middleware
│   ├── database/migrations/       # Database schema
│   ├── routes/api.php             # API routes
│   └── config/                    # Configuration
├── frontend/         # React SPA
│   └── src/
│       ├── pages/                 # Page components
│       ├── components/            # Shared components
│       ├── context/               # Auth context
│       └── services/              # API service
└── README.md
```

## Features

- **Multi-tenant SaaS**: Tenants (hotels) have isolated data
- **Role-based access**: Guest, Admin, Super Admin
- **Room inventory**: Room types with individual rooms
- **Real-time availability**: Check room availability by dates
- **Stripe payments**: Subscription billing for tenants
- **Dark-mode UI**: Clean, professional dark theme
- **Responsive**: Mobile-friendly design

## Prerequisites

- PHP 8.1+
- Composer
- Node.js 18+
- MySQL 5.7+
- Stripe account (for payment features)

## Setup Instructions

### 1. Database Setup

Create a MySQL database:
```sql
CREATE DATABASE hotel_booking;
```

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your database credentials and Stripe keys
composer install
php artisan key:generate
php artisan migrate
php artisan db:seed
php artisan serve
```

The API will run at `http://localhost:8000`.

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will run at `http://localhost:5173`.

### 4. Stripe Configuration (Optional)

Set these in `backend/.env`:
```env
STRIPE_KEY=pk_test_your_key
STRIPE_SECRET=sk_test_your_secret
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
```

For Stripe webhooks (local dev):
```bash
stripe listen --forward-to localhost:8000/api/stripe/webhook
```

## Default Users (after seeding)

| Role | Email | Password |
|---|---|---|
| Super Admin | admin@hotelbooking.com | password |
| Tenant Admin | manager@grandhorizon.com | password |
| Guest | guest@example.com | password |

## API Routes

### Public
- `POST /api/register` - Create account
- `POST /api/login` - Login
- `GET /api/hotels` - List hotels
- `GET /api/hotels/{id}` - Hotel details
- `GET /api/hotels/{id}/room-types` - Room types
- `GET /api/hotels/{id}/available-rooms` - Check availability
- `POST /api/stripe/webhook` - Stripe webhook

### Authenticated (Guest)
- `GET /api/profile` - User profile
- `PUT /api/profile` - Update profile
- `GET /api/bookings` - My bookings
- `POST /api/bookings` - Create booking
- `POST /api/check-availability` - Check room availability

### Admin (Tenant)
- `GET /api/tenant/hotels` - My hotels
- `POST /api/hotels` - Create hotel
- `PUT/POST/DELETE /api/hotels/*` - Manage hotels
- `POST /api/room-types` - Manage room types
- `POST /api/rooms` - Manage rooms
- `GET /api/dashboard/tenant` - Dashboard stats

### Super Admin
- `GET/POST/PUT/DELETE /api/tenants` - Manage tenants
- `GET /api/dashboard/super-admin` - Dashboard stats
- `POST /api/create-subscription-checkout` - Create Stripe checkout

## Frontend Routes

| Path | Access | Page |
|---|---|---|
| `/` | Public | Home/Landing |
| `/hotels` | Public | Browse hotels |
| `/hotels/:id` | Public | Hotel detail & booking |
| `/login` | Guest | Login |
| `/register` | Guest | Register |
| `/profile` | Auth | User profile |
| `/my-bookings` | Auth (Guest) | My bookings |
| `/admin` | Admin | Admin dashboard |
| `/admin/hotels` | Admin | Manage hotels |
| `/admin/rooms` | Admin | Manage rooms |
| `/admin/bookings` | Admin | All bookings |
| `/super-admin` | Super Admin | SaaS dashboard |
| `/super-admin/tenants` | Super Admin | Manage tenants |

## Tech Stack

- **Backend**: Laravel 11, Sanctum, Stripe PHP
- **Frontend**: React 19, Vite, Tailwind CSS v4, React Router, Axios, Lucide Icons
- **Database**: MySQL
