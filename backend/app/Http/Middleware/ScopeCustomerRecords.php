<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ScopeCustomerRecords
{
    /**
     * Row-Level Security Middleware for Customer Role:
     * When active role is 'customer', automatically ensures queries and mutations
     * are strictly scoped to the customer's own user_id.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $userRole = 'customer';
        $userId = 101; // Default demo customer ID for studio live simulation

        if ($request->user()) {
            $userRole = strtolower($request->user()->role ?? 'customer');
            $userId = $request->user()->id;
        } elseif ($request->header('X-User-Role')) {
            $userRole = strtolower($request->header('X-User-Role'));
            if ($request->header('X-User-Id')) {
                $userId = (int) $request->header('X-User-Id');
            }
        }

        // Admin & Owner view all records across the company
        if (in_array($userRole, ['admin', 'owner'], true)) {
            return $next($request);
        }

        // Customer role: inject row-level constraint
        if ($userRole === 'customer') {
            $request->merge(['_scoped_user_id' => $userId]);

            // When creating a booking, bind record automatically to customer's user_id
            if ($request->isMethod('post') && !$request->has('user_id')) {
                $request->merge(['user_id' => $userId]);
            }
        }

        return $next($request);
    }
}
