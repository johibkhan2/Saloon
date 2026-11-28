<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Enforces Multi-Role RBAC (Admin, Owner, Customer) and row-level user_id scoping.
     */
    public function up(): void
    {
        // 1. Add role column to users table
        if (Schema::hasTable('users')) {
            Schema::table('users', function (Blueprint $table) {
                if (!Schema::hasColumn('users', 'role')) {
                    $table->string('role', 30)->default('customer')->after('email')->index();
                }
            });
        }

        // 2. Add row-level user_id to restricted entities (e.g. appointments, bookings, customers)

        if (Schema::hasTable('appointments')) {
            Schema::table('appointments', function (Blueprint $table) {
                if (!Schema::hasColumn('appointments', 'user_id')) {
                    $table->unsignedBigInteger('user_id')->nullable()->after('id')->index();
                }
            });
        }
        if (Schema::hasTable('clients')) {
            Schema::table('clients', function (Blueprint $table) {
                if (!Schema::hasColumn('clients', 'user_id')) {
                    $table->unsignedBigInteger('user_id')->nullable()->after('id')->index();
                }
            });
        }

        // 3. Seed demo accounts for instant Role Testing in Studio Preview
        if (Schema::hasTable('users')) {
            $seedUsers = [
                [
                    'name' => 'System Administrator',
                    'email' => 'admin@veloce.ai',
                    'role' => 'admin',
                    'password' => Hash::make('secret123'),
                    'created_at' => now(),
                    'updated_at' => now()
                ],
                [
                    'name' => 'Business Owner',
                    'email' => 'owner@veloce.ai',
                    'role' => 'owner',
                    'password' => Hash::make('secret123'),
                    'created_at' => now(),
                    'updated_at' => now()
                ],
                [
                    'name' => 'John Customer',
                    'email' => 'customer@veloce.ai',
                    'role' => 'customer',
                    'password' => Hash::make('secret123'),
                    'created_at' => now(),
                    'updated_at' => now()
                ]
            ];

            foreach ($seedUsers as $u) {
                if (!DB::table('users')->where('email', $u['email'])->exists()) {
                    DB::table('users')->insert($u);
                }
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasTable('users')) {
            Schema::table('users', function (Blueprint $table) {
                if (Schema::hasColumn('users', 'role')) {
                    $table->dropColumn('role');
                }
            });
        }

        if (Schema::hasTable('appointments')) {
            Schema::table('appointments', function (Blueprint $table) {
                if (Schema::hasColumn('appointments', 'user_id')) {
                    $table->dropColumn('user_id');
                }
            });
        }
        if (Schema::hasTable('clients')) {
            Schema::table('clients', function (Blueprint $table) {
                if (Schema::hasColumn('clients', 'user_id')) {
                    $table->dropColumn('user_id');
                }
            });
        }
    }
};
