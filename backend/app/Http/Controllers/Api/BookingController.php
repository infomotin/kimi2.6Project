<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Room;
use App\Models\RoomType;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Stripe\PaymentIntent;
use Stripe\Stripe;

class BookingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = Booking::with(['room.roomType.hotel']);

        if ($user->isGuest()) {
            $query->where('user_id', $user->id);
        } elseif ($user->isAdmin()) {
            $query->whereHas('room.roomType.hotel', function ($q) use ($user) {
                $q->where('tenant_id', $user->tenant_id);
            });
        }

        $bookings = $query->latest()->paginate(20);
        return response()->json($bookings);
    }

    public function show(Booking $booking): JsonResponse
    {
        $booking->load(['room.roomType.hotel', 'user', 'payment']);
        return response()->json($booking);
    }

    public function checkAvailability(Request $request): JsonResponse
    {
        $request->validate([
            'room_type_id' => 'required|exists:room_types,id',
            'check_in' => 'required|date|after_or_equal:today',
            'check_out' => 'required|date|after:check_in',
        ]);

        $roomType = RoomType::findOrFail($request->room_type_id);
        $availableRooms = $roomType->rooms()
            ->available($request->check_in, $request->check_out)
            ->get();

        $nights = Carbon::parse($request->check_in)->diffInDays(Carbon::parse($request->check_out));

        return response()->json([
            'available' => $availableRooms->count() > 0,
            'available_rooms' => $availableRooms->count(),
            'total_rooms' => $roomType->rooms()->count(),
            'price_per_night' => $roomType->price_per_night,
            'total_price' => $roomType->price_per_night * $nights,
            'nights' => $nights,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'room_id' => 'required|exists:rooms,id',
            'check_in' => 'required|date|after_or_equal:today',
            'check_out' => 'required|date|after:check_in',
        ]);

        $room = Room::findOrFail($validated['room_id']);
        $nights = Carbon::parse($validated['check_in'])->diffInDays(Carbon::parse($validated['check_out']));
        $roomType = $room->roomType;
        $totalPrice = $roomType->price_per_night * $nights;

        $isAvailable = $room->bookings()
            ->where('status', '!=', 'cancelled')
            ->where(function ($q) use ($validated) {
                $q->whereBetween('check_in', [$validated['check_in'], $validated['check_out']])
                  ->orWhereBetween('check_out', [$validated['check_in'], $validated['check_out']])
                  ->orWhere(function ($q) use ($validated) {
                      $q->where('check_in', '<=', $validated['check_in'])
                        ->where('check_out', '>=', $validated['check_out']);
                  });
            })->doesntExist();

        if (!$isAvailable || $room->status !== 'available') {
            return response()->json(['message' => 'Room is not available for the selected dates'], 409);
        }

        $booking = Booking::create([
            'user_id' => $request->user()->id,
            'room_id' => $validated['room_id'],
            'check_in' => $validated['check_in'],
            'check_out' => $validated['check_out'],
            'total_price' => $totalPrice,
            'status' => 'pending',
        ]);

        $booking->load(['room.roomType.hotel']);

        return response()->json($booking, 201);
    }

    public function createPaymentIntent(Request $request, Booking $booking): JsonResponse
    {
        if ($booking->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        Stripe::setApiKey(env('STRIPE_SECRET'));

        $paymentIntent = PaymentIntent::create([
            'amount' => (int) ($booking->total_price * 100),
            'currency' => 'usd',
            'metadata' => [
                'booking_id' => $booking->id,
            ],
        ]);

        $booking->update([
            'stripe_payment_intent_id' => $paymentIntent->id,
        ]);

        return response()->json([
            'client_secret' => $paymentIntent->client_secret,
            'payment_intent_id' => $paymentIntent->id,
        ]);
    }

    public function confirmBooking(Request $request, Booking $booking): JsonResponse
    {
        if ($booking->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $booking->update(['status' => 'confirmed']);

        \App\Models\Payment::create([
            'booking_id' => $booking->id,
            'amount' => $booking->total_price,
            'currency' => 'usd',
            'stripe_charge_id' => $booking->stripe_payment_intent_id,
            'status' => 'succeeded',
        ]);

        return response()->json($booking->load(['room.roomType.hotel', 'payment']));
    }

    public function cancel(Booking $booking): JsonResponse
    {
        $user = request()->user();

        if ($booking->user_id !== $user->id && !$user->isAdmin() && !$user->isSuperAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $booking->update(['status' => 'cancelled']);

        if ($booking->payment) {
            $booking->payment->update(['status' => 'failed']);
        }

        return response()->json($booking);
    }
}
