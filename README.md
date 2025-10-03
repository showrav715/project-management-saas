# Project Management SaaS - Installation Guide

# Requirements:
# PHP >= 8.2, Composer >= 2, MySQL >= 8.0, Node.js >= 18
# (Optional) Redis for queues

# 1. Clone & install backend
git clone https://github.com/showrav715/project-management-saas.git
cd project-management-saas
composer install
cp .env.example .env
php artisan key:generate

# 2. Configure .env
# Set database & queue connection:
DB_DATABASE=project_management_saas
DB_USERNAME=your_username
DB_PASSWORD=your_password
QUEUE_CONNECTION=database

# 3. Setup database
php artisan migrate --seed

# 4. Install frontend
npm install

# 5. Run services (in separate terminals)
php artisan serve         # Laravel app
php artisan queue:work    # Queue worker
npm run dev               # React frontend (Vite)

# Access:
# Backend → http://localhost:8000
# Frontend → http://localhost:5173

# Production tips:
# Use Redis for queues, run workers with Supervisor or Horizon,
# configure mail in .env for notifications, and serve with Nginx/Caddy.
