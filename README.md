# NewApp — Full-Stack Application
Generated autonomously by **VeloceAI**

## Project Architecture
- **Backend:** Laravel 11 REST API (Location: `./backend`)
- **Database:** MySQL 8
- **Frontend:** React 18+ Vite + Tailwind CSS (Location: `./frontend`)

## Quickstart Run Instructions

### 1. Start Backend (Laravel)
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```
Backend API will be available at: http://localhost:8000

### 2. Start Frontend (React)
```bash
cd frontend
npm install
npm run dev
```
Frontend Web App will be available at: http://localhost:5173
