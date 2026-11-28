<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\DeleteCustomerController;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ServiceController;
use App\Http\Controllers\Api\StylistController;
use App\Http\Controllers\Api\AppointmentController;
use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\AuthController;

/*
|--------------------------------------------------------------------------
| API Routes for Saloon
|--------------------------------------------------------------------------
*/

// Public Authentication Endpoints
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

// Health Check
Route::get('/health', function () {
    return response()->json(['status' => 'healthy', 'app' => 'Saloon', 'version' => '1.0']);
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
    Route::apiResource('delete_customers', DeleteCustomerController::class);
    Route::apiResource('customers', CustomerController::class);
    Route::apiResource('services', ServiceController::class);
    Route::apiResource('stylists', StylistController::class);
    Route::apiResource('appointments', AppointmentController::class);
    Route::apiResource('clients', ClientController::class);
});
