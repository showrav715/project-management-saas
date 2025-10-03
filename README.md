
## Requirements

- PHP >= 8.2
- Laravel >= 12.x
- MySQL
- Node.js & npm
- Composer

## Installation and Setup

Clone the repository and move into the project folder:

`git clone https://github.com/showrav715/project-management-saas.git && cd project-management-saas.git`

Install backend and frontend dependencies with Composer and npm:

`composer install && npm install`

Copy the example environment file and generate an app key:

`cp .env.example .env && php artisan key:generate`

Update your `.env` file with database credentials:

`DB_DATABASE=`
`DB_USERNAME=`
`DB_PASSWORD=`



Run database migrations and start the queue worker:

`php artisan migrate && php artisan queue:work`


Serve the Laravel app and build frontend assets:

`php artisan serve && npm run dev`

## Usage

Open the application in your browser at `http://localhost:8000`,

 
