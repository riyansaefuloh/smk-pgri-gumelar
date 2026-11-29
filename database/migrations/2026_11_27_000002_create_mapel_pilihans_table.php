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
        Schema::create('mapel_pilihans', function (Blueprint $table) {
            $table->id();
            $table->string('nama_mapel', 150);
            $table->string('slug', 150)->unique();
            $table->text('deskripsi');
            $table->text('materi')->nullable();
            $table->text('prospek_karir')->nullable();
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
        Schema::dropIfExists('mapel_pilihans');
    }
};
