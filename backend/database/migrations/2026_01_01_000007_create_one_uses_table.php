<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('one_uses', function (Blueprint $table) {
            $table->id();
            $table->string('oneuse_title');
            $table->integer('quantity')->default(0);
            $table->string('assigned_person');
            $table->text('description')->nullable();
            $table->date('target_date')->nullable();
            $table->string('status');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('one_uses');
    }
};
