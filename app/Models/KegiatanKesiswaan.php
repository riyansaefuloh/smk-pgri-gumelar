<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class KegiatanKesiswaan extends Model
{
    use HasFactory;

    protected $table = 'kegiatan_kesiswaans';

    protected $fillable = [
        'kategori_kesiswaan_id',
        'kategori',
        'nama_kegiatan',
        'deskripsi',
        'jadwal_lokasi',
        'foto_sampul',
        'is_aktif',
        'urutan',
    ];

    protected $casts = [
        'is_aktif'              => 'boolean',
        'urutan'                => 'integer',
        'kategori_kesiswaan_id' => 'integer',
    ];

    public function kategoriKesiswaan(): BelongsTo
    {
        return $this->belongsTo(KategoriKesiswaan::class, 'kategori_kesiswaan_id');
    }
}
