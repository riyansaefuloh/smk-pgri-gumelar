<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kunjungan_halamans', function (Blueprint $table) {
            $table->id();
            $table->date('tanggal')->index();
            $table->string('path', 191)->index();
            $table->char('visitor_hash', 16);
            $table->string('device_type', 16)->default('desktop');
            $table->unsignedInteger('hits')->default(1);
            $table->timestamps();

            $table->unique(['tanggal', 'path', 'visitor_hash'], 'kunjungan_halamans_daily_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kunjungan_halamans');
    }
};

