<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('customers', function (Blueprint $table) {
            if (!Schema::hasColumn('customers', 'booking_date')) {
                $table->date('booking_date')->nullable();
            }
            if (!Schema::hasColumn('customers', 'booking_slot')) {
                $table->string('booking_slot')->nullable();
            }
        });
    }

    public function down(): void
    {
        Schema::table('customers', function (Blueprint $table) {
            if (Schema::hasColumn('customers', 'booking_date')) {
                $table->dropColumn('booking_date');
            }
            if (Schema::hasColumn('customers', 'booking_slot')) {
                $table->dropColumn('booking_slot');
            }
        });
    }
};
