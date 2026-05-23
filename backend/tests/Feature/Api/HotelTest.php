<?php

namespace Tests\Feature\Api;

use App\Models\Hotel;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HotelTest extends TestCase
{
    use RefreshDatabase;

    protected $adminUser;
    protected $token;
    protected $tenant;

    public function setUp(): void
    {
        parent::setUp();
        $this->tenant = Tenant::create(['name' => 'Test Tenant', 'email' => 'tenant@example.com', 'subdomain' => 'tenant']);
        $this->adminUser = User::create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
            'tenant_id' => $this->tenant->id,
        ]);
        $this->token = $this->adminUser->createToken('test')->plainTextToken;
    }

    public function test_can_list_hotels()
    {
        Hotel::create(['tenant_id' => $this->tenant->id, 'name' => 'Hotel 1', 'is_active' => true]);
        Hotel::create(['tenant_id' => $this->tenant->id, 'name' => 'Hotel 2', 'is_active' => true]);

        $response = $this->withHeaders(['Authorization' => 'Bearer ' . $this->token])
            ->getJson('/api/hotels');

        $response->assertStatus(200)
            ->assertJsonCount(2, 'data');
    }

    public function test_can_create_hotel()
    {
        $response = $this->withHeaders(['Authorization' => 'Bearer ' . $this->token])
            ->postJson('/api/hotels', [
                'name' => 'Test Hotel',
                'description' => 'Test description',
                'city' => 'Paris',
                'country' => 'France',
            ]);

        $response->assertStatus(201)
            ->assertJsonPath('name', 'Test Hotel');
    }

    public function test_can_update_hotel()
    {
        $hotel = Hotel::create(['tenant_id' => $this->tenant->id, 'name' => 'Old Name', 'is_active' => true]);

        $response = $this->withHeaders(['Authorization' => 'Bearer ' . $this->token])
            ->putJson('/api/hotels/' . $hotel->id, [
                'name' => 'Updated Hotel Name',
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('name', 'Updated Hotel Name');
    }

    public function test_can_delete_hotel()
    {
        $hotel = Hotel::create(['tenant_id' => $this->tenant->id, 'name' => 'Delete Me', 'is_active' => true]);

        $response = $this->withHeaders(['Authorization' => 'Bearer ' . $this->token])
            ->deleteJson('/api/hotels/' . $hotel->id);

        $response->assertStatus(200);
    }
}
