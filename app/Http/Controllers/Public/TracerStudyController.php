<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\AlumniTracer;
use App\Models\HalamanHeader;
use App\Models\KodeAlumni;
use App\Models\ProgramKeahlian;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class TracerStudyController extends Controller
{
    private const ALLOWED_STATUSES = [
        'Bekerja',
        'Kuliah',
        'Wirausaha',
        'Mencari Kerja',
    ];

    /**
     * Tampilkan halaman publik Tracer Study (gerbang passkey / kuesioner + testimoni disetujui).
     */
    public function index(Request $request)
    {
        // Hapus key sesi lama yang sempat persisten agar formulir tidak pernah tertinggal terbuka saat reload
        $request->session()->forget('tracer_passkey_verified');

        $flashCode = Str::upper(trim((string) $request->session()->get('tracer_passkey_flash', '')));
        $matchedCode = $flashCode !== ''
            ? KodeAlumni::whereRaw('UPPER(kode_validasi) = ?', [$flashCode])->first()
            : null;

        $programs = ProgramKeahlian::orderBy('urutan_tampil')
            ->pluck('nama_program_keahlian')
            ->filter()
            ->values();

        if ($programs->isEmpty()) {
            $programs = collect(['Teknik Sepeda Motor (TSM)']);
        }

        $testimonis = AlumniTracer::query()
            ->where('status_tampil_beranda', true)
            ->whereNotNull('isi_testimoni_alumni')
            ->where('isi_testimoni_alumni', '!=', '')
            ->orderByDesc('id')
            ->take(9)
            ->get([
                'id',
                'nama_lengkap_alumni',
                'tahun_kelulusan',
                'program_keahlian',
                'status_alumni',
                'nama_tempat_kerja',
                'posisi_pekerjaan',
                'nama_kampus',
                'program_studi',
                'nama_usaha_bidang',
                'isi_testimoni_alumni',
                'foto_profil_alumni',
            ]);

        return Inertia::render('Public/TracerStudy/Index', [
            'header'            => HalamanHeader::where('kode_halaman', 'tracer')->first(),
            'testimoni_header'  => HalamanHeader::where('kode_halaman', 'tracer_testimoni')->first(),
            'program_keahlians' => $programs,
            'passkey_verified'  => (bool) $matchedCode,
            'verified_passkey'  => $matchedCode?->kode_validasi,
            'submitted_success' => (bool) $request->session()->get('tracer_submitted_success', false),
            'testimonis'        => $testimonis,
        ]);
    }

    /**
     * Validasi passkey alumni sebelum membuka formulir kuesioner.
     */
    public function verifyPasskey(Request $request)
    {
        $request->merge([
            'kode_validasi' => Str::upper(trim((string) $request->input('kode_validasi', ''))),
        ]);

        $validated = $request->validate([
            'kode_validasi' => ['required', 'string', 'max:50'],
        ], [
            'kode_validasi.required' => 'Masukkan kode validasi alumni terlebih dahulu.',
        ]);

        $matchedCode = KodeAlumni::whereRaw('UPPER(kode_validasi) = ?', [$validated['kode_validasi']])->first();

        if (! $matchedCode) {
            return back()->withErrors([
                'kode_validasi' => 'Kode validasi alumni tidak ditemukan atau sudah tidak aktif. Pastikan kode sesuai dengan yang dibagikan sekolah.',
            ]);
        }

        $request->session()->flash('tracer_passkey_flash', $matchedCode->kode_validasi);

        return redirect()
            ->route('tracer-study.index')
            ->with('success', 'Kode validasi terverifikasi. Silakan lengkapi kuesioner Tracer Study.');
    }

    /**
     * Simpan respon kuesioner Tracer Study alumni.
     */
    public function store(Request $request)
    {
        $inputCode = Str::upper(trim((string) $request->input('kode_validasi', '')));
        $matchedCode = $inputCode !== ''
            ? KodeAlumni::whereRaw('UPPER(kode_validasi) = ?', [$inputCode])->first()
            : null;

        if (! $matchedCode) {
            return redirect()
                ->route('tracer-study.index')
                ->withErrors(['kode_validasi' => 'Sesi validasi kode alumni tidak valid atau telah berakhir. Silakan masukkan kembali kode validasi Anda.']);
        }

        $selectedStatuses = is_array($request->input('status_alumni'))
            ? $request->input('status_alumni')
            : [];

        $hasBekerja = in_array('Bekerja', $selectedStatuses, true);
        $hasKuliah = in_array('Kuliah', $selectedStatuses, true);
        $hasWirausaha = in_array('Wirausaha', $selectedStatuses, true);

        $maxYear = (int) date('Y') + 1;

        $validated = $request->validate([
            'nama_lengkap_alumni'   => ['required', 'string', 'max:150'],
            'tahun_kelulusan'       => ['required', 'digits:4', 'integer', 'min:1990', "max:{$maxYear}"],
            'program_keahlian'      => ['nullable', 'string', 'max:150'],
            'nomor_whatsapp_alumni' => ['required', 'string', 'min:9', 'max:20', 'regex:/^[0-9+]+$/'],
            'email_alumni'          => ['nullable', 'email', 'max:150'],
            'status_alumni'         => ['required', 'array', 'min:1'],
            'status_alumni.*'       => ['required', 'string', Rule::in(self::ALLOWED_STATUSES)],
            'nama_tempat_kerja'     => $hasBekerja ? ['required', 'string', 'max:150'] : ['nullable', 'string', 'max:150'],
            'posisi_pekerjaan'      => $hasBekerja ? ['required', 'string', 'max:150'] : ['nullable', 'string', 'max:150'],
            'nama_kampus'           => $hasKuliah ? ['required', 'string', 'max:150'] : ['nullable', 'string', 'max:150'],
            'program_studi'         => $hasKuliah ? ['required', 'string', 'max:150'] : ['nullable', 'string', 'max:150'],
            'nama_usaha_bidang'     => $hasWirausaha ? ['required', 'string', 'max:150'] : ['nullable', 'string', 'max:150'],
            'isi_testimoni_alumni'  => ['nullable', 'string', 'max:1000'],
            'foto_profil_alumni'    => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ], [
            'nama_lengkap_alumni.required'   => 'Nama lengkap alumni wajib diisi.',
            'tahun_kelulusan.required'       => 'Tahun kelulusan wajib diisi.',
            'tahun_kelulusan.digits'         => 'Tahun kelulusan harus 4 digit angka (contoh: 2025).',
            'tahun_kelulusan.min'            => 'Tahun kelulusan minimal 1990.',
            'tahun_kelulusan.max'            => "Tahun kelulusan maksimal {$maxYear}.",
            'nomor_whatsapp_alumni.required' => 'Nomor WhatsApp aktif wajib diisi.',
            'nomor_whatsapp_alumni.min'      => 'Nomor WhatsApp minimal 9 digit.',
            'nomor_whatsapp_alumni.regex'    => 'Nomor WhatsApp hanya boleh berisi angka.',
            'email_alumni.email'             => 'Format alamat email tidak valid.',
            'status_alumni.required'         => 'Pilih minimal 1 status aktivitas Anda saat ini.',
            'status_alumni.min'              => 'Pilih minimal 1 status aktivitas Anda saat ini.',
            'nama_tempat_kerja.required'     => 'Nama perusahaan / tempat kerja wajib diisi.',
            'posisi_pekerjaan.required'      => 'Posisi / jabatan pekerjaan wajib diisi.',
            'nama_kampus.required'           => 'Nama kampus / perguruan tinggi wajib diisi.',
            'program_studi.required'         => 'Program studi / jurusan kuliah wajib diisi.',
            'nama_usaha_bidang.required'     => 'Nama atau bidang usaha wajib diisi.',
            'foto_profil_alumni.image'       => 'Foto profil harus berupa file gambar.',
            'foto_profil_alumni.mimes'       => 'Foto profil harus berformat JPG, PNG, atau WebP.',
            'foto_profil_alumni.max'         => 'Ukuran foto profil maksimal 2 MB.',
        ]);

        $fotoUrl = null;
        if ($request->hasFile('foto_profil_alumni')) {
            $storedPath = $request->file('foto_profil_alumni')->store('tracer-study/foto', 'public');
            $fotoUrl = '/storage/' . $storedPath;
        }

        try {
            AlumniTracer::create([
                'nama_lengkap_alumni'   => trim($validated['nama_lengkap_alumni']),
                'tahun_kelulusan'       => (string) $validated['tahun_kelulusan'],
                'program_keahlian'      => trim((string) ($validated['program_keahlian'] ?: 'Teknik Sepeda Motor (TSM)')),
                'nomor_whatsapp_alumni' => trim($validated['nomor_whatsapp_alumni']),
                'email_alumni'          => ! empty($validated['email_alumni']) ? trim($validated['email_alumni']) : null,
                'status_alumni'         => array_values(array_unique($validated['status_alumni'])),
                'nama_tempat_kerja'     => $hasBekerja ? trim((string) $validated['nama_tempat_kerja']) : null,
                'posisi_pekerjaan'      => $hasBekerja ? trim((string) $validated['posisi_pekerjaan']) : null,
                'nama_kampus'           => $hasKuliah ? trim((string) $validated['nama_kampus']) : null,
                'program_studi'         => $hasKuliah ? trim((string) $validated['program_studi']) : null,
                'nama_usaha_bidang'     => $hasWirausaha ? trim((string) $validated['nama_usaha_bidang']) : null,
                'isi_testimoni_alumni'  => ! empty($validated['isi_testimoni_alumni']) ? trim($validated['isi_testimoni_alumni']) : null,
                'foto_profil_alumni'    => $fotoUrl,
                'status_tampil_beranda' => false,
            ]);
        } catch (\Throwable $th) {
            if ($fotoUrl && str_starts_with($fotoUrl, '/storage/')) {
                Storage::disk('public')->delete(substr($fotoUrl, strlen('/storage/')));
            }

            return back()->withInput()->with('error', 'Terjadi kesalahan saat menyimpan data Tracer Study.');
        }

        $request->session()->forget('tracer_passkey_verified');

        return redirect()
            ->route('tracer-study.index')
            ->with('tracer_submitted_success', true);
    }
}
