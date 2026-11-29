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
        Schema::create('kategori_kesiswaans', function (Blueprint $table) {
            $table->id();
            $table->string('nama_kategori')->unique();
            $table->string('slug_kategori')->nullable();
            $table->timestamps();
        });

        Schema::table('kegiatan_kesiswaans', function (Blueprint $table) {
            $table->foreignId('kategori_kesiswaan_id')
                ->nullable()
                ->after('id')
                ->constrained('kategori_kesiswaans')
                ->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('kegiatan_kesiswaans', function (Blueprint $table) {
            $table->dropConstrainedForeignId('kategori_kesiswaan_id');
        });

        Schema::dropIfExists('kategori_kesiswaans');
    }
};
