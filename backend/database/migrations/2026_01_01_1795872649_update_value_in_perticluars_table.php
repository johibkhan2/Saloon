<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('perticluars', function (Blueprint $table) {
            if (Schema::hasColumn('perticluars', 'value')) {
                $table->string('value')->nullable()->change();
            } else {
                $table->string('value')->nullable();
            }
        });
    }

    public function down(): void
    {
    }
};
