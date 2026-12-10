import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import ScrollReveal, {
    SplitTextReveal,
    SpotlightCard,
    MagneticWrap,
} from '@/Components/Public/ScrollReveal';
import {
    IconArrowRight,
    IconArrowLeft,
    IconCheck,
    IconCalendar,
    IconUpload,
    IconAlertCircle,
    IconSchool,
    IconUser,
    IconUsers,
    IconFileCheck,
    IconFileText,
} from '@tabler/icons-react';

export default function Daftar({ gelombang, program_keahlians = [] }) {
    const [step, setStep] = useState(1);
    const [agreementChecked, setAgreementChecked] = useState(false);
    const [clientErrors, setClientErrors] = useState({});

    // Default program keahlian jika database kosong
    const availablePrograms =
        program_keahlians && program_keahlians.length > 0
            ? program_keahlians.map((p) => p.nama_program_keahlian)
            : ['Teknik dan Bisnis Sepeda Motor (TBSM)'];

    // Form data 100% presisi mengikuti tabel database spmb_pendaftars
    const { data, setData, post, processing, errors, clearErrors } = useForm({
        spmb_gelombang_id: gelombang?.id || '',

        // Step 1: Identitas Calon Siswa & Pilihan Jurusan
        nama_lengkap_siswa: '',
        jenis_kelamin: 'L',
        nisn_siswa: '',
        nik_siswa: '',
        tempat_lahir_siswa: '',
        tanggal_lahir_siswa: '',
        nomor_whatsapp_siswa: '',
        pilihan_program_keahlian: availablePrograms[0] || 'Teknik dan Bisnis Sepeda Motor (TBSM)',

        // Step 2: Data Pendidikan Asal, Orang Tua / Wali, & Berkas
        asal_sekolah_smp: '',
        alamat_domisili_siswa: '',
        nama_ayah: '',
        nama_ibu_kandung: '',
        nama_wali: '',
        pekerjaan_orang_tua_wali: '',
        nomor_whatsapp_wali: '',
        file_kartu_keluarga: null,
        file_akta_kelahiran: null,
        file_ijazah_atau_skl: null,
    });

    // Validasi per tahap sebelum lanjut
    const validateStep1 = () => {
        const errs = {};
        if (!data.nama_lengkap_siswa.trim()) errs.nama_lengkap_siswa = 'Nama lengkap calon siswa wajib diisi.';
        if (!data.nisn_siswa.trim()) {
            errs.nisn_siswa = 'NISN wajib diisi.';
        } else if (data.nisn_siswa.trim().length !== 10) {
            errs.nisn_siswa = 'NISN harus tepat berjumlah 10 digit angka.';
        }
        if (!data.nik_siswa.trim()) {
            errs.nik_siswa = 'NIK wajib diisi.';
        } else if (data.nik_siswa.trim().length !== 16) {
            errs.nik_siswa = 'NIK harus tepat berjumlah 16 digit angka.';
        }
        if (!data.tempat_lahir_siswa.trim()) errs.tempat_lahir_siswa = 'Tempat lahir wajib diisi.';
        if (!data.tanggal_lahir_siswa) errs.tanggal_lahir_siswa = 'Tanggal lahir wajib diisi.';
        if (!data.nomor_whatsapp_siswa.trim()) errs.nomor_whatsapp_siswa = 'Nomor HP (WhatsApp) wajib diisi.';

        setClientErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const validateStep2 = () => {
        const errs = {};
        if (!data.asal_sekolah_smp.trim()) errs.asal_sekolah_smp = 'Asal sekolah SMP/MTs wajib diisi.';
        if (!data.alamat_domisili_siswa.trim()) errs.alamat_domisili_siswa = 'Alamat tempat tinggal lengkap wajib diisi.';
        if (!data.pekerjaan_orang_tua_wali.trim()) errs.pekerjaan_orang_tua_wali = 'Pekerjaan orang tua / wali wajib diisi.';
        if (!data.nomor_whatsapp_wali.trim()) errs.nomor_whatsapp_wali = 'Nomor WhatsApp orang tua / wali wajib diisi.';
        if (!data.file_kartu_keluarga) errs.file_kartu_keluarga = 'Berkas Kartu Keluarga (KK) wajib diunggah.';

        setClientErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleNext = () => {
        if (step === 1) {
            if (validateStep1()) {
                setStep(2);
                window.scrollTo({ top: 80, behavior: 'smooth' });
            }
        } else if (step === 2) {
            if (validateStep2()) {
                setStep(3);
                window.scrollTo({ top: 80, behavior: 'smooth' });
            }
        }
    };

    const handlePrev = () => {
        setClientErrors({});
        setStep((prev) => Math.max(1, prev - 1));
        window.scrollTo({ top: 80, behavior: 'smooth' });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!agreementChecked) {
            setClientErrors({ agreement: 'Silakan centang persetujuan keabsahan data sebelum mengirim formulir pendaftaran.' });
            return;
        }

        clearErrors();
        post('/spmb/daftar', {
            forceFormData: true,
            onError: (serverErrs) => {
                if (serverErrs.nama_lengkap_siswa || serverErrs.nisn_siswa || serverErrs.nik_siswa || serverErrs.tanggal_lahir_siswa) {
                    setStep(1);
                } else if (serverErrs.asal_sekolah_smp || serverErrs.file_kartu_keluarga) {
                    setStep(2);
                }
                window.scrollTo({ top: 80, behavior: 'smooth' });
            },
        });
    };

    const formatFileSize = (bytes) => {
        if (!bytes) return '0 KB';
        const k = 1024;
        const dm = 1;
        const sizes = ['Bytes', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    };

    const formatDateIndo = (dateStr) => {
        if (!dateStr) return '-';
        try {
            const date = new Date(dateStr);
            return new Intl.DateTimeFormat('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
            }).format(date);
        } catch {
            return dateStr;
        }
    };

    return (
        <PublicLayout title="Formulir Pendaftaran Calon Siswa">
            <div className="bg-[#F8FAFC] min-h-screen py-12 sm:py-20 font-body">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header Halaman Utama (Standar UI Publik) */}
                    <div className="text-center mb-8 sm:mb-12 space-y-2">
                        <ScrollReveal immediate variant="fade-up" delay={40}>
                            <span className="font-badge text-xs uppercase tracking-wider text-[#4F6DF5] font-semibold block">
                                Penerimaan Peserta Didik Baru
                            </span>
                        </ScrollReveal>
                        <h1 className="font-heading text-2xl sm:text-4xl font-extrabold text-[#1f1f1f] tracking-tight">
                            <SplitTextReveal immediate baseDelay={90} stagger={35}>
                                Formulir Pendaftaran <span className="text-[#4F6DF5]">Calon Siswa</span>
                            </SplitTextReveal>
                        </h1>
                        {gelombang && (
                            <ScrollReveal immediate variant="scale-up" delay={180}>
                                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EEF2FF] text-[#4F6DF5] border border-[#4F6DF5]/20 text-xs font-medium mt-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#4F6DF5] animate-pulse" />
                                    <span>Gelombang Aktif: <strong>{gelombang.nama_gelombang} ({gelombang.tahun_ajaran})</strong></span>
                                </div>
                            </ScrollReveal>
                        )}
                    </div>

                    {/* Card Container Utama (Desain Bersih & Elegan) */}
                    <ScrollReveal immediate variant="fade-up" delay={180} distance={18}>
                    <div className="bg-white rounded-3xl border border-[#e2e8f0] shadow-xl shadow-slate-200/50 p-6 sm:p-12">
                        {/* 1. STEPPER INDIKATOR (3 TAHAP DENGAN AKSEN RESMI) */}
                        <div className="max-w-2xl mx-auto mb-10 sm:mb-14">
                            <div className="flex items-center justify-between">
                                {/* Step 1: Data Diri */}
                                <div className="flex flex-col items-center">
                                    <div
                                        className={`w-9 h-9 rounded-full flex items-center justify-center font-heading text-xs sm:text-sm font-bold transition-all ${
                                            step >= 1
                                                ? 'bg-[#4F6DF5] text-white shadow-md shadow-[#4F6DF5]/30'
                                                : 'border-2 border-slate-200 text-slate-400 bg-white'
                                        }`}
                                    >
                                        {step > 1 ? <IconCheck size={16} stroke={3} /> : '1'}
                                    </div>
                                    <span
                                        className={`text-xs mt-2 text-center transition-colors ${
                                            step >= 1 ? 'font-bold text-[#1f1f1f]' : 'text-slate-400 font-medium'
                                        }`}
                                    >
                                        Data Diri
                                    </span>
                                </div>

                                {/* Connector Line 1-2 */}
                                <div
                                    className={`h-0.5 flex-1 mx-3 sm:mx-6 -mt-5 transition-colors ${
                                        step > 1 ? 'bg-[#4F6DF5]' : 'bg-slate-200'
                                    }`}
                                />

                                {/* Step 2: Data Pendidikan & Dokumen */}
                                <div className="flex flex-col items-center">
                                    <div
                                        className={`w-9 h-9 rounded-full flex items-center justify-center font-heading text-xs sm:text-sm font-bold transition-all ${
                                            step >= 2
                                                ? 'bg-[#4F6DF5] text-white shadow-md shadow-[#4F6DF5]/30'
                                                : 'border-2 border-slate-200 text-slate-400 bg-white'
                                        }`}
                                    >
                                        {step > 2 ? <IconCheck size={16} stroke={3} /> : '2'}
                                    </div>
                                    <span
                                        className={`text-xs mt-2 text-center transition-colors ${
                                            step >= 2 ? 'font-bold text-[#1f1f1f]' : 'text-slate-400 font-medium'
                                        }`}
                                    >
                                        Data Pendidikan &amp; Dokumen
                                    </span>
                                </div>

                                {/* Connector Line 2-3 */}
                                <div
                                    className={`h-0.5 flex-1 mx-3 sm:mx-6 -mt-5 transition-colors ${
                                        step > 2 ? 'bg-[#4F6DF5]' : 'bg-slate-200'
                                    }`}
                                />

                                {/* Step 3: Konfirmasi */}
                                <div className="flex flex-col items-center">
                                    <div
                                        className={`w-9 h-9 rounded-full flex items-center justify-center font-heading text-xs sm:text-sm font-bold transition-all ${
                                            step === 3
                                                ? 'bg-[#4F6DF5] text-white shadow-md shadow-[#4F6DF5]/30'
                                                : 'border-2 border-slate-200 text-slate-400 bg-white'
                                        }`}
                                    >
                                        3
                                    </div>
                                    <span
                                        className={`text-xs mt-2 text-center transition-colors ${
                                            step === 3 ? 'font-bold text-[#1f1f1f]' : 'text-slate-400 font-medium'
                                        }`}
                                    >
                                        Konfirmasi
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* FORM UTAMA */}
                        <form onSubmit={handleSubmit} noValidate>
                            {/* ============================================================== */}
                            {/* TAHAP 1: DATA DIRI & JURUSAN                                  */}
                            {/* ============================================================== */}
                            {step === 1 && (
                                <div className="space-y-8 animate-fadeIn">
                                    {/* Judul & Deskripsi Tahap 1 */}
                                    <div className="text-center space-y-1">
                                        <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-[#1f1f1f]">
                                            Data Diri
                                        </h2>
                                        <p className="font-body text-xs sm:text-sm text-[#525252]">
                                            Lengkapi informasi dasar calon siswa sesuai dengan identitas resmi
                                        </p>
                                    </div>

                                    {/* A. Identitas Calon Siswa */}
                                    <div className="space-y-5">
                                        <h3 className="font-heading text-sm sm:text-base font-bold text-[#1f1f1f] flex items-center gap-2">
                                            <span className="w-1.5 h-4 bg-[#4F6DF5] rounded-full" />
                                            <span>A. Identitas Calon Siswa</span>
                                        </h3>

                                        {/* Nama Lengkap */}
                                        <div>
                                            <label className="block text-xs sm:text-sm font-semibold text-[#1f1f1f] mb-1.5">
                                                Nama Lengkap <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={data.nama_lengkap_siswa}
                                                onChange={(e) => setData('nama_lengkap_siswa', e.target.value)}
                                                placeholder="Masukkan nama lengkap"
                                                className="w-full h-11 px-4 rounded-xl border border-[#e2e8f0] bg-white text-[#1f1f1f] text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#4F6DF5] focus:ring-4 focus:ring-[#4F6DF5]/15 transition-all shadow-xs"
                                            />
                                            {(clientErrors.nama_lengkap_siswa || errors.nama_lengkap_siswa) && (
                                                <p className="mt-1 text-xs text-red-500 font-medium">
                                                    {clientErrors.nama_lengkap_siswa || errors.nama_lengkap_siswa}
                                                </p>
                                            )}
                                        </div>

                                        {/* NISN & NIK (2 Kolom) */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                                            <div>
                                                <label className="block text-xs sm:text-sm font-semibold text-[#1f1f1f] mb-1.5">
                                                    Nomor Induk Siswa Nasional (NISN) <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    maxLength={10}
                                                    value={data.nisn_siswa}
                                                    onChange={(e) => setData('nisn_siswa', e.target.value.replace(/\D/g, ''))}
                                                    placeholder="10 digit NISN"
                                                    className="w-full h-11 px-4 rounded-xl border border-[#e2e8f0] bg-white text-[#1f1f1f] text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#4F6DF5] focus:ring-4 focus:ring-[#4F6DF5]/15 transition-all shadow-xs"
                                                />
                                                {(clientErrors.nisn_siswa || errors.nisn_siswa) && (
                                                    <p className="mt-1 text-xs text-red-500 font-medium">
                                                        {clientErrors.nisn_siswa || errors.nisn_siswa}
                                                    </p>
                                                )}
                                            </div>

                                            <div>
                                                <label className="block text-xs sm:text-sm font-semibold text-[#1f1f1f] mb-1.5">
                                                    Nomor Induk Kependudukan (NIK) <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    maxLength={16}
                                                    value={data.nik_siswa}
                                                    onChange={(e) => setData('nik_siswa', e.target.value.replace(/\D/g, ''))}
                                                    placeholder="16 digit NIK"
                                                    className="w-full h-11 px-4 rounded-xl border border-[#e2e8f0] bg-white text-[#1f1f1f] text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#4F6DF5] focus:ring-4 focus:ring-[#4F6DF5]/15 transition-all shadow-xs"
                                                />
                                                {(clientErrors.nik_siswa || errors.nik_siswa) && (
                                                    <p className="mt-1 text-xs text-red-500 font-medium">
                                                        {clientErrors.nik_siswa || errors.nik_siswa}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Tempat & Tanggal Lahir (2 Kolom) */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                                            <div>
                                                <label className="block text-xs sm:text-sm font-semibold text-[#1f1f1f] mb-1.5">
                                                    Tempat Lahir <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    value={data.tempat_lahir_siswa}
                                                    onChange={(e) => setData('tempat_lahir_siswa', e.target.value)}
                                                    placeholder="Kabupaten / Kota"
                                                    className="w-full h-11 px-4 rounded-xl border border-[#e2e8f0] bg-white text-[#1f1f1f] text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#4F6DF5] focus:ring-4 focus:ring-[#4F6DF5]/15 transition-all shadow-xs"
                                                />
                                                {(clientErrors.tempat_lahir_siswa || errors.tempat_lahir_siswa) && (
                                                    <p className="mt-1 text-xs text-red-500 font-medium">
                                                        {clientErrors.tempat_lahir_siswa || errors.tempat_lahir_siswa}
                                                    </p>
                                                )}
                                            </div>

                                            <div>
                                                <label className="block text-xs sm:text-sm font-semibold text-[#1f1f1f] mb-1.5">
                                                    Tanggal Lahir <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="date"
                                                    value={data.tanggal_lahir_siswa}
                                                    onChange={(e) => setData('tanggal_lahir_siswa', e.target.value)}
                                                    className="w-full h-11 px-4 rounded-xl border border-[#e2e8f0] bg-white text-[#1f1f1f] text-sm focus:outline-none focus:border-[#4F6DF5] focus:ring-4 focus:ring-[#4F6DF5]/15 transition-all shadow-xs"
                                                />
                                                {(clientErrors.tanggal_lahir_siswa || errors.tanggal_lahir_siswa) && (
                                                    <p className="mt-1 text-xs text-red-500 font-medium">
                                                        {clientErrors.tanggal_lahir_siswa || errors.tanggal_lahir_siswa}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Jenis Kelamin & Nomor HP WhatsApp (2 Kolom) */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                                            <div>
                                                <label className="block text-xs sm:text-sm font-semibold text-[#1f1f1f] mb-2">
                                                    Jenis Kelamin <span className="text-red-500">*</span>
                                                </label>
                                                <div className="flex items-center gap-6 h-11">
                                                    <label className="inline-flex items-center gap-2.5 cursor-pointer text-sm text-[#1f1f1f] font-medium">
                                                        <input
                                                            type="radio"
                                                            name="jenis_kelamin"
                                                            value="L"
                                                            checked={data.jenis_kelamin === 'L'}
                                                            onChange={() => setData('jenis_kelamin', 'L')}
                                                            className="w-4 h-4 text-[#4F6DF5] border-[#e2e8f0] focus:ring-[#4F6DF5]"
                                                        />
                                                        <span>Laki-laki</span>
                                                    </label>
                                                    <label className="inline-flex items-center gap-2.5 cursor-pointer text-sm text-[#1f1f1f] font-medium">
                                                        <input
                                                            type="radio"
                                                            name="jenis_kelamin"
                                                            value="P"
                                                            checked={data.jenis_kelamin === 'P'}
                                                            onChange={() => setData('jenis_kelamin', 'P')}
                                                            className="w-4 h-4 text-[#4F6DF5] border-[#e2e8f0] focus:ring-[#4F6DF5]"
                                                        />
                                                        <span>Perempuan</span>
                                                    </label>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block text-xs sm:text-sm font-semibold text-[#1f1f1f] mb-1.5">
                                                    Nomor HP (WhatsApp) Calon Siswa <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="tel"
                                                    value={data.nomor_whatsapp_siswa}
                                                    onChange={(e) => setData('nomor_whatsapp_siswa', e.target.value.replace(/[^\d+]/g, ''))}
                                                    placeholder="08xxxxxxxxxx"
                                                    className="w-full h-11 px-4 rounded-xl border border-[#e2e8f0] bg-white text-[#1f1f1f] text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#4F6DF5] focus:ring-4 focus:ring-[#4F6DF5]/15 transition-all shadow-xs"
                                                />
                                                {(clientErrors.nomor_whatsapp_siswa || errors.nomor_whatsapp_siswa) && (
                                                    <p className="mt-1 text-xs text-red-500 font-medium">
                                                        {clientErrors.nomor_whatsapp_siswa || errors.nomor_whatsapp_siswa}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* B. Pilihan Program Keahlian */}
                                    <div className="space-y-4 pt-5 border-t border-[#e2e8f0]">
                                        <h3 className="font-heading text-sm sm:text-base font-bold text-[#1f1f1f] flex items-center gap-2">
                                            <span className="w-1.5 h-4 bg-[#4F6DF5] rounded-full" />
                                            <span>B. Pilihan Program Keahlian</span>
                                        </h3>

                                        <div>
                                            <label className="block text-xs sm:text-sm font-semibold text-[#1f1f1f] mb-1.5">
                                                Program Keahlian yang Dipilih <span className="text-red-500">*</span>
                                            </label>
                                            <select
                                                value={data.pilihan_program_keahlian}
                                                onChange={(e) => setData('pilihan_program_keahlian', e.target.value)}
                                                className="w-full h-11 px-4 rounded-xl border border-[#e2e8f0] bg-white text-[#1f1f1f] text-sm focus:outline-none focus:border-[#4F6DF5] focus:ring-4 focus:ring-[#4F6DF5]/15 transition-all shadow-xs"
                                            >
                                                {availablePrograms.map((jurusan, idx) => (
                                                    <option key={idx} value={jurusan}>
                                                        {jurusan}
                                                    </option>
                                                ))}
                                            </select>
                                            <p className="text-xs text-[#525252] mt-1.5">
                                                Program keahlian resmi berbasis kurikulum industri &amp; mitra kerja sama di SMK PGRI Gumelar.
                                            </p>
                                        </div>
                                    </div>

                                    {/* Tombol Selanjutnya (Standar Tombol Pill Publik) */}
                                    <div className="flex justify-end pt-6">
                                        <MagneticWrap strength={0.2}>
                                            <button
                                                type="button"
                                                onClick={handleNext}
                                                className="inline-flex items-center gap-2.5 pl-6 pr-2 py-2.5 rounded-full bg-[#4F6DF5] hover:bg-[#3B5BDB] text-white font-body text-sm font-semibold shadow-lg shadow-[#4F6DF5]/30 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
                                            >
                                                <span>Selanjutnya</span>
                                                <span className="w-7 h-7 rounded-full bg-white text-[#4F6DF5] flex items-center justify-center shrink-0">
                                                    <IconArrowRight size={15} stroke={2.4} />
                                                </span>
                                            </button>
                                        </MagneticWrap>
                                    </div>
                                </div>
                            )}

                            {/* ============================================================== */}
                            {/* TAHAP 2: DATA PENDIDIKAN, ORANG TUA/WALI, & DOKUMEN           */}
                            {/* ============================================================== */}
                            {step === 2 && (
                                <div className="space-y-8 animate-fadeIn">
                                    {/* Judul & Deskripsi Tahap 2 */}
                                    <div className="text-center space-y-1">
                                        <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-[#1f1f1f]">
                                            Data Pendidikan &amp; Dokumen
                                        </h2>
                                        <p className="font-body text-xs sm:text-sm text-[#525252]">
                                            Lengkapi informasi asal sekolah, data orang tua/wali, dan unggah berkas persyaratan
                                        </p>
                                    </div>

                                    {/* A. Data Asal Sekolah & Domisili */}
                                    <div className="space-y-4">
                                        <h3 className="font-heading text-sm sm:text-base font-bold text-[#1f1f1f] flex items-center gap-2">
                                            <span className="w-1.5 h-4 bg-[#4F6DF5] rounded-full" />
                                            <span>A. Data Asal Sekolah &amp; Domisili</span>
                                        </h3>

                                        <div>
                                            <label className="block text-xs sm:text-sm font-semibold text-[#1f1f1f] mb-1.5">
                                                Asal Sekolah SMP / MTs <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={data.asal_sekolah_smp}
                                                onChange={(e) => setData('asal_sekolah_smp', e.target.value)}
                                                placeholder="Contoh: SMP Negeri 1 Gumelar"
                                                className="w-full h-11 px-4 rounded-xl border border-[#e2e8f0] bg-white text-[#1f1f1f] text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#4F6DF5] focus:ring-4 focus:ring-[#4F6DF5]/15 transition-all shadow-xs"
                                            />
                                            {(clientErrors.asal_sekolah_smp || errors.asal_sekolah_smp) && (
                                                <p className="mt-1 text-xs text-red-500 font-medium">
                                                    {clientErrors.asal_sekolah_smp || errors.asal_sekolah_smp}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-xs sm:text-sm font-semibold text-[#1f1f1f] mb-1.5">
                                                Alamat Tempat Tinggal (Domisili) <span className="text-red-500">*</span>
                                            </label>
                                            <textarea
                                                rows={3}
                                                value={data.alamat_domisili_siswa}
                                                onChange={(e) => setData('alamat_domisili_siswa', e.target.value)}
                                                placeholder="Nama jalan, RT/RW, Dusun, Desa/Kelurahan, Kecamatan, Kabupaten"
                                                className="w-full p-4 rounded-xl border border-[#e2e8f0] bg-white text-[#1f1f1f] text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#4F6DF5] focus:ring-4 focus:ring-[#4F6DF5]/15 transition-all shadow-xs"
                                            />
                                            {(clientErrors.alamat_domisili_siswa || errors.alamat_domisili_siswa) && (
                                                <p className="mt-1 text-xs text-red-500 font-medium">
                                                    {clientErrors.alamat_domisili_siswa || errors.alamat_domisili_siswa}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* B. Data Orang Tua / Wali */}
                                    <div className="space-y-4 pt-5 border-t border-[#e2e8f0]">
                                        <h3 className="font-heading text-sm sm:text-base font-bold text-[#1f1f1f] flex items-center gap-2">
                                            <span className="w-1.5 h-4 bg-[#4F6DF5] rounded-full" />
                                            <span>B. Data Orang Tua / Wali</span>
                                        </h3>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                                            <div>
                                                <label className="block text-xs sm:text-sm font-semibold text-[#1f1f1f] mb-1.5">
                                                    Nama Ayah Kandung
                                                </label>
                                                <input
                                                    type="text"
                                                    value={data.nama_ayah}
                                                    onChange={(e) => setData('nama_ayah', e.target.value)}
                                                    placeholder="Nama lengkap ayah kandung"
                                                    className="w-full h-11 px-4 rounded-xl border border-[#e2e8f0] bg-white text-[#1f1f1f] text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#4F6DF5] focus:ring-4 focus:ring-[#4F6DF5]/15 transition-all shadow-xs"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-xs sm:text-sm font-semibold text-[#1f1f1f] mb-1.5">
                                                    Nama Ibu Kandung
                                                </label>
                                                <input
                                                    type="text"
                                                    value={data.nama_ibu_kandung}
                                                    onChange={(e) => setData('nama_ibu_kandung', e.target.value)}
                                                    placeholder="Nama lengkap ibu kandung"
                                                    className="w-full h-11 px-4 rounded-xl border border-[#e2e8f0] bg-white text-[#1f1f1f] text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#4F6DF5] focus:ring-4 focus:ring-[#4F6DF5]/15 transition-all shadow-xs"
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                                            <div>
                                                <label className="block text-xs sm:text-sm font-semibold text-[#1f1f1f] mb-1.5">
                                                    Nama Wali (Opsional)
                                                </label>
                                                <input
                                                    type="text"
                                                    value={data.nama_wali}
                                                    onChange={(e) => setData('nama_wali', e.target.value)}
                                                    placeholder="Diisi jika tinggal bersama wali"
                                                    className="w-full h-11 px-4 rounded-xl border border-[#e2e8f0] bg-white text-[#1f1f1f] text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#4F6DF5] focus:ring-4 focus:ring-[#4F6DF5]/15 transition-all shadow-xs"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-xs sm:text-sm font-semibold text-[#1f1f1f] mb-1.5">
                                                    Pekerjaan Orang Tua / Wali <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    value={data.pekerjaan_orang_tua_wali}
                                                    onChange={(e) => setData('pekerjaan_orang_tua_wali', e.target.value)}
                                                    placeholder="Contoh: Wiraswasta, Petani, Guru, Karyawan"
                                                    className="w-full h-11 px-4 rounded-xl border border-[#e2e8f0] bg-white text-[#1f1f1f] text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#4F6DF5] focus:ring-4 focus:ring-[#4F6DF5]/15 transition-all shadow-xs"
                                                />
                                                {(clientErrors.pekerjaan_orang_tua_wali || errors.pekerjaan_orang_tua_wali) && (
                                                    <p className="mt-1 text-xs text-red-500 font-medium">
                                                        {clientErrors.pekerjaan_orang_tua_wali || errors.pekerjaan_orang_tua_wali}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-xs sm:text-sm font-semibold text-[#1f1f1f] mb-1.5">
                                                Nomor WhatsApp Orang Tua / Wali <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="tel"
                                                value={data.nomor_whatsapp_wali}
                                                onChange={(e) => setData('nomor_whatsapp_wali', e.target.value.replace(/[^\d+]/g, ''))}
                                                placeholder="08xxxxxxxxxx"
                                                className="w-full h-11 px-4 rounded-xl border border-[#e2e8f0] bg-white text-[#1f1f1f] text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#4F6DF5] focus:ring-4 focus:ring-[#4F6DF5]/15 transition-all shadow-xs"
                                            />
                                            {(clientErrors.nomor_whatsapp_wali || errors.nomor_whatsapp_wali) && (
                                                <p className="mt-1 text-xs text-red-500 font-medium">
                                                    {clientErrors.nomor_whatsapp_wali || errors.nomor_whatsapp_wali}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* C. Unggah Dokumen Persyaratan (Tampilan Slot Lembut & Elegan) */}
                                    <div className="space-y-4 pt-5 border-t border-[#e2e8f0]">
                                        <div>
                                            <h3 className="font-heading text-sm sm:text-base font-bold text-[#1f1f1f] flex items-center gap-2">
                                                <span className="w-1.5 h-4 bg-[#4F6DF5] rounded-full" />
                                                <span>C. Unggah Berkas Dokumen Persyaratan</span>
                                            </h3>
                                            <p className="text-xs text-[#525252] mt-0.5">
                                                Format berkas yang didukung: PDF, JPG, JPEG, atau PNG (Maksimal 3 MB per berkas)
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            {/* File 1: KK */}
                                            <SpotlightCard className="p-4 rounded-2xl border border-[#e2e8f0] bg-[#F8FAFC] hover:bg-[#EEF2FF]/20 transition-all space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs font-bold text-[#1f1f1f]">
                                                        Kartu Keluarga (KK) <span className="text-red-500">*</span>
                                                    </span>
                                                    {data.file_kartu_keluarga && (
                                                        <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                                                            <IconCheck size={13} stroke={3} />
                                                        </span>
                                                    )}
                                                </div>
                                                <label className="block cursor-pointer">
                                                    <input
                                                        type="file"
                                                        accept=".pdf,.jpg,.jpeg,.png"
                                                        onChange={(e) => setData('file_kartu_keluarga', e.target.files[0] || null)}
                                                        className="hidden"
                                                    />
                                                    <div className="py-5 px-3 border-2 border-dashed border-[#e2e8f0] rounded-xl text-center bg-white hover:border-[#4F6DF5] transition-all">
                                                        <div className="w-9 h-9 rounded-full bg-[#EEF2FF] text-[#4F6DF5] flex items-center justify-center mx-auto mb-1.5">
                                                            <IconUpload size={18} />
                                                        </div>
                                                        <span className="text-xs font-semibold text-[#4F6DF5] block truncate">
                                                            {data.file_kartu_keluarga ? data.file_kartu_keluarga.name : 'Pilih Berkas KK'}
                                                        </span>
                                                        <span className="text-[11px] text-slate-400 mt-0.5 block">
                                                            {data.file_kartu_keluarga ? formatFileSize(data.file_kartu_keluarga.size) : 'PDF / JPG / PNG'}
                                                        </span>
                                                    </div>
                                                </label>
                                                {(clientErrors.file_kartu_keluarga || errors.file_kartu_keluarga) && (
                                                    <p className="text-[11px] text-red-500 font-medium">
                                                        {clientErrors.file_kartu_keluarga || errors.file_kartu_keluarga}
                                                    </p>
                                                )}
                                            </SpotlightCard>

                                            {/* File 2: Akta */}
                                            <SpotlightCard className="p-4 rounded-2xl border border-[#e2e8f0] bg-[#F8FAFC] hover:bg-[#EEF2FF]/20 transition-all space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs font-bold text-[#1f1f1f]">
                                                        Akta Kelahiran <span className="text-slate-400 text-[11px] font-normal">(Opsional)</span>
                                                    </span>
                                                    {data.file_akta_kelahiran && (
                                                        <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                                                            <IconCheck size={13} stroke={3} />
                                                        </span>
                                                    )}
                                                </div>
                                                <label className="block cursor-pointer">
                                                    <input
                                                        type="file"
                                                        accept=".pdf,.jpg,.jpeg,.png"
                                                        onChange={(e) => setData('file_akta_kelahiran', e.target.files[0] || null)}
                                                        className="hidden"
                                                    />
                                                    <div className="py-5 px-3 border-2 border-dashed border-[#e2e8f0] rounded-xl text-center bg-white hover:border-[#4F6DF5] transition-all">
                                                        <div className="w-9 h-9 rounded-full bg-[#EEF2FF] text-[#4F6DF5] flex items-center justify-center mx-auto mb-1.5">
                                                            <IconUpload size={18} />
                                                        </div>
                                                        <span className="text-xs font-semibold text-[#4F6DF5] block truncate">
                                                            {data.file_akta_kelahiran ? data.file_akta_kelahiran.name : 'Pilih Berkas Akta'}
                                                        </span>
                                                        <span className="text-[11px] text-slate-400 mt-0.5 block">
                                                            {data.file_akta_kelahiran ? formatFileSize(data.file_akta_kelahiran.size) : 'PDF / JPG / PNG'}
                                                        </span>
                                                    </div>
                                                </label>
                                            </SpotlightCard>

                                            {/* File 3: Ijazah / SKL */}
                                            <SpotlightCard className="p-4 rounded-2xl border border-[#e2e8f0] bg-[#F8FAFC] hover:bg-[#EEF2FF]/20 transition-all space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs font-bold text-[#1f1f1f]">
                                                        Ijazah / SKL <span className="text-slate-400 text-[11px] font-normal">(Opsional)</span>
                                                    </span>
                                                    {data.file_ijazah_atau_skl && (
                                                        <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                                                            <IconCheck size={13} stroke={3} />
                                                        </span>
                                                    )}
                                                </div>
                                                <label className="block cursor-pointer">
                                                    <input
                                                        type="file"
                                                        accept=".pdf,.jpg,.jpeg,.png"
                                                        onChange={(e) => setData('file_ijazah_atau_skl', e.target.files[0] || null)}
                                                        className="hidden"
                                                    />
                                                    <div className="py-5 px-3 border-2 border-dashed border-[#e2e8f0] rounded-xl text-center bg-white hover:border-[#4F6DF5] transition-all">
                                                        <div className="w-9 h-9 rounded-full bg-[#EEF2FF] text-[#4F6DF5] flex items-center justify-center mx-auto mb-1.5">
                                                            <IconUpload size={18} />
                                                        </div>
                                                        <span className="text-xs font-semibold text-[#4F6DF5] block truncate">
                                                            {data.file_ijazah_atau_skl ? data.file_ijazah_atau_skl.name : 'Pilih Berkas Ijazah/SKL'}
                                                        </span>
                                                        <span className="text-[11px] text-slate-400 mt-0.5 block">
                                                            {data.file_ijazah_atau_skl ? formatFileSize(data.file_ijazah_atau_skl.size) : 'PDF / JPG / PNG'}
                                                        </span>
                                                    </div>
                                                </label>
                                            </SpotlightCard>
                                        </div>
                                    </div>

                                    {/* Tombol Navigasi Step 2 */}
                                    <div className="flex items-center justify-between pt-6">
                                        <button
                                            type="button"
                                            onClick={handlePrev}
                                            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold border border-slate-300 hover:bg-slate-50 text-[#1f1f1f] transition"
                                        >
                                            <IconArrowLeft size={14} />
                                            <span>Kembali</span>
                                        </button>

                                        <MagneticWrap strength={0.2}>
                                            <button
                                                type="button"
                                                onClick={handleNext}
                                                className="inline-flex items-center gap-2.5 pl-6 pr-2 py-2.5 rounded-full bg-[#4F6DF5] hover:bg-[#3B5BDB] text-white font-body text-sm font-semibold shadow-lg shadow-[#4F6DF5]/30 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
                                            >
                                                <span>Selanjutnya</span>
                                                <span className="w-7 h-7 rounded-full bg-white text-[#4F6DF5] flex items-center justify-center shrink-0">
                                                    <IconArrowRight size={15} stroke={2.4} />
                                                </span>
                                            </button>
                                        </MagneticWrap>
                                    </div>
                                </div>
                            )}

                            {/* ============================================================== */}
                            {/* TAHAP 3: KONFIRMASI                                           */}
                            {/* ============================================================== */}
                            {step === 3 && (
                                <div className="space-y-8 animate-fadeIn">
                                    {/* Judul & Deskripsi Tahap 3 */}
                                    <div className="text-center space-y-1">
                                        <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-[#1f1f1f]">
                                            Konfirmasi Pendaftaran
                                        </h2>
                                        <p className="font-body text-xs sm:text-sm text-[#525252]">
                                            Periksa kembali seluruh informasi dan berkas sebelum mengirimkan formulir
                                        </p>
                                    </div>

                                    {/* Ringkasan Data Diri */}
                                    <div className="bg-[#F8FAFC] rounded-2xl border border-[#e2e8f0] p-5 sm:p-6 space-y-4">
                                        <div className="flex items-center justify-between pb-3 border-b border-[#e2e8f0]">
                                            <h4 className="font-heading text-xs sm:text-sm font-bold text-[#1f1f1f] flex items-center gap-2">
                                                <span className="w-1.5 h-3.5 bg-[#4F6DF5] rounded-full" />
                                                <span>Identitas Calon Siswa &amp; Jurusan</span>
                                            </h4>
                                            <button
                                                type="button"
                                                onClick={() => setStep(1)}
                                                className="text-xs text-[#4F6DF5] hover:text-[#3B5BDB] font-semibold transition cursor-pointer"
                                            >
                                                Ubah Data
                                            </button>
                                        </div>

                                        {/* Highlight Pilihan Jurusan */}
                                        <div className="p-4 rounded-xl bg-[#EEF2FF] border border-[#4F6DF5]/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                            <div>
                                                <span className="text-[11px] font-badge uppercase tracking-wider text-[#4F6DF5] font-semibold block">
                                                    Pilihan Program Keahlian
                                                </span>
                                                <span className="font-heading text-sm sm:text-base font-bold text-[#1f1f1f]">
                                                    {data.pilihan_program_keahlian || '-'}
                                                </span>
                                            </div>
                                            <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-white text-[#4F6DF5] text-xs font-bold border border-[#4F6DF5]/30 shadow-xs font-badge">
                                                Pilihan Utama
                                            </span>
                                        </div>

                                        {/* Grid Terstruktur Rapi untuk Data Siswa */}
                                        <div className="bg-white rounded-xl border border-[#e2e8f0] overflow-hidden divide-y divide-[#e2e8f0]">
                                            {/* Baris 1: Nama Lengkap & Jenis Kelamin */}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#e2e8f0]">
                                                <div className="p-3.5 flex flex-col justify-center">
                                                    <span className="text-[11px] font-medium text-[#525252] uppercase tracking-wide">Nama Lengkap</span>
                                                    <span className="text-sm font-bold text-[#1f1f1f] mt-0.5">{data.nama_lengkap_siswa || '-'}</span>
                                                </div>
                                                <div className="p-3.5 flex flex-col justify-center">
                                                    <span className="text-[11px] font-medium text-[#525252] uppercase tracking-wide">Jenis Kelamin</span>
                                                    <span className="text-sm font-semibold text-[#1f1f1f] mt-0.5">{data.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'}</span>
                                                </div>
                                            </div>

                                            {/* Baris 2: NISN & NIK */}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#e2e8f0]">
                                                <div className="p-3.5 flex flex-col justify-center">
                                                    <span className="text-[11px] font-medium text-[#525252] uppercase tracking-wide">NISN (10 Digit)</span>
                                                    <span className="text-sm font-semibold text-[#1f1f1f] font-mono mt-0.5">{data.nisn_siswa || '-'}</span>
                                                </div>
                                                <div className="p-3.5 flex flex-col justify-center">
                                                    <span className="text-[11px] font-medium text-[#525252] uppercase tracking-wide">NIK (16 Digit)</span>
                                                    <span className="text-sm font-semibold text-[#1f1f1f] font-mono mt-0.5">{data.nik_siswa || '-'}</span>
                                                </div>
                                            </div>

                                            {/* Baris 3: Tempat, Tanggal Lahir & No WhatsApp Siswa */}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#e2e8f0]">
                                                <div className="p-3.5 flex flex-col justify-center">
                                                    <span className="text-[11px] font-medium text-[#525252] uppercase tracking-wide">Tempat, Tanggal Lahir</span>
                                                    <span className="text-sm font-semibold text-[#1f1f1f] mt-0.5">
                                                        {data.tempat_lahir_siswa || '-'}, {formatDateIndo(data.tanggal_lahir_siswa)}
                                                    </span>
                                                </div>
                                                <div className="p-3.5 flex flex-col justify-center">
                                                    <span className="text-[11px] font-medium text-[#525252] uppercase tracking-wide">No. WhatsApp Calon Siswa</span>
                                                    <span className="text-sm font-semibold text-[#1f1f1f] mt-0.5">{data.nomor_whatsapp_siswa || '-'}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Ringkasan Asal Sekolah & Orang Tua */}
                                    <div className="bg-[#F8FAFC] rounded-2xl border border-[#e2e8f0] p-5 sm:p-6 space-y-4">
                                        <div className="flex items-center justify-between pb-3 border-b border-[#e2e8f0]">
                                            <h4 className="font-heading text-xs sm:text-sm font-bold text-[#1f1f1f] flex items-center gap-2">
                                                <span className="w-1.5 h-3.5 bg-[#4F6DF5] rounded-full" />
                                                <span>Pendidikan Asal &amp; Orang Tua / Wali</span>
                                            </h4>
                                            <button
                                                type="button"
                                                onClick={() => setStep(2)}
                                                className="text-xs text-[#4F6DF5] hover:text-[#3B5BDB] font-semibold transition cursor-pointer"
                                            >
                                                Ubah Data
                                            </button>
                                        </div>

                                        <div className="bg-white rounded-xl border border-[#e2e8f0] overflow-hidden divide-y divide-[#e2e8f0]">
                                            {/* Baris 1: Asal Sekolah & No WA Ortu */}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#e2e8f0]">
                                                <div className="p-3.5 flex flex-col justify-center">
                                                    <span className="text-[11px] font-medium text-[#525252] uppercase tracking-wide">Asal Sekolah SMP/MTs</span>
                                                    <span className="text-sm font-bold text-[#1f1f1f] mt-0.5">{data.asal_sekolah_smp || '-'}</span>
                                                </div>
                                                <div className="p-3.5 flex flex-col justify-center">
                                                    <span className="text-[11px] font-medium text-[#525252] uppercase tracking-wide">No. WhatsApp Orang Tua / Wali</span>
                                                    <span className="text-sm font-semibold text-[#1f1f1f] mt-0.5">{data.nomor_whatsapp_wali || '-'}</span>
                                                </div>
                                            </div>

                                            {/* Baris 2: Nama Ayah & Nama Ibu (Dipisah) */}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#e2e8f0]">
                                                <div className="p-3.5 flex flex-col justify-center">
                                                    <span className="text-[11px] font-medium text-[#525252] uppercase tracking-wide">Nama Ayah Kandung</span>
                                                    <span className="text-sm font-semibold text-[#1f1f1f] mt-0.5">{data.nama_ayah || '-'}</span>
                                                </div>
                                                <div className="p-3.5 flex flex-col justify-center">
                                                    <span className="text-[11px] font-medium text-[#525252] uppercase tracking-wide">Nama Ibu Kandung</span>
                                                    <span className="text-sm font-semibold text-[#1f1f1f] mt-0.5">{data.nama_ibu_kandung || '-'}</span>
                                                </div>
                                            </div>

                                            {/* Baris 3: Pekerjaan Ortu & Nama Wali */}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#e2e8f0]">
                                                <div className="p-3.5 flex flex-col justify-center">
                                                    <span className="text-[11px] font-medium text-[#525252] uppercase tracking-wide">Pekerjaan Orang Tua / Wali</span>
                                                    <span className="text-sm font-semibold text-[#1f1f1f] mt-0.5">{data.pekerjaan_orang_tua_wali || '-'}</span>
                                                </div>
                                                <div className="p-3.5 flex flex-col justify-center">
                                                    <span className="text-[11px] font-medium text-[#525252] uppercase tracking-wide">Nama Wali (Opsional)</span>
                                                    <span className="text-sm font-semibold text-[#1f1f1f] mt-0.5">{data.nama_wali || 'Tidak ada'}</span>
                                                </div>
                                            </div>

                                            {/* Baris 4: Alamat Domisili Lengkap */}
                                            <div className="p-3.5 flex flex-col justify-center">
                                                <span className="text-[11px] font-medium text-[#525252] uppercase tracking-wide">Alamat Lengkap Domisili Siswa</span>
                                                <span className="text-sm font-medium text-[#1f1f1f] mt-0.5 leading-relaxed">{data.alamat_domisili_siswa || '-'}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Ringkasan Berkas Terunggah */}
                                    <div className="bg-[#F8FAFC] rounded-2xl border border-[#e2e8f0] p-5 sm:p-6 space-y-4">
                                        <div className="flex items-center justify-between pb-3 border-b border-[#e2e8f0]">
                                            <h4 className="font-heading text-xs sm:text-sm font-bold text-[#1f1f1f] flex items-center gap-2">
                                                <span className="w-1.5 h-3.5 bg-[#4F6DF5] rounded-full" />
                                                <span>Berkas Persyaratan</span>
                                            </h4>
                                            <button
                                                type="button"
                                                onClick={() => setStep(2)}
                                                className="text-xs text-[#4F6DF5] hover:text-[#3B5BDB] font-semibold transition cursor-pointer"
                                            >
                                                Ubah Berkas
                                            </button>
                                        </div>

                                        <div className="bg-white rounded-xl border border-[#e2e8f0] overflow-hidden divide-y divide-[#e2e8f0]">
                                            {/* Berkas 1: Kartu Keluarga */}
                                            <div className="p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200">
                                                        <IconFileCheck size={18} />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <span className="text-[11px] font-medium text-[#525252] uppercase tracking-wide block">
                                                            Kartu Keluarga (KK) <span className="text-rose-500 font-bold">*Wajib</span>
                                                        </span>
                                                        <span className="text-xs sm:text-sm font-semibold text-[#1f1f1f] truncate block">
                                                            {data.file_kartu_keluarga ? data.file_kartu_keluarga.name : 'Belum diunggah'}
                                                        </span>
                                                    </div>
                                                </div>
                                                {data.file_kartu_keluarga ? (
                                                    <span className="self-start sm:self-auto text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium border border-emerald-200 font-badge">
                                                        Terlampir ({formatFileSize(data.file_kartu_keluarga.size)})
                                                    </span>
                                                ) : (
                                                    <span className="self-start sm:self-auto text-[11px] px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 font-medium border border-rose-200 font-badge">
                                                        Belum Dilampirkan
                                                    </span>
                                                )}
                                            </div>

                                            {/* Berkas 2: Akta Kelahiran */}
                                            <div className="p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                                                        data.file_akta_kelahiran ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-slate-50 text-slate-400 border-slate-200'
                                                    }`}>
                                                        {data.file_akta_kelahiran ? <IconFileCheck size={18} /> : <IconFileText size={18} />}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <span className="text-[11px] font-medium text-[#525252] uppercase tracking-wide block">
                                                            Akta Kelahiran <span className="text-slate-400 text-[10px]">(Opsional)</span>
                                                        </span>
                                                        <span className="text-xs sm:text-sm font-semibold text-[#1f1f1f] truncate block">
                                                            {data.file_akta_kelahiran ? data.file_akta_kelahiran.name : 'Tidak dilampirkan'}
                                                        </span>
                                                    </div>
                                                </div>
                                                {data.file_akta_kelahiran ? (
                                                    <span className="self-start sm:self-auto text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium border border-emerald-200 font-badge">
                                                        Terlampir ({formatFileSize(data.file_akta_kelahiran.size)})
                                                    </span>
                                                ) : (
                                                    <span className="self-start sm:self-auto text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-500 font-medium font-badge">
                                                        Lewati
                                                    </span>
                                                )}
                                            </div>

                                            {/* Berkas 3: Ijazah / SKL */}
                                            <div className="p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                                                        data.file_ijazah_atau_skl ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-slate-50 text-slate-400 border-slate-200'
                                                    }`}>
                                                        {data.file_ijazah_atau_skl ? <IconFileCheck size={18} /> : <IconFileText size={18} />}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <span className="text-[11px] font-medium text-[#525252] uppercase tracking-wide block">
                                                            Ijazah / Surat Keterangan Lulus (SKL) <span className="text-slate-400 text-[10px]">(Opsional)</span>
                                                        </span>
                                                        <span className="text-xs sm:text-sm font-semibold text-[#1f1f1f] truncate block">
                                                            {data.file_ijazah_atau_skl ? data.file_ijazah_atau_skl.name : 'Tidak dilampirkan'}
                                                        </span>
                                                    </div>
                                                </div>
                                                {data.file_ijazah_atau_skl ? (
                                                    <span className="self-start sm:self-auto text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium border border-emerald-200 font-badge">
                                                        Terlampir ({formatFileSize(data.file_ijazah_atau_skl.size)})
                                                    </span>
                                                ) : (
                                                    <span className="self-start sm:self-auto text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-500 font-medium font-badge">
                                                        Lewati
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Checkbox Persetujuan Kebenaran Data */}
                                    <div className="p-4 sm:p-5 rounded-2xl border border-[#4F6DF5]/25 bg-[#EEF2FF]/60">
                                        <label className="flex items-start gap-3 cursor-pointer select-none">
                                            <input
                                                type="checkbox"
                                                checked={agreementChecked}
                                                onChange={(e) => {
                                                    setAgreementChecked(e.target.checked);
                                                    if (e.target.checked) {
                                                        setClientErrors((prev) => {
                                                            const copy = { ...prev };
                                                            delete copy.agreement;
                                                            return copy;
                                                        });
                                                    }
                                                }}
                                                className="w-4 h-4 mt-0.5 text-[#4F6DF5] border-[#e2e8f0] rounded-sm focus:ring-[#4F6DF5] shrink-0"
                                            />
                                            <span className="text-xs sm:text-[13px] text-[#1f1f1f] leading-relaxed">
                                                Saya menyatakan dengan sesungguhnya bahwa seluruh data yang saya isikan dan dokumen yang saya unggah adalah <strong>benar, sah, dan dapat dipertanggungjawabkan</strong> sesuai ketentuan penerimaan peserta didik baru SMK PGRI Gumelar.
                                            </span>
                                        </label>
                                        {clientErrors.agreement && (
                                            <p className="mt-2 text-xs text-red-500 font-medium">
                                                {clientErrors.agreement}
                                            </p>
                                        )}
                                    </div>

                                    {/* Server Error Alert jika ada */}
                                    {Object.keys(errors).length > 0 && (
                                        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 space-y-1">
                                            <p className="font-bold flex items-center gap-1.5">
                                                <IconAlertCircle size={16} />
                                                <span>Mohon periksa kembali formulir Anda:</span>
                                            </p>
                                            <ul className="list-disc list-inside space-y-0.5 pl-2">
                                                {Object.values(errors).map((err, i) => (
                                                    <li key={i}>{err}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {/* Tombol Navigasi Step 3 */}
                                    <div className="flex items-center justify-between pt-6">
                                        <button
                                            type="button"
                                            onClick={handlePrev}
                                            disabled={processing}
                                            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold border border-slate-300 hover:bg-slate-50 text-[#1f1f1f] transition disabled:opacity-50"
                                        >
                                            <IconArrowLeft size={14} />
                                            <span>Kembali</span>
                                        </button>

                                        <MagneticWrap strength={0.2}>
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="inline-flex items-center gap-2.5 pl-6 pr-2 py-2.5 rounded-full bg-[#4F6DF5] hover:bg-[#3B5BDB] active:bg-[#3B5BDB] text-white font-body text-sm font-semibold shadow-lg shadow-[#4F6DF5]/30 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                                            >
                                                <span>{processing ? 'Menyimpan Pendaftaran...' : 'Kirim Pendaftaran'}</span>
                                                <span className="w-7 h-7 rounded-full bg-white text-[#4F6DF5] flex items-center justify-center shrink-0">
                                                    <IconArrowRight size={15} stroke={2.4} />
                                                </span>
                                            </button>
                                        </MagneticWrap>
                                    </div>
                                </div>
                            )}
                        </form>
                    </div>
                    </ScrollReveal>
                </div>
            </div>
        </PublicLayout>
    );
}
