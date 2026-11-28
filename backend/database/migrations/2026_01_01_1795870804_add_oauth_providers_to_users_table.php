<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Configures multi-platform OAuth 2.0 provider tokens and attributes on users table.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'provider_name')) {
                $table->string('provider_name', 50)->nullable()->after('email');
            }
            if (!Schema::hasColumn('users', 'provider_id')) {
                $table->string('provider_id', 255)->nullable()->after('provider_name');
            }
            if (!Schema::hasColumn('users', 'provider_avatar')) {
                $table->string('provider_avatar', 500)->nullable()->after('provider_id');
            }
            if (!Schema::hasColumn('users', 'provider_token')) {
                $table->text('provider_token')->nullable()->after('provider_avatar');
            }
            if (!Schema::hasColumn('users', 'provider_refresh_token')) {
                $table->text('provider_refresh_token')->nullable()->after('provider_token');
            }
            $table->index(['provider_name', 'provider_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropIndex(['provider_name', 'provider_id']);
            $table->dropColumn([
                'provider_name',
                'provider_id',
                'provider_avatar',
                'provider_token',
                'provider_refresh_token'
            ]);
        });
    }
};
