<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    /**
     * Handle incoming request with Multi-Role RBAC authorization.
     * Admin has full universal bypass. Owner has business management access.
     * Customer has restricted access (bookings only, cannot delete or access admin entities).
     */
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        // 1. Resolve role from Authenticated User or Live Studio Simulation Header (X-User-Role)
        $userRole = 'customer';
        if ($request->user() && $request->user()->role) {
            $userRole = strtolower($request->user()->role);
        } elseif ($request->header('X-User-Role')) {
            $userRole = strtolower($request->header('X-User-Role'));
        }

        // 2. Super-Admin bypass
        if ($userRole === 'admin') {
            return $next($request);
        }

        // 3. If no specific roles required, allow through
        if (empty($roles)) {
            return $next($request);
        }

        // 4. Flatten and sanitize allowed roles
        $allowedRoles = [];
        foreach ($roles as $r) {
            $parts = explode(',', strtolower($r));
            foreach ($parts as $p) {
                $allowedRoles[] = trim($p);
            }
        }

        // 5. Verify membership
        if (in_array($userRole, $allowedRoles, true)) {
            return $next($request);
        }

        return response()->json([
            'error' => 'Forbidden: RBAC Access Denied',
            'message' => "Role [{$userRole}] does not have permission to access this resource.",
            'required_roles' => $allowedRoles,
            'active_role' => $userRole,
            'hint' => 'Customers have self-service booking access only. Admin/Owner access is required for this action.'
        ], 403);
    }
}
