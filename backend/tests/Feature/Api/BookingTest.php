<?php

namespace Tests\Feature\Api;

use App\Models\Booking;
use App\Models\Hotel;
use App\Models\Room;
use App\Models\RoomType;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BookingTest extends TestCase
{
    use RefreshDatabase;

    protected $user;
    protected $token;
    protected $room;

    public function setUp(): void
    {
        parent::setUp();
        $this->user = User::create([
            'name' => 'Test Guest',
            'email' => 'guest@example.com',
            'password' => bcrypt('password'),
            'role' => 'guest',
        ]);
        $this->token = $this->user->createToken('test')->plainTextToken;

        $tenant = Tenant::create(['name' => 'Test Tenant', 'email' => 'tenant@example.com', 'subdomain' => 'tenant']);
        $hotel = Hotel::create(['tenant_id' => $tenant->id, 'name' => 'Test Hotel', 'is_active' => true]);
        $roomType = RoomType::create(['hotel_id' => $hotel->id, 'name' => 'Standard', 'price_per_night' => 100, 'capacity' => 2]);
        $this->room = Room::create(['room_type_id' => $roomType->id, 'room_number' => '101', 'status' => 'available']);
    }

    public function test_can_create_booking()
    {
        $response = $this->withHeaders(['Authorization' => 'Bearer ' . $this->token])
            ->postJson('/api/bookings', [
                'room_id' => $this->room->id,
                'check_in' => now()->addDay()->format('Y-m-d'),
                'check_out' => now()->addDays(3)->format('Y-m-d'),
            ]);

        $response->assertStatus(201)
            ->assertJsonPath('status', 'pending');
    }

    public function test_can_list_my_bookings()
    {
        Booking::create(['user_id' => $this->user->id, 'room_id' => $this->room->id, 'check_in' => now()->addDay()->format('Y-m-d'), 'check_out' => now()->addDays(2)->format('Y-m-d'), 'total_price' => 100, 'status' => 'pending']);
        Booking::create(['user_id' => $this->user->id, 'room_id' => $this->room->id, 'check_in' => now()->addDays(3)->format('Y-m-d'), 'check_out' => now()->addDays(4)->format('Y-m-d'), 'total_price' => 100, 'status' => 'pending']);

        $response = $this->withHeaders(['Authorization' => 'Bearer ' . $this->token])
            ->getJson('/api/bookings');

        $response->assertStatus(200)
            ->assertJsonCount(2, 'data');
    }

    public function test_can_cancel_booking()
    {
        $booking = Booking::create(['user_id' => $this->user->id, 'room_id' => $this->room->id, 'check_in' => now()->addDay()->format('Y-m-d'), 'check_out' => now()->addDays(2)->format('Y-m-d'), 'total_price' => 100, 'status' => 'pending']);

        $response = $this->withHeaders(['Authorization' => 'Bearer ' . $this->token])
            ->postJson('/api/bookings/' . $booking->id . '/cancel');

        $response->assertStatus(200)
            ->assertJsonPath('status', 'cancelled');
    }
}
