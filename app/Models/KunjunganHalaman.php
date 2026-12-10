<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class KunjunganHalaman extends Model
{
    protected $table = 'kunjungan_halamans';

    protected $fillable = [
        'tanggal',
        'path',
        'visitor_hash',
        'device_type',
        'hits',
    ];

    protected $casts = [
        'tanggal' => 'date',
        'hits'    => 'integer',
    ];
}

