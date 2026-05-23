<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Hotel;
use App\Models\Payment;
use App\Models\Tenant;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function superAdmin(): JsonResponse
    {
        $totalTenants = Tenant::count();
        $activeTenants = Tenant::where('is_active', true)->count();
        $totalHotels = Hotel::count();
        $totalBookings = Booking::count();
        $totalRevenue = Payment::where('status', 'succeeded')->sum('amount');
        $totalUsers = User::count();

        $revenueLast30Days = Payment::where('status', 'succeeded')
            ->where('created_at', '>=', Carbon::now()->subDays(30))
            ->sum('amount');

        $revenueByMonth = Payment::where('status', 'succeeded')
            ->selectRaw('DATE_FORMAT(created_at, "%Y-%m") as month, SUM(amount) as total')
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        $recentBookings = Booking::with(['user', 'room.roomType.hotel'])
            ->latest()
            ->take(10)
            ->get();

        return response()->json([
            'total_tenants' => $totalTenants,
            'active_tenants' => $activeTenants,
            'total_hotels' => $totalHotels,
            'total_bookings' => $totalBookings,
            'total_revenue' => $totalRevenue,
            'total_users' => $totalUsers,
            'revenue_last_30_days' => $revenueLast30Days,
            'revenue_by_month' => $revenueByMonth,
            'recent_bookings' => $recentBookings,
        ]);
    }

    public function tenantAdmin(Request $request): JsonResponse
    {
        $tenantId = $request->user()->tenant_id;
        $hotelIds = Hotel::where('tenant_id', $tenantId)->pluck('id');

        $totalHotels = $hotelIds->count();
        $totalRooms = \App\Models\Room::whereHas('roomType', function ($q) use ($hotelIds) {
            $q->whereIn('hotel_id', $hotelIds);
        })->count();

        $totalBookings = Booking::whereHas('room.roomType.hotel', function ($q) use ($hotelIds) {
            $q->whereIn('id', $hotelIds);
        })->count();

        $totalRevenue = Payment::where('status', 'succeeded')
            ->whereHas('booking.room.roomType.hotel', function ($q) use ($hotelIds) {
                $q->whereIn('id', $hotelIds);
            })->sum('amount');

        $todayBookings = Booking::whereHas('room.roomType.hotel', function ($q) use ($hotelIds) {
            $q->whereIn('id', $hotelIds);
        })->whereDate('created_at', Carbon::today())->count();

        $recentBookings = Booking::with(['user', 'room.roomType'])
            ->whereHas('room.roomType.hotel', function ($q) use ($hotelIds) {
                $q->whereIn('id', $hotelIds);
            })
            ->latest()
            ->take(10)
            ->get();

        $occupancyRate = 0;
        if ($totalRooms > 0) {
            $occupiedRooms = \App\Models\Room::whereHas('roomType', function ($q) use ($hotelIds) {
                $q->whereIn('hotel_id', $hotelIds);
            })->where('status', 'occupied')->count();
            $occupancyRate = round(($occupiedRooms / $totalRooms) * 100, 2);
        }

        return response()->json([
            'total_hotels' => $totalHotels,
            'total_rooms' => $totalRooms,
            'total_bookings' => $totalBookings,
            'total_revenue' => $totalRevenue,
            'today_bookings' => $todayBookings,
            'occupancy_rate' => $occupancyRate,
            'recent_bookings' => $recentBookings,
        ]);
    }

    public function guest(Request $request): JsonResponse
    {
        $user = $request->user();
        $totalBookings = Booking::where('user_id', $user->id)->count();
        $activeBookings = Booking::where('user_id', $user->id)
            ->whereIn('status', ['pending', 'confirmed'])
            ->count();
        $completedBookings = Booking::where('user_id', $user->id)
            ->where('status', 'completed')
            ->count();
        $totalSpent = Payment::whereHas('booking', function ($q) use ($user) {
            $q->where('user_id', $user->id);
        })->where('status', 'succeeded')->sum('amount');

        $recentBookings = Booking::with(['room.roomType.hotel'])
            ->where('user_id', $user->id)
            ->latest()
            ->take(5)
            ->get();

        return response()->json([
            'total_bookings' => $totalBookings,
            'active_bookings' => $activeBookings,
            'completed_bookings' => $completedBookings,
            'total_spent' => $totalSpent,
            'recent_bookings' => $recentBookings,
        ]);
    }
}
