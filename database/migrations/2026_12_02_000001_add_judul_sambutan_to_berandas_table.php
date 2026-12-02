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
        Schema::table('berandas', function (Blueprint $table) {
            if (! Schema::hasColumn('berandas', 'judul_sambutan')) {
                $table->string('judul_sambutan', 200)->nullable()->after('gambar_hero');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('berandas', function (Blueprint $table) {
            if (Schema::hasColumn('berandas', 'judul_sambutan')) {
                $table->dropColumn('judul_sambutan');
            }
        });
    }
};
