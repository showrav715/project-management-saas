<?php
// routes/api.php
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ScrapingController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\TeamController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Projects
    Route::apiResource('projects', ProjectController::class);

    // Tasks
    Route::apiResource('tasks', TaskController::class);
    Route::post('/tasks/{task}/assign-users', [TaskController::class, 'assignUsers']);
    Route::get('/projects/{project}/tasks', [TaskController::class, 'getProjectTasks']);

    // Scraping
    Route::get('/scraped-data', [ScrapingController::class, 'index']);
    Route::post('/scrape-competitors', [ScrapingController::class, 'scrape']);
    Route::get('/export-scraped-data', [ScrapingController::class, 'export']);
    Route::get('/export/download/{filename}', [ScrapingController::class, 'directExport']);

    Route::get('/team-members', [TeamController::class, 'index']);
    Route::post('/team-members', [TeamController::class, 'store']);
    Route::put('/team-members/{user}', [TeamController::class, 'update']);
    Route::delete('/team-members/{user}', [TeamController::class, 'destroy']);
});
