<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\HotelController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\RoomController;
use App\Http\Controllers\Api\RoomTypeController;
use App\Http\Controllers\Api\TenantController;
use App\Http\Middleware\RoleMiddleware;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::post('/stripe/webhook', [PaymentController::class, 'handleWebhook']);

Route::get('/hotels', [HotelController::class, 'index']);
Route::get('/hotels/{hotel}', [HotelController::class, 'show']);
Route::get('/hotels/{hotel}/room-types', [HotelController::class, 'roomTypes']);
Route::get('/hotels/{hotel}/available-rooms', [HotelController::class, 'availableRooms']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/profile', [AuthController::class, 'profile']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);

    Route::get('/bookings', [BookingController::class, 'index']);
    Route::get('/bookings/{booking}', [BookingController::class, 'show']);
    Route::post('/bookings', [BookingController::class, 'store']);
    Route::post('/bookings/{booking}/payment-intent', [BookingController::class, 'createPaymentIntent']);
    Route::post('/bookings/{booking}/confirm', [BookingController::class, 'confirmBooking']);
    Route::post('/bookings/{booking}/cancel', [BookingController::class, 'cancel']);
    Route::post('/check-availability', [BookingController::class, 'checkAvailability']);

    Route::get('/dashboard/guest', [DashboardController::class, 'guest']);

    Route::middleware([RoleMiddleware::class . ':admin,super_admin'])->group(function () {
        Route::get('/tenant/hotels', [HotelController::class, 'tenantHotels']);
        Route::post('/hotels', [HotelController::class, 'store']);
        Route::put('/hotels/{hotel}', [HotelController::class, 'update']);
        Route::delete('/hotels/{hotel}', [HotelController::class, 'destroy']);

        Route::post('/room-types', [RoomTypeController::class, 'store']);
        Route::put('/room-types/{roomType}', [RoomTypeController::class, 'update']);
        Route::delete('/room-types/{roomType}', [RoomTypeController::class, 'destroy']);

        Route::post('/rooms', [RoomController::class, 'store']);
        Route::post('/rooms/batch', [RoomController::class, 'batchStore']);
        Route::put('/rooms/{room}', [RoomController::class, 'update']);
        Route::delete('/rooms/{room}', [RoomController::class, 'destroy']);

        Route::get('/dashboard/tenant', [DashboardController::class, 'tenantAdmin']);
    });

    Route::middleware([RoleMiddleware::class . ':super_admin'])->group(function () {
        Route::apiResource('tenants', TenantController::class);
        Route::get('/tenants/{tenant}/stats', [TenantController::class, 'stats']);
        Route::get('/dashboard/super-admin', [DashboardController::class, 'superAdmin']);

        Route::post('/create-subscription-checkout', [PaymentController::class, 'createCheckoutSession']);
    });
});
