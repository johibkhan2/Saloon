<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\TaskController;
use App\Http\Controllers\Api\AuthController;

/*
|--------------------------------------------------------------------------
| API Routes for NewApp
|--------------------------------------------------------------------------
*/

// Public Authentication Endpoints
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

// Health Check
Route::get('/health', function () {
    return response()->json(['status' => 'healthy', 'app' => 'NewApp', 'version' => '1.0']);
});

// Multi-Role RBAC Protected Routes
Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/auth/user', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // Admin Only Endpoints
    Route::middleware(['role:admin'])->prefix('admin')->group(function () {
        Route::get('/overview', function() { return response()->json(['success' => true, 'role' => 'admin']); });
    });
});

// Resource CRUD API Endpoints
Route::prefix('v1')->group(function () {
    Route::apiResource('projects', ProjectController::class);
    Route::apiResource('tasks', TaskController::class);
});
