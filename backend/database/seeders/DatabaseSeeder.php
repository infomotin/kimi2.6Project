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
        $superAdmin = User::create([
            'name' => 'Super Admin',
            'email' => 'admin@hotelbooking.com',
            'password' => bcrypt('password'),
            'role' => 'super_admin',
        ]);

        $tenant = Tenant::create([
            'name' => 'Grand Horizon Hotels',
            'email' => 'contact@grandhorizon.com',
            'subdomain' => 'grandhorizon',
            'is_active' => true,
            'subscription_plan' => 'premium',
            'subscription_expires_at' => now()->addYear(),
        ]);

        $tenantAdmin = User::create([
            'tenant_id' => $tenant->id,
            'name' => 'Hotel Manager',
            'email' => 'manager@grandhorizon.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
        ]);

        $guest = User::create([
            'name' => 'John Guest',
            'email' => 'guest@example.com',
            'password' => bcrypt('password'),
            'role' => 'guest',
        ]);

        $hotel = Hotel::create([
            'tenant_id' => $tenant->id,
            'name' => 'Grand Horizon Resort',
            'address' => '123 Beach Avenue',
            'description' => 'A luxurious beachfront resort with stunning ocean views, world-class dining, and exceptional service.',
            'city' => 'Miami',
            'country' => 'USA',
            'is_active' => true,
        ]);

        $hotel2 = Hotel::create([
            'tenant_id' => $tenant->id,
            'name' => 'Mountain View Lodge',
            'address' => '456 Pine Road',
            'description' => 'Cozy mountain retreat surrounded by nature, perfect for hiking and relaxation.',
            'city' => 'Aspen',
            'country' => 'USA',
            'is_active' => true,
        ]);

        $roomTypes = [
            ['hotel_id' => $hotel->id, 'name' => 'Standard Room', 'description' => 'Comfortable room with essential amenities', 'price_per_night' => 129.99, 'capacity' => 2],
            ['hotel_id' => $hotel->id, 'name' => 'Deluxe Room', 'description' => 'Spacious room with ocean view', 'price_per_night' => 199.99, 'capacity' => 3],
            ['hotel_id' => $hotel->id, 'name' => 'Suite', 'description' => 'Premium suite with living area and balcony', 'price_per_night' => 349.99, 'capacity' => 4],
            ['hotel_id' => $hotel2->id, 'name' => 'Cabin', 'description' => 'Rustic wooden cabin with fireplace', 'price_per_night' => 89.99, 'capacity' => 2],
            ['hotel_id' => $hotel2->id, 'name' => 'Family Lodge', 'description' => 'Large lodge for families with kitchen', 'price_per_night' => 159.99, 'capacity' => 6],
        ];

        foreach ($roomTypes as $rt) {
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
}
