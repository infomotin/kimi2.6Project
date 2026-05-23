<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Hotel;
use App\Models\Room;
use App\Models\RoomType;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HotelController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Hotel::where('is_active', true)->with(['roomTypes']);

        if ($request->city) {
            $query->where('city', 'like', '%' . $request->city . '%');
        }

        $hotels = $query->paginate(12);
        return response()->json($hotels);
    }

    public function show(Hotel $hotel): JsonResponse
    {
        $hotel->load(['roomTypes.rooms']);
        return response()->json($hotel);
    }

    public function tenantHotels(Request $request): JsonResponse
    {
        $tenantId = $request->user()->tenant_id;
        $hotels = Hotel::where('tenant_id', $tenantId)->with(['roomTypes'])->get();
        return response()->json($hotels);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'nullable|string',
            'description' => 'nullable|string',
            'city' => 'nullable|string|max:255',
            'country' => 'nullable|string|max:255',
            'image' => 'nullable|string',
        ]);

        $validated['tenant_id'] = $request->user()->tenant_id;
        $hotel = Hotel::create($validated);

        return response()->json($hotel, 201);
    }

    public function update(Request $request, Hotel $hotel): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'address' => 'nullable|string',
            'description' => 'nullable|string',
            'city' => 'nullable|string|max:255',
            'country' => 'nullable|string|max:255',
            'image' => 'nullable|string',
            'is_active' => 'sometimes|boolean',
        ]);

        $hotel->update($validated);
        return response()->json($hotel);
    }

    public function destroy(Hotel $hotel): JsonResponse
    {
        $hotel->delete();
        return response()->json(['message' => 'Hotel deleted']);
    }

    public function roomTypes(Hotel $hotel): JsonResponse
    {
        return response()->json($hotel->roomTypes()->with('rooms')->get());
    }

    public function availableRooms(Request $request, Hotel $hotel): JsonResponse
    {
        $request->validate([
            'check_in' => 'required|date',
            'check_out' => 'required|date|after:check_in',
        ]);

        $roomTypes = $hotel->roomTypes()->with(['rooms' => function ($q) use ($request) {
            $q->available($request->check_in, $request->check_out);
        }])->get();

        return response()->json($roomTypes);
    }
}
