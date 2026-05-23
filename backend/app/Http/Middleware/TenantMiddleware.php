<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class TenantMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && !$user->isSuperAdmin() && !$user->tenant_id) {
            return response()->json(['message' => 'No tenant assigned'], 403);
        }

        if ($user && $user->tenant && !$user->tenant->is_active) {
            return response()->json(['message' => 'Tenant account is inactive'], 403);
        }

        return $next($request);
    }
}
