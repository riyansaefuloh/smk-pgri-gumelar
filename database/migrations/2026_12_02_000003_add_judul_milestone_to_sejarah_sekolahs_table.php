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
        Schema::table('sejarah_sekolahs', function (Blueprint $table) {
            if (! Schema::hasColumn('sejarah_sekolahs', 'judul_milestone')) {
                $table->string('judul_milestone', 200)->nullable()->after('foto_sekolah');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('sejarah_sekolahs', function (Blueprint $table) {
            if (Schema::hasColumn('sejarah_sekolahs', 'judul_milestone')) {
                $table->dropColumn('judul_milestone');
            }
        });
    }
};
