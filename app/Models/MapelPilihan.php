<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class MapelPilihan extends Model
{
    use HasFactory;

    protected $table = 'mapel_pilihans';

    protected $fillable = [
        'nama_mapel',
        'slug',
        'deskripsi',
        'materi',
        'prospek_karir',
        'foto_sampul',
        'is_aktif',
        'urutan',
    ];

    protected $casts = [
        'is_aktif' => 'boolean',
        'urutan'   => 'integer',
    ];

    protected static function boot()
    {
        parent::boot();

        static::saving(function ($model) {
            if (empty($model->slug) && !empty($model->nama_mapel)) {
                $base = Str::slug($model->nama_mapel);
                $model->slug = $base ?: 'mapel-' . time();
            }
        });
    }

    /**
     * Helper list materi berbasis baris baru
     */
    public function getMateriListAttribute(): array
    {
        if (empty($this->materi)) {
            return [];
        }

        return array_values(array_filter(array_map('trim', explode("\n", str_replace("\r", '', $this->materi)))));
    }
}
