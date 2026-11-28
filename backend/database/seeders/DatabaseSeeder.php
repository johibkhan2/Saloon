<?php
namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        \App\Models\User::factory()->create([
            'name' => 'Demo Administrator',
            'email' => 'admin@example.com',
            'password' => bcrypt('password123'),
        ]);

        \App\Models\Service::create(['name' => 'Haircut & Styling', 'category' => 'Hair Services', 'price' => 65.00, 'duration_minutes' => 45, 'status' => 'Active']);
        \App\Models\Stylist::create(['name' => 'Sophia Rossi', 'specialty' => 'Master Hair Colorist & Stylist', 'phone' => '+1-555-0182', 'email' => 'sophia@saloon.com', 'rating' => 4.9, 'status' => 'Available']);
        \App\Models\Appointment::create(['service_id' => 1, 'stylist_id' => 1, 'client_name' => 'Emma Watson', 'client_phone' => '+1-555-0199', 'appointment_date' => '2026-11-20', 'time_slot' => '10:30 AM', 'total_amount' => 65.00, 'status' => 'Confirmed']);
        \App\Models\Client::create(['name' => 'Emma Watson', 'phone' => '+1-555-0199', 'email' => 'emma.watson@gmail.com', 'loyalty_points' => 180, 'notes' => 'Prefers organic hair serum and herbal shampoo.']);
    }
}
