<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TenantController extends Controller
{
    public function index(): JsonResponse
    {
        $tenants = Tenant::withCount(['users', 'hotels'])->paginate(20);
        return response()->json($tenants);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:tenants',
            'subdomain' => 'required|string|max:255|unique:tenants|regex:/^[a-z0-9-]+$/',
            'subscription_plan' => 'sometimes|string|in:free,basic,premium',
        ]);

        $tenant = Tenant::create($validated);

        return response()->json($tenant, 201);
    }

    public function show(Tenant $tenant): JsonResponse
    {
        return response()->json($tenant->load(['users', 'hotels']));
    }

    public function update(Request $request, Tenant $tenant): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|string|email|max:255|unique:tenants,email,' . $tenant->id,
            'subdomain' => 'sometimes|string|max:255|unique:tenants,subdomain,' . $tenant->id . '|regex:/^[a-z0-9-]+$/',
            'is_active' => 'sometimes|boolean',
            'subscription_plan' => 'sometimes|string|in:free,basic,premium',
        ]);

        $tenant->update($validated);

        return response()->json($tenant);
    }

    public function destroy(Tenant $tenant): JsonResponse
    {
        $tenant->delete();
        return response()->json(['message' => 'Tenant deleted']);
    }

    public function stats(Tenant $tenant): JsonResponse
    {
        return response()->json([
            'total_users' => $tenant->users()->count(),
            'total_hotels' => $tenant->hotels()->count(),
            'total_bookings' => $tenant->hotels()->withCount('rooms')->get()->sum('rooms_count'),
        ]);
    }
}
