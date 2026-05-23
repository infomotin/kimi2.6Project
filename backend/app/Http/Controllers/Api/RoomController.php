<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Room;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RoomController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'room_type_id' => 'required|exists:room_types,id',
            'room_number' => 'required|string|max:255',
            'status' => 'sometimes|string|in:available,occupied,maintenance',
        ]);

        $room = Room::create($validated);
        return response()->json($room, 201);
    }

    public function update(Request $request, Room $room): JsonResponse
    {
        $validated = $request->validate([
            'room_number' => 'sometimes|string|max:255',
            'status' => 'sometimes|string|in:available,occupied,maintenance',
        ]);

        $room->update($validated);
        return response()->json($room);
    }

    public function destroy(Room $room): JsonResponse
    {
        $room->delete();
        return response()->json(['message' => 'Room deleted']);
    }

    public function batchStore(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'room_type_id' => 'required|exists:room_types,id',
            'rooms' => 'required|array',
            'rooms.*.room_number' => 'required|string|max:255',
        ]);

        $rooms = [];
        foreach ($validated['rooms'] as $roomData) {
            $rooms[] = Room::create([
                'room_type_id' => $validated['room_type_id'],
                'room_number' => $roomData['room_number'],
            ]);
        }

        return response()->json($rooms, 201);
    }
}
