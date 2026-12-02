<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\KodeAlumni;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class KodeAlumniController extends Controller
{
    /**
     * Tampilkan daftar kode validasi (passkey) Tracer Study alumni.
     */
    public function index()
    {
        $kodes = KodeAlumni::orderByDesc('id')->get();

        return Inertia::render('Admin/KodeAlumni/Index', [
            'title' => 'Kode Alumni',
            'kodes' => $kodes,
        ]);
    }

    /**
     * Simpan kode validasi alumni baru.
     */
    public function store(Request $request)
    {
        $request->merge([
            'kode_validasi' => Str::upper(trim((string) $request->input('kode_validasi', ''))),
        ]);

        $validated = $request->validate([
            'kode_validasi' => ['required', 'string', 'min:4', 'max:50', 'unique:kode_alumnis,kode_validasi'],
        ], [
            'kode_validasi.required' => 'Kode validasi alumni wajib diisi.',
            'kode_validasi.min'      => 'Kode validasi minimal 4 karakter.',
            'kode_validasi.max'      => 'Kode validasi maksimal 50 karakter.',
            'kode_validasi.unique'   => 'Kode validasi ini sudah terdaftar.',
        ]);

        KodeAlumni::create([
            'kode_validasi' => $validated['kode_validasi'],
        ]);

        return redirect()
            ->route('admin.kode-alumni')
            ->with('success', 'Kode validasi alumni berhasil ditambahkan.');
    }

    /**
     * Perbarui kode validasi alumni.
     */
    public function update(Request $request, KodeAlumni $kodeAlumni)
    {
        $request->merge([
            'kode_validasi' => Str::upper(trim((string) $request->input('kode_validasi', ''))),
        ]);

        $validated = $request->validate([
            'kode_validasi' => [
                'required',
                'string',
                'min:4',
                'max:50',
                Rule::unique('kode_alumnis', 'kode_validasi')->ignore($kodeAlumni->id),
            ],
        ], [
            'kode_validasi.required' => 'Kode validasi alumni wajib diisi.',
            'kode_validasi.min'      => 'Kode validasi minimal 4 karakter.',
            'kode_validasi.max'      => 'Kode validasi maksimal 50 karakter.',
            'kode_validasi.unique'   => 'Kode validasi ini sudah digunakan.',
        ]);

        $kodeAlumni->update([
            'kode_validasi' => $validated['kode_validasi'],
        ]);

        return redirect()
            ->route('admin.kode-alumni')
            ->with('success', 'Kode validasi alumni berhasil diperbarui.');
    }

    /**
     * Hapus kode validasi alumni.
     */
    public function destroy(KodeAlumni $kodeAlumni)
    {
        if (KodeAlumni::count() <= 1) {
            return back()->with('error', 'Minimal harus ada 1 kode validasi aktif agar alumni tetap dapat mengakses kuesioner.');
        }

        $kodeAlumni->delete();

        return redirect()
            ->route('admin.kode-alumni')
            ->with('success', 'Kode validasi alumni berhasil dihapus.');
    }
}
