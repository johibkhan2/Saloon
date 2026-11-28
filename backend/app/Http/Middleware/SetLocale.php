<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        $locale = $request->query('lang')
            ?? $request->header('Accept-Language')
            ?? session('locale')
            ?? config('app.locale', 'en');

        if (strlen($locale) > 2) {
            $locale = substr($locale, 0, 2);
        }

        app()->setLocale($locale);
        return $next($request);
    }
}
