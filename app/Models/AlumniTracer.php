<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AlumniTracer extends Model
{
    use HasFactory;

    /**
     * Nama tabel yang terhubung dengan model.
     */
    protected $table = 'alumni_tracers';

    /**
     * Kolom yang boleh diisi secara massal (mass assignment).
     */
    protected $fillable = [
        'nama_lengkap_alumni',
        'tahun_kelulusan',
        'program_keahlian',
        'nomor_whatsapp_alumni',
        'email_alumni',
        'status_alumni',
        'nama_tempat_kerja',
        'posisi_pekerjaan',
        'nama_kampus',
        'program_studi',
        'nama_usaha_bidang',
        'isi_testimoni_alumni',
        'foto_profil_alumni',
        'status_tampil_beranda',
    ];

    /**
     * Atribut yang harus di-cast ke tipe data native.
     */
    protected function casts(): array
    {
        return [
            'status_alumni' => 'array',
            'status_tampil_beranda' => 'boolean',
        ];
    }

    /**
     * Filter query responden Tracer Study untuk halaman CMS & ekspor Excel.
     */
    public function scopeApplyFilters($query, ?string $search = null, ?string $status = null, ?string $tahun = null, ?string $testimoni = null)
    {
        $cleanSearch = trim((string) $search);
        if ($cleanSearch !== '') {
            $escaped = addcslashes($cleanSearch, '%_\\');
            $query->where(function ($q) use ($escaped) {
                $q->where('nama_lengkap_alumni', 'like', "%{$escaped}%")
                    ->orWhere('tahun_kelulusan', 'like', "%{$escaped}%")
                    ->orWhere('nomor_whatsapp_alumni', 'like', "%{$escaped}%")
                    ->orWhere('email_alumni', 'like', "%{$escaped}%")
                    ->orWhere('nama_tempat_kerja', 'like', "%{$escaped}%")
                    ->orWhere('posisi_pekerjaan', 'like', "%{$escaped}%")
                    ->orWhere('nama_kampus', 'like', "%{$escaped}%")
                    ->orWhere('program_studi', 'like', "%{$escaped}%")
                    ->orWhere('nama_usaha_bidang', 'like', "%{$escaped}%");
            });
        }

        if (! empty($status)) {
            $query->whereJsonContains('status_alumni', $status);
        }

        if (! empty($tahun)) {
            $query->where('tahun_kelulusan', $tahun);
        }

        if ($testimoni === 'tampil') {
            $query->where('status_tampil_beranda', true);
        } elseif ($testimoni === 'sembunyi') {
            $query->where('status_tampil_beranda', false);
        }

        return $query;
    }
}
