<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class TenantMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        if (auth()->check()) {
            $company = auth()->user()->company;

            if (!$company || !$company->is_active) {
                auth()->logout();
                return redirect()->route('login')->with('error', 'Company account is inactive.');
            }

            config(['app.current_company' => $company]);
        }

        return $next($request);
    }
}
