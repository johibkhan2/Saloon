use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\UserController;
<?php use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\OneUseController;
Route::prefix('v1')->group(function () {});
Route::apiResource('roles', RoleController::class);
Route::apiResource('users', UserController::class);

// -------------------------------------------------------------------
// Multi-Role RBAC Authorization (Admin, Owner, Customer)
// -------------------------------------------------------------------
use App\Http\Middleware\CheckRole;
use App\Http\Middleware\ScopeCustomerRecords;

// RBAC Matrix Inspector Endpoint
Route::get('/v1/rbac/matrix', function () {
    return response()->json([
        'status' => 'active',
        'roles' => [
            'admin' => [
                'title' => 'System Administrator',
                'access' => 'Full Universal Access (CRUD, Users, Logs, Settings)',
                'can_delete' => true,
                'can_manage_all' => true,
                'scope' => 'all'
            ],
            'owner' => [
                'title' => 'Business Owner',
                'access' => 'Full Business Operations Access (Staff, Appointments, Financials)',
                'can_delete' => true,
                'can_manage_all' => true,
                'scope' => 'all'
            ],
            'customer' => [
                'title' => 'Registered Customer',
                'access' => 'Self-Service Booking Access (Appointments, Bookings, Services)',
                'can_delete' => false,
                'can_manage_all' => false,
                'scope' => 'own_records_only (user_id matching)'
            ]
        ],
        'customer_allowed_modules' => ["appointments", "services"],
        'row_level_security' => 'ScopeCustomerRecords middleware active'
    ]);
});
