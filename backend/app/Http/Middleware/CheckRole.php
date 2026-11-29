<?php
namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    /**
     * Handle an incoming request with role verification.
     */
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        $user = $request->user();
        if (! $user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthenticated: Please log in with valid credentials.'
            ], 401);
        }

        $userRole = strtolower($user->role ?? ($user->role_name ?? 'student'));

        if (! in_array($userRole, array_map('strtolower', $roles))) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized: Insufficient role permissions for this endpoint.',
                'required_roles' => $roles,
                'current_role' => $userRole
            ], 403);
        }

        return $next($request);
    }
}
