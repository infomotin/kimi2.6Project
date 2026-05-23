<?php

namespace Tests\Feature\Api;

use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TenantTest extends TestCase
{
    use RefreshDatabase;

    protected $superAdmin;
    protected $token;

    public function setUp(): void
    {
        parent::setUp();
        $this->superAdmin = User::create([
            'name' => 'Super Admin',
            'email' => 'super@example.com',
            'password' => bcrypt('password'),
            'role' => 'super_admin',
        ]);
        $this->token = $this->superAdmin->createToken('test')->plainTextToken;
    }

    public function test_can_list_tenants()
    {
        Tenant::create(['name' => 'Tenant 1', 'email' => 't1@example.com', 'subdomain' => 't1']);
        Tenant::create(['name' => 'Tenant 2', 'email' => 't2@example.com', 'subdomain' => 't2']);
        Tenant::create(['name' => 'Tenant 3', 'email' => 't3@example.com', 'subdomain' => 't3']);

        $response = $this->withHeaders(['Authorization' => 'Bearer ' . $this->token])
            ->getJson('/api/tenants');

        $response->assertStatus(200)
            ->assertJsonCount(3, 'data');
    }

    public function test_can_create_tenant()
    {
        $response = $this->withHeaders(['Authorization' => 'Bearer ' . $this->token])
            ->postJson('/api/tenants', [
                'name' => 'New Hotel Corp',
                'email' => 'info@newhotel.com',
                'subdomain' => 'newhotel',
                'subscription_plan' => 'basic',
            ]);

        $response->assertStatus(201)
            ->assertJsonPath('name', 'New Hotel Corp');
    }

    public function test_can_update_tenant()
    {
        $tenant = Tenant::create(['name' => 'Old Name', 'email' => 'old@example.com', 'subdomain' => 'old']);

        $response = $this->withHeaders(['Authorization' => 'Bearer ' . $this->token])
            ->putJson('/api/tenants/' . $tenant->id, [
                'name' => 'Updated Name',
                'email' => $tenant->email,
                'subdomain' => $tenant->subdomain,
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('name', 'Updated Name');
    }

    public function test_can_delete_tenant()
    {
        $tenant = Tenant::create(['name' => 'Delete Me', 'email' => 'del@example.com', 'subdomain' => 'del']);

        $response = $this->withHeaders(['Authorization' => 'Bearer ' . $this->token])
            ->deleteJson('/api/tenants/' . $tenant->id);

        $response->assertStatus(200);
    }
}
