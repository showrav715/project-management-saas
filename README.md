# Project Management SaaS - Complete Installation Guide

# This project is a multi-tenant Project Management SaaS application
# built with Laravel, React, Vite, TailwindCSS, MySQL, and a queue system.
# It includes role-based access control, task management, background jobs, 
# notifications, and a modern React frontend.

# Prerequisites (make sure these are installed on your system):
# - PHP >= 8.2
# - Composer >= 2
# - MySQL >= 8.0
# - Node.js >= 18
# - (Optional but recommended) Redis for queues

# --------------------------------------------------
# 1. Clone the repository and install backend dependencies
# --------------------------------------------------
git clone https://github.com/yourusername/project-management-saas.git
cd project-management-saas
composer install
cp .env.example .env
php artisan key:generate

# --------------------------------------------------
# 2. Configure your .env file
# --------------------------------------------------
# Update database and queue settings, for example:
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=project_management_saas
DB_USERNAME=your_username
DB_PASSWORD=your_password
QUEUE_CONNECTION=database

# --------------------------------------------------
# 3. Run database migrations and seeders
# --------------------------------------------------
php artisan migrate

# --------------------------------------------------
# 4. Install frontend dependencies
# --------------------------------------------------
npm install

# --------------------------------------------------
# 5. Start the application (use 3 separate terminals)
# --------------------------------------------------

# Terminal 1 - Start Laravel development server
php artisan serve

# Terminal 2 - Start the queue worker (for background jobs & notifications)
php artisan queue:work

# Terminal 3 - Start the Vite development server (for React frontend)
npm run dev

# --------------------------------------------------
# 6. Access the application
# --------------------------------------------------
# Backend (Laravel API / App): http://localhost:8000

# --------------------------------------------------
# 7. Production recommendations
# --------------------------------------------------
# - Use Redis as the queue driver instead of database for performance
# - Use Supervisor or Laravel Horizon to manage and monitor queue workers
# - Configure mail settings in .env to enable task notification emails
# - Use a web server like Nginx or Caddy as a reverse proxy for Laravel & Vite builds

# --------------------------------------------------
# Installation and setup complete! 🎉
