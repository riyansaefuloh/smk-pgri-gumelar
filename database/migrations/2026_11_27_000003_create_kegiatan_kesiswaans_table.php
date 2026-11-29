<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('kegiatan_kesiswaans', function (Blueprint $table) {
            $table->id();
            $table->string('kategori', 50)->default('ekstrakurikuler'); // osis, ekstrakurikuler, kokurikuler
            $table->string('nama_kegiatan', 150);
            $table->text('deskripsi');
            $table->string('jadwal_lokasi', 150)->nullable();
            $table->boolean('is_aktif')->default(true);
            $table->unsignedInteger('urutan')->default(1);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('kegiatan_kesiswaans');
    }
};
