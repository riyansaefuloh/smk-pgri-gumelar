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
        Schema::table('tentang_sekolahs', function (Blueprint $table) {
            if (! Schema::hasColumn('tentang_sekolahs', 'judul_visi_misi')) {
                $table->string('judul_visi_misi', 200)->nullable()->after('foto_gedung_sekolah');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tentang_sekolahs', function (Blueprint $table) {
            if (Schema::hasColumn('tentang_sekolahs', 'judul_visi_misi')) {
                $table->dropColumn('judul_visi_misi');
            }
        });
    }
};
