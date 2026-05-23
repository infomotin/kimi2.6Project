<?php

namespace Database\Seeders;

use App\Models\Hotel;
use App\Models\Room;
use App\Models\RoomType;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Seed Super Admin (with UNIQUE constraint protection)
        $superAdmin = User::firstOrCreate(
            ['email' => 'admin@hotelbooking.com'],
            [
                'name' => 'Super Admin',
                'password' => bcrypt('password'),
                'role' => 'super_admin',
            ]
        );

        // Seed Tenant
        $tenant = Tenant::firstOrCreate(
            ['email' => 'contact@grandhorizon.com'],
            [
                'name' => 'Grand Horizon Hotels',
                'subdomain' => 'grandhorizon',
                'is_active' => true,
                'subscription_plan' => 'premium',
                'subscription_expires_at' => now()->addYear(),
            ]
        );

        // Seed Tenant Admin
        $tenantAdmin = User::firstOrCreate(
            ['email' => 'manager@grandhorizon.com'],
            [
                'tenant_id' => $tenant->id,
                'name' => 'Hotel Manager',
                'password' => bcrypt('password'),
                'role' => 'admin',
            ]
        );

        // Seed Guest User
        $guest = User::firstOrCreate(
            ['email' => 'guest@example.com'],
            [
                'name' => 'John Guest',
                'password' => bcrypt('password'),
                'role' => 'guest',
            ]
        );

        // Seed Hotels
        $hotel1 = Hotel::firstOrCreate(
            ['name' => 'Grand Horizon Resort'],
            [
                'tenant_id' => $tenant->id,
                'address' => '123 Beach Avenue',
                'description' => 'A luxurious beachfront resort with stunning ocean views, world-class dining, and exceptional service.',
                'city' => 'Miami',
                'country' => 'USA',
                'is_active' => true,
            ]
        );

        $hotel2 = Hotel::firstOrCreate(
            ['name' => 'Mountain View Lodge'],
            [
                'tenant_id' => $tenant->id,
                'address' => '456 Pine Road',
                'description' => 'Cozy mountain retreat surrounded by nature, perfect for hiking and relaxation.',
                'city' => 'Aspen',
                'country' => 'USA',
                'is_active' => true,
            ]
        );

        // Seed Room Types (re-create them to get proper IDs if needed)
        $roomTypes = [
            ['hotel_id' => $hotel1->id, 'name' => 'Standard Room', 'description' => 'Comfortable room with essential amenities', 'price_per_night' => 129.99, 'capacity' => 2],
            ['hotel_id' => $hotel1->id, 'name' => 'Deluxe Room', 'description' => 'Spacious room with ocean view', 'price_per_night' => 199.99, 'capacity' => 3],
            ['hotel_id' => $hotel1->id, 'name' => 'Suite', 'description' => 'Premium suite with living area and balcony', 'price_per_night' => 349.99, 'capacity' => 4],
            ['hotel_id' => $hotel2->id, 'name' => 'Cabin', 'description' => 'Rustic wooden cabin with fireplace', 'price_per_night' => 89.99, 'capacity' => 2],
            ['hotel_id' => $hotel2->id, 'name' => 'Family Lodge', 'description' => 'Large lodge for families with kitchen', 'price_per_night' => 159.99, 'capacity' => 6],
        ];

        foreach ($roomTypes as $rt) {
            // Only seed if room type doesn't exist for this hotel
            $existing = RoomType::where('hotel_id', $rt['hotel_id'])
                ->where('name', $rt['name'])
                ->first();
            if (!$existing) {
                $roomType = RoomType::create($rt);
                for ($i = 1; $i <= 5; $i++) {
                    Room::create([
                        'room_type_id' => $roomType->id,
                        'room_number' => $rt['name'] === 'Cabin' ? "C{$i}" : ($rt['name'] === 'Family Lodge' ? "F{$i}" : str_pad((string)($i * 100 + $roomType->id), 3, '0', STR_PAD_LEFT)),
                        'status' => 'available',
                    ]);
                }
            }
        }

        // Seed additional demo tenants for testing
        $demoTenants = [
            ['name' => 'Ocean Breeze Hotels', 'email' => 'hello@oceanbreeze.com', 'subdomain' => 'oceanbreeze', 'subscription_plan' => 'basic'],
            ['name' => 'Alpine Retreat', 'email' => 'info@alpinertreat.com', 'subdomain' => 'alpinertreat', 'subscription_plan' => 'free'],
            ['name' => 'City Center Suites', 'email' => 'book@citycenter.com', 'subdomain' => 'citycenter', 'subscription_plan' => 'premium'],
        ];

        foreach ($demoTenants as $dt) {
            Tenant::firstOrCreate(
                ['email' => $dt['email']],
                [
                    'name' => $dt['name'],
                    'subdomain' => $dt['subdomain'],
                    'is_active' => true,
                    'subscription_plan' => $dt['subscription_plan'],
                    'subscription_expires_at' => now()->addYear(),
                ]
            );
        }
    }
}
