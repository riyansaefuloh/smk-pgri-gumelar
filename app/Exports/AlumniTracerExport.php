<?php

namespace App\Exports;

use App\Models\AlumniTracer;
use Illuminate\Database\Eloquent\Builder as EloquentBuilder;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Database\Query\Builder;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithCustomValueBinder;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Cell\Cell;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\Cell\DefaultValueBinder;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class AlumniTracerExport extends DefaultValueBinder implements FromQuery, WithHeadings, WithMapping, ShouldAutoSize, WithStyles, WithCustomValueBinder
{
    protected ?string $search;
    protected ?string $status;
    protected ?string $tahun;
    protected ?string $testimoni;
    protected int $rowNumber = 0;

    public function __construct(?string $search = null, ?string $status = null, ?string $tahun = null, ?string $testimoni = null)
    {
        $this->search = $search;
        $this->status = $status;
        $this->tahun = $tahun;
        $this->testimoni = $testimoni;
    }

    /**
     * Query data responden Tracer Study sesuai filter aktif.
     */
    public function query(): Builder|EloquentBuilder|Relation
    {
        return AlumniTracer::query()
            ->applyFilters($this->search, $this->status, $this->tahun, $this->testimoni)
            ->orderByDesc('tahun_kelulusan')
            ->orderByDesc('id');
    }

    /**
     * Header kolom laporan akreditasi Excel.
     */
    public function headings(): array
    {
        return [
            'NO',
            'NAMA LENGKAP ALUMNI',
            'TAHUN KELULUSAN',
            'PROGRAM KEAHLIAN',
            'NO. WHATSAPP',
            'EMAIL',
            'STATUS ALUMNI',
            'NAMA TEMPAT KERJA',
            'POSISI / JABATAN',
            'NAMA KAMPUS / PERGURUAN TINGGI',
            'PROGRAM STUDI',
            'NAMA / BIDANG USAHA',
            'TESTIMONI ALUMNI',
            'TAMPIL DI BERANDA',
            'TANGGAL PENGISIAN',
        ];
    }

    /**
     * Mapping setiap baris responden ke baris Excel.
     */
    public function map(mixed $row): array
    {
        $this->rowNumber++;

        $statusText = is_array($row->status_alumni) && count($row->status_alumni) > 0
            ? implode(', ', $row->status_alumni)
            : '-';

        return [
            $this->rowNumber,
            $row->nama_lengkap_alumni,
            (string) $row->tahun_kelulusan,
            $row->program_keahlian ?: 'Teknik Sepeda Motor (TSM)',
            (string) $row->nomor_whatsapp_alumni,
            $row->email_alumni ?: '-',
            $statusText,
            $row->nama_tempat_kerja ?: '-',
            $row->posisi_pekerjaan ?: '-',
            $row->nama_kampus ?: '-',
            $row->program_studi ?: '-',
            $row->nama_usaha_bidang ?: '-',
            $row->isi_testimoni_alumni ?: '-',
            $row->status_tampil_beranda ? 'Ya (Disetujui)' : 'Tidak (Arsip)',
            $row->created_at ? $row->created_at->format('d/m/Y H:i') : '-',
        ];
    }

    /**
     * Pastikan nomor WhatsApp tetap berformat teks agar angka 0 di depan tidak terpotong.
     */
    public function bindValue(Cell $cell, mixed $value): bool
    {
        if (is_numeric($value) && (strlen((string) $value) >= 10 || str_starts_with((string) $value, '0'))) {
            $cell->setValueExplicit((string) $value, DataType::TYPE_STRING);
            return true;
        }

        return parent::bindValue($cell, $value);
    }

    /**
     * Styling Header Excel (Background Biru Navy, Huruf Putih Tebal, Rata Tengah).
     */
    public function styles(Worksheet $sheet): ?array
    {
        return [
            1 => [
                'font' => [
                    'bold'  => true,
                    'color' => ['rgb' => 'FFFFFF'],
                    'size'  => 11,
                ],
                'fill' => [
                    'fillType'   => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => '1E40AF'],
                ],
                'alignment' => [
                    'horizontal' => Alignment::HORIZONTAL_CENTER,
                    'vertical'   => Alignment::VERTICAL_CENTER,
                ],
            ],
        ];
    }
}
