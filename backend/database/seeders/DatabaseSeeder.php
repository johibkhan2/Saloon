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

        \App\Models\Project::create(['name' => 'NextGen Mobile Application', 'client' => 'Apex Global', 'budget' => 45000.00, 'status' => 'Active']);
        \App\Models\Task::create(['project_id' => 1, 'title' => 'Build REST API Sanctum Authentication', 'priority' => 'High', 'assigned_to' => 'Alex Chen', 'status' => 'In Progress']);
    }
}
