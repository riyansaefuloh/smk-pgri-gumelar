<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class KategoriKesiswaan extends Model
{
    use HasFactory;

    protected $table = 'kategori_kesiswaans';

    protected $fillable = [
        'nama_kategori',
        'slug_kategori',
    ];

    public function kegiatanKesiswaans(): HasMany
    {
        return $this->hasMany(KegiatanKesiswaan::class, 'kategori_kesiswaan_id');
    }
}
