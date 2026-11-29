<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Creates languages catalog and translations key-value label tables.
     */
    public function up(): void
    {
        if (!Schema::hasTable('languages')) {
            Schema::create('languages', function (Blueprint $table) {
                $table->id();
                $table->string('code', 10)->unique();
                $table->string('name', 100);
                $table->string('native_name', 100);
                $table->string('flag', 10)->default('🌐');
                $table->enum('direction', ['ltr', 'rtl'])->default('ltr');
                $table->boolean('is_default')->default(false);
                $table->string('status', 20)->default('Active');
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('translations')) {
            Schema::create('translations', function (Blueprint $table) {
                $table->id();
                $table->string('locale', 10)->index();
                $table->string('group', 50)->default('ui');
                $table->string('key', 100)->index();
                $table->text('value');
                $table->timestamps();
                $table->unique(['locale', 'group', 'key']);
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('translations');
        Schema::dropIfExists('languages');
    }
};
