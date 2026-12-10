import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useForm } from '@inertiajs/react';
import {
    IconAlertCircle,
    IconArrowDown,
    IconArrowRight,
    IconArrowUp,
    IconCheck,
    IconChevronDown,
    IconChevronUp,
    IconDeviceDesktop,
    IconDeviceMobile,
    IconDownload,
    IconEdit,
    IconExternalLink,
    IconEye,
    IconFileTypePdf,
    IconInfoCircle,
    IconPencil,
    IconPhoto,
    IconPlus,
    IconSparkles,
    IconTrash,
    IconUpload,
    IconX,
} from '@tabler/icons-react';
import AdminLayout from '@/Layouts/AdminLayout';
import CmsButton from '@/Components/Admin/CmsButton';
import PublicPagePreviewFrame from '@/Components/Admin/PublicPagePreviewFrame';
import SpmbContent from '@/Components/Public/SpmbContent';
import {
    buildRawTitleFromWords,
    parseTitleHighlights,
    renderHeroTitle,
    stripHighlightTags,
} from '@/Utils/textHighlight';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const MAX_PDF_BYTES = 10 * 1024 * 1024;

function renderStyledTitle(text, defaultFullText, _highlightWords = [], highlightClass = 'text-blue-600') {
    const raw = text || defaultFullText;
    if (!raw) return '';
    return renderHeroTitle(raw, [], highlightClass);
}

const inputClass = (hasError) =>
    `w-full h-10 px-3 text-sm rounded-md border bg-surface-primary text-content-primary placeholder:text-content-disabled shadow-xs transition focus:outline-none ${
        hasError
            ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
            : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
    }`;

const textareaClass = (hasError) =>
    `w-full p-3 text-sm rounded-md border bg-surface-primary text-content-primary placeholder:text-content-disabled shadow-xs transition focus:outline-none ${
        hasError
            ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
            : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
    }`;

/**
 * Input Judul dengan pemilih warna aksen biru per kata & pratinjau langsung
 * (Selaras dengan komponen HeaderSectionCard di Academic Hub)
 */
function WordHighlightField({
    label,
    required = false,
    maxLength = 255,
    value = '',
    onChange,
    placeholder = '',
    error = '',
    subjudulPreview = '',
    darkPreview = false,
    highlightClass = 'text-[#4F6BED]',
}) {
    const initialParsed = useMemo(() => parseTitleHighlights(value || ''), []);
    const [cleanTitle, setCleanTitle] = useState(initialParsed.cleanText);
    const [wordsList, setWordsList] = useState(initialParsed.words);
    const lastEmittedRef = useRef(value || '');

    useEffect(() => {
        if ((value || '') !== lastEmittedRef.current) {
            const parsed = parseTitleHighlights(value || '');
            setCleanTitle(parsed.cleanText);
            setWordsList(parsed.words);
            lastEmittedRef.current = value || '';
        }
    }, [value]);

    const handleTitleChange = (e) => {
        const newText = e.target.value;
        setCleanTitle(newText);

        const rawTokens = newText.trim().split(/\s+/).filter(Boolean);
        const newWords = rawTokens.map((w, idx) => {
            const matchedPrev = wordsList.find(
                (prev) => prev.text.toLowerCase() === w.toLowerCase()
            );
            return {
                id: idx,
                text: w,
                isHighlighted: matchedPrev ? matchedPrev.isHighlighted : false,
            };
        });

        setWordsList(newWords);
        const rawTitle = buildRawTitleFromWords(newWords) || newText;
        lastEmittedRef.current = rawTitle;
        onChange(rawTitle);
    };

    const handleToggleWord = (idx) => {
        const updated = wordsList.map((w, i) =>
            i === idx ? { ...w, isHighlighted: !w.isHighlighted } : w
        );
        setWordsList(updated);
        const rawTitle = buildRawTitleFromWords(updated) || cleanTitle;
        lastEmittedRef.current = rawTitle;
        onChange(rawTitle);
    };

    const handleResetHighlights = () => {
        const updated = wordsList.map((w) => ({ ...w, isHighlighted: false }));
        setWordsList(updated);
        lastEmittedRef.current = cleanTitle;
        onChange(cleanTitle);
    };

    const hasAnyHighlight = wordsList.some((w) => w.isHighlighted);

    return (
        <div>
            <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-content-primary">
                    {label} {required && <span className="text-content-negative">*</span>}
                </label>
                <span className="text-xs text-content-tertiary">
                    {cleanTitle.length}/{maxLength}
                </span>
            </div>

            <input
                type="text"
                maxLength={maxLength}
                value={cleanTitle}
                onChange={handleTitleChange}
                placeholder={placeholder}
                className={inputClass(Boolean(error))}
            />

            {error && (
                <p className="mt-1 text-xs font-medium text-content-negative">{error}</p>
            )}

            {wordsList.length > 0 && (
                <div className="mt-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-content-primary">
                            <IconSparkles size={15} className="text-[#4F6BED]" />
                            <span>Pilih Kata untuk Aksen Biru:</span>
                            <span className="text-[11px] font-normal text-content-tertiary">
                                (Klik kata untuk mengaktifkan/mematikan)
                            </span>
                        </div>
                        {hasAnyHighlight && (
                            <button
                                type="button"
                                onClick={handleResetHighlights}
                                className="text-[11px] font-medium text-content-tertiary hover:text-content-primary hover:underline cursor-pointer"
                            >
                                Reset Hitam Semua
                            </button>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {wordsList.map((word, idx) => (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => handleToggleWord(idx)}
                                className={`px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 cursor-pointer ${
                                    word.isHighlighted
                                        ? 'bg-[#EEF2FF] text-[#4F6BED] border border-[#4F6BED]/60 font-semibold shadow-xs ring-2 ring-[#4F6BED]/10'
                                        : 'bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-200/90 shadow-xs hover:border-slate-300 font-normal'
                                }`}
                            >
                                {word.isHighlighted && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#4F6BED] shrink-0" />
                                )}
                                <span>{word.text}</span>
                            </button>
                        ))}
                    </div>

                    <div className="pt-2.5 border-t border-slate-200/60 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                            <span className="flex items-center gap-1.5">
                                <IconEye size={13} className="text-[#4F6BED]" />
                                <span>Pratinjau Tampilan di Website Publik:</span>
                            </span>
                            <span className="text-[10px] text-content-tertiary font-sans uppercase tracking-wider">
                                Simulasi Kanvas
                            </span>
                        </div>

                        <div
                            className={`p-3.5 rounded-xl border shadow-xs ${
                                darkPreview
                                    ? 'bg-slate-900 border-slate-800'
                                    : 'bg-white border-slate-200'
                            }`}
                        >
                            <div
                                className={`text-base sm:text-lg font-bold font-heading leading-snug tracking-tight ${
                                    darkPreview ? 'text-white' : 'text-[#252525]'
                                }`}
                            >
                                {wordsList.map((w, idx) => (
                                    <React.Fragment key={idx}>
                                        {idx > 0 && ' '}
                                        {w.isHighlighted ? (
                                            <span className={highlightClass}>{w.text}</span>
                                        ) : (
                                            <span>{w.text}</span>
                                        )}
                                    </React.Fragment>
                                ))}
                            </div>
                            {subjudulPreview && (
                                <p
                                    className={`text-xs mt-1.5 leading-relaxed font-body line-clamp-2 ${
                                        darkPreview ? 'text-slate-300' : 'text-[rgba(37,37,37,0.7)]'
                                    }`}
                                >
                                    {subjudulPreview}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

const DEFAULT_PREVIEW_BIAYA = [
    { komponen_biaya: 'Biaya Pendaftaran', keterangan: 'Pembayaran saat mendaftar', nominal_biaya: 'Rp. -' },
    { komponen_biaya: 'Seragam Sekolah', keterangan: '1 set (menyesuaikan ketentuan)', nominal_biaya: 'Rp. -' },
    { komponen_biaya: 'SPP / Komite', keterangan: 'Pembayaran per semester', nominal_biaya: 'Rp. -' },
    { komponen_biaya: 'Kegiatan Pembelajaran', keterangan: 'Praktik, uji kompetensi, dll.', nominal_biaya: 'Rp. -' },
    { komponen_biaya: 'Lain-lain', keterangan: 'Disesuaikan dengan program sekolah', nominal_biaya: 'Rp. -' },
];

const DEFAULT_PREVIEW_ALUR = [
    {
        langkah: '1',
        judul: 'Isi Formulir Pendaftaran',
        deskripsi: 'Lengkapi formulir PPDB online dengan data diri, informasi pendidikan, alamat, kontak orang tua, dan pilihan program keahlian.',
    },
    {
        langkah: '2',
        judul: 'Unggah Dokumen Persyaratan',
        deskripsi: 'Unggah dokumen yang diminta dalam format digital. Pastikan semua berkas terbaca jelas dan sesuai ketentuan sekolah.',
    },
    {
        langkah: '3',
        judul: 'Periksa dan Kirim Formulir',
        deskripsi: 'Periksa kembali data dan dokumen yang telah diisi. Jika sudah benar dan lengkap, kirim formulir pendaftaran.',
    },
    {
        langkah: '4',
        judul: 'Terima Bukti Pendaftaran',
        deskripsi: 'Setelah formulir berhasil dikirim, simpan nomor atau bukti pendaftaran sebagai referensi untuk proses selanjutnya.',
    },
    {
        langkah: '5',
        judul: 'Verifikasi oleh Sekolah',
        deskripsi: 'Panitia PPDB memeriksa kelengkapan dokumen dan kesesuaian data. Lakukan perbaikan jika ada informasi yang perlu dilengkapi.',
    },
    {
        langkah: '6',
        judul: 'Informasi Hasil Seleksi',
        deskripsi: 'Pantau pengumuman melalui kanal resmi sekolah. Jika diterima, ikuti petunjuk daftar ulang dan tahapan berikutnya.',
    },
];

function CompactImageUpload({
    label,
    helperNote = 'Rasio lanskap 16:9 · JPG, PNG, WebP · Maks. 3 MB',
    currentUrl,
    file,
    error,
    onFileSelect,
    aspectRatio = 'aspect-video',
    maxPreviewWidth = 'max-w-[220px]',
}) {
    const fileInputRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);
    const [clientError, setClientError] = useState('');
    const [previewUrl, setPreviewUrl] = useState(currentUrl || '');

    useEffect(() => {
        if (!file) {
            setPreviewUrl(currentUrl || '');
            return undefined;
        }
        const objectUrl = URL.createObjectURL(file);
        setPreviewUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [file, currentUrl]);

    const validateAndSet = (picked) => {
        if (!picked) return;
        if (!ALLOWED_IMAGE_TYPES.includes(picked.type)) {
            setClientError('Format gambar harus JPG, PNG, atau WebP.');
            if (fileInputRef.current) fileInputRef.current.value = '';
            return;
        }
        if (picked.size > MAX_IMAGE_BYTES) {
            setClientError('Ukuran gambar maksimal 3 MB.');
            if (fileInputRef.current) fileInputRef.current.value = '';
            return;
        }
        setClientError('');
        onFileSelect(picked);
    };

    const handleClear = () => {
        setClientError('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        onFileSelect(null);
    };

    const displayError = clientError || error;

    return (
        <div className="flex flex-col h-full">
            <span className="block text-sm font-medium text-content-primary mb-1.5">
                {label}
            </span>
            <div
                onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    validateAndSet(e.dataTransfer?.files?.[0]);
                }}
                className={`flex-1 p-5 rounded-lg border border-dashed flex flex-col justify-center items-center text-center transition-colors ${
                    isDragging
                        ? 'border-brand-500 bg-brand-50'
                        : 'border-stroke-input bg-surface-primary hover:border-brand-300'
                }`}
            >
                {previewUrl ? (
                    <div className="w-full space-y-3">
                        <div
                            className={`w-full ${maxPreviewWidth} mx-auto ${aspectRatio} rounded-md border border-stroke-card bg-surface-secondary overflow-hidden`}
                        >
                            <img
                                src={previewUrl}
                                alt={label}
                                className="w-full h-full object-cover"
                                onError={() => setPreviewUrl('')}
                            />
                        </div>

                        <p className="text-xs text-content-secondary">
                            Unggah atau seret file baru ke kotak ini untuk mengganti.
                        </p>

                        <div className="space-y-2">
                            <CmsButton
                                type="button"
                                hierarchy="secondary"
                                size="md"
                                prefixIcon={<IconUpload size={16} className="text-brand-500" />}
                                onClick={() => fileInputRef.current?.click()}
                                className="w-full"
                            >
                                Ganti File
                            </CmsButton>

                            {file && (
                                <CmsButton
                                    type="button"
                                    hierarchy="tertiary"
                                    size="sm"
                                    onClick={handleClear}
                                    className="w-full"
                                >
                                    Batal Ganti
                                </CmsButton>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="w-full space-y-3">
                        <div className="w-10 h-10 mx-auto rounded-lg bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-500">
                            <IconUpload size={18} stroke={1.8} />
                        </div>

                        <div className="space-y-1">
                            <p className="text-sm font-bold text-content-primary">
                                Unggah File
                            </p>
                            <p className="text-xs text-content-secondary">
                                Unggah atau seret dan lepas ke dalam kotak ini.
                            </p>
                        </div>

                        <CmsButton
                            type="button"
                            hierarchy="primary"
                            size="md"
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full"
                        >
                            Pilih File
                        </CmsButton>
                    </div>
                )}

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => validateAndSet(e.target.files?.[0])}
                    className="hidden"
                />

                <p className="mt-3 text-xs text-content-tertiary">
                    {helperNote}
                </p>

                {file && (
                    <p className="mt-1.5 text-xs font-medium text-brand-600 truncate max-w-full">
                        Dipilih: {file.name}
                    </p>
                )}

                {displayError && (
                    <p className="mt-1.5 text-xs font-medium text-content-negative">
                        {displayError}
                    </p>
                )}
            </div>
        </div>
    );
}

export default function Halaman({
    title = 'Pengaturan Halaman SPMB',
    halaman,
    gelombang_aktif = null,
    semua_gelombang = [],
}) {
    const initialBiaya = useMemo(
        () => (Array.isArray(halaman?.daftar_rincian_biaya) ? halaman.daftar_rincian_biaya : []),
        [halaman]
    );
    const initialAlur = useMemo(
        () => (Array.isArray(halaman?.daftar_alur_pendaftaran) ? halaman.daftar_alur_pendaftaran : []),
        [halaman]
    );

    // 1. Form Seksi 1: Hero Utama & Brosur PDF
    const heroForm = useForm({
        judul_hero_spmb: halaman?.judul_hero_spmb || '',
        subjudul_hero_spmb: halaman?.subjudul_hero_spmb || '',
        gambar_hero_spmb: null,
        file_brosur_pdf: null,
    });

    const isHeroDirty = useMemo(() => {
        return (
            heroForm.data.judul_hero_spmb !== (halaman?.judul_hero_spmb || '') ||
            heroForm.data.subjudul_hero_spmb !== (halaman?.subjudul_hero_spmb || '') ||
            Boolean(heroForm.data.gambar_hero_spmb) ||
            Boolean(heroForm.data.file_brosur_pdf)
        );
    }, [heroForm.data, halaman]);

    // 2. Form Seksi 2: Informasi Biaya Pendidikan
    const biayaForm = useForm({
        judul_biaya: halaman?.judul_biaya || '',
        subjudul_biaya: halaman?.subjudul_biaya || '',
        daftar_rincian_biaya: initialBiaya,
    });

    const isBiayaDirty = useMemo(() => {
        return (
            biayaForm.data.judul_biaya !== (halaman?.judul_biaya || '') ||
            biayaForm.data.subjudul_biaya !== (halaman?.subjudul_biaya || '') ||
            JSON.stringify(biayaForm.data.daftar_rincian_biaya) !== JSON.stringify(initialBiaya)
        );
    }, [biayaForm.data, halaman, initialBiaya]);

    // 3. Form Seksi 3: Alur & Tahapan Pendaftaran
    const alurForm = useForm({
        judul_alur_pendaftaran: halaman?.judul_alur_pendaftaran || '',
        subjudul_alur_pendaftaran: halaman?.subjudul_alur_pendaftaran || '',
        daftar_alur_pendaftaran: initialAlur,
    });

    const isAlurDirty = useMemo(() => {
        return (
            alurForm.data.judul_alur_pendaftaran !== (halaman?.judul_alur_pendaftaran || '') ||
            alurForm.data.subjudul_alur_pendaftaran !== (halaman?.subjudul_alur_pendaftaran || '') ||
            JSON.stringify(alurForm.data.daftar_alur_pendaftaran) !== JSON.stringify(initialAlur)
        );
    }, [alurForm.data, halaman, initialAlur]);

    // Form Seksi: Banner Ajakan / Kartu Gelombang
    const bannerForm = useForm({
        judul_banner_bawah_spmb: stripHighlightTags(halaman?.judul_banner_bawah_spmb || ''),
        subjudul_banner_bawah_spmb: halaman?.subjudul_banner_bawah_spmb || '',
    });

    const isBannerDirty = useMemo(() => {
        return (
            bannerForm.data.judul_banner_bawah_spmb !==
                stripHighlightTags(halaman?.judul_banner_bawah_spmb || '') ||
            bannerForm.data.subjudul_banner_bawah_spmb !== (halaman?.subjudul_banner_bawah_spmb || '')
        );
    }, [bannerForm.data, halaman]);

    // Mode Halaman: 'edit' | 'preview' & Pratinjau Device: 'desktop' | 'mobile'
    const [pageMode, setPageMode] = useState('edit');
    const [previewDevice, setPreviewDevice] = useState('desktop');

    const heroPreviewUrl = useMemo(() => {
        if (heroForm.data.gambar_hero_spmb instanceof File) {
            return URL.createObjectURL(heroForm.data.gambar_hero_spmb);
        }
        return halaman?.gambar_hero_spmb || '';
    }, [heroForm.data.gambar_hero_spmb, halaman?.gambar_hero_spmb]);

    const heroPreviewPdf = useMemo(() => {
        if (heroForm.data.file_brosur_pdf instanceof File) {
            return URL.createObjectURL(heroForm.data.file_brosur_pdf);
        }
        return halaman?.file_brosur_pdf || '';
    }, [heroForm.data.file_brosur_pdf, halaman?.file_brosur_pdf]);

    const hasUnsavedChanges = isHeroDirty || isBiayaDirty || isAlurDirty || isBannerDirty;

    const previewHalaman = useMemo(
        () => ({
            ...halaman,
            judul_hero_spmb: heroForm.data.judul_hero_spmb,
            subjudul_hero_spmb: heroForm.data.subjudul_hero_spmb,
            gambar_hero_spmb: heroPreviewUrl,
            file_brosur_pdf: heroPreviewPdf || halaman?.file_brosur_pdf,
            judul_biaya: biayaForm.data.judul_biaya,
            subjudul_biaya: biayaForm.data.subjudul_biaya,
            daftar_rincian_biaya:
                biayaForm.data.daftar_rincian_biaya?.length > 0
                    ? biayaForm.data.daftar_rincian_biaya
                    : DEFAULT_PREVIEW_BIAYA,
            judul_alur_pendaftaran: alurForm.data.judul_alur_pendaftaran,
            subjudul_alur_pendaftaran: alurForm.data.subjudul_alur_pendaftaran,
            daftar_alur_pendaftaran:
                alurForm.data.daftar_alur_pendaftaran?.length > 0
                    ? alurForm.data.daftar_alur_pendaftaran
                    : DEFAULT_PREVIEW_ALUR,
            judul_banner_bawah_spmb: bannerForm.data.judul_banner_bawah_spmb,
            subjudul_banner_bawah_spmb: bannerForm.data.subjudul_banner_bawah_spmb,
        }),
        [
            halaman,
            heroForm.data.judul_hero_spmb,
            heroForm.data.subjudul_hero_spmb,
            heroPreviewUrl,
            heroPreviewPdf,
            biayaForm.data.judul_biaya,
            biayaForm.data.subjudul_biaya,
            biayaForm.data.daftar_rincian_biaya,
            alurForm.data.judul_alur_pendaftaran,
            alurForm.data.subjudul_alur_pendaftaran,
            alurForm.data.daftar_alur_pendaftaran,
            bannerForm.data.judul_banner_bawah_spmb,
            bannerForm.data.subjudul_banner_bawah_spmb,
        ]
    );

    // Collapsible sections
    const [openHero, setOpenHero] = useState(true);
    const [openBiaya, setOpenBiaya] = useState(true);
    const [openAlur, setOpenAlur] = useState(true);
    const [openBanner, setOpenBanner] = useState(true);

    // PDF Upload state
    const pdfInputRef = useRef(null);
    const [pdfDragging, setPdfDragging] = useState(false);
    const [pdfClientError, setPdfClientError] = useState('');

    // Drawer: Biaya
    const [biayaDrawerOpen, setBiayaDrawerOpen] = useState(false);
    const [editingBiayaIndex, setEditingBiayaIndex] = useState(null);
    const [biayaDraft, setBiayaDraft] = useState({
        komponen_biaya: '',
        nominal_biaya: '',
        keterangan: '',
    });
    const [biayaDraftError, setBiayaDraftError] = useState('');

    // Drawer: Alur
    const [alurDrawerOpen, setAlurDrawerOpen] = useState(false);
    const [editingAlurIndex, setEditingAlurIndex] = useState(null);
    const [alurDraft, setAlurDraft] = useState({
        langkah: '',
        judul: '',
        deskripsi: '',
    });
    const [alurDraftError, setAlurDraftError] = useState('');

    // Delete confirmation modal state
    const [deleteConfirm, setDeleteConfirm] = useState(null); // { type: 'biaya' | 'alur', index, label }

    useEffect(() => {
        const hasOverlay = biayaDrawerOpen || alurDrawerOpen || deleteConfirm !== null;
        document.body.style.overflow = hasOverlay ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [biayaDrawerOpen, alurDrawerOpen, deleteConfirm]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key !== 'Escape') return;
            if (deleteConfirm) {
                setDeleteConfirm(null);
                return;
            }
            if (biayaDrawerOpen) {
                setBiayaDrawerOpen(false);
                return;
            }
            if (alurDrawerOpen) {
                setAlurDrawerOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [biayaDrawerOpen, alurDrawerOpen, deleteConfirm]);

    const handlePickPdf = (picked) => {
        if (!picked) return;
        setPdfClientError('');
        if (picked.type !== 'application/pdf') {
            setPdfClientError('File brosur wajib berupa dokumen PDF.');
            return;
        }
        if (picked.size > MAX_PDF_BYTES) {
            setPdfClientError('Ukuran file brosur maksimal 10 MB.');
            return;
        }
        heroForm.setData('file_brosur_pdf', picked);
    };

    // --- Save Handlers per Seksi ---
    const handleSaveHero = (e) => {
        e.preventDefault();
        heroForm.post('/admin/spmb-halaman/hero', {
            forceFormData: true,
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                heroForm.setData((prev) => ({
                    ...prev,
                    gambar_hero_spmb: null,
                    file_brosur_pdf: null,
                }));
            },
        });
    };

    const handleResetHero = () => {
        heroForm.clearErrors();
        setPdfClientError('');
        heroForm.setData({
            judul_hero_spmb: halaman?.judul_hero_spmb || '',
            subjudul_hero_spmb: halaman?.subjudul_hero_spmb || '',
            gambar_hero_spmb: null,
            file_brosur_pdf: null,
        });
    };

    const handleSaveBiaya = (e) => {
        e.preventDefault();
        biayaForm.put('/admin/spmb-halaman/biaya', {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const handleResetBiaya = () => {
        biayaForm.clearErrors();
        biayaForm.setData({
            judul_biaya: halaman?.judul_biaya || '',
            subjudul_biaya: halaman?.subjudul_biaya || '',
            daftar_rincian_biaya: initialBiaya,
        });
    };

    const handleSaveAlur = (e) => {
        e.preventDefault();
        alurForm.put('/admin/spmb-halaman/alur', {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const handleResetAlur = () => {
        alurForm.clearErrors();
        alurForm.setData({
            judul_alur_pendaftaran: halaman?.judul_alur_pendaftaran || '',
            subjudul_alur_pendaftaran: halaman?.subjudul_alur_pendaftaran || '',
            daftar_alur_pendaftaran: initialAlur,
        });
    };

    const handleSaveBanner = (e) => {
        e.preventDefault();
        bannerForm.post('/admin/spmb-halaman/banner', {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const handleResetBanner = () => {
        bannerForm.clearErrors();
        bannerForm.setData({
            judul_banner_bawah_spmb: stripHighlightTags(halaman?.judul_banner_bawah_spmb || ''),
            subjudul_banner_bawah_spmb: halaman?.subjudul_banner_bawah_spmb || '',
        });
    };

    // --- Biaya Drawer Handlers ---
    const openAddBiaya = () => {
        setEditingBiayaIndex(null);
        setBiayaDraft({ komponen_biaya: '', nominal_biaya: '', keterangan: '' });
        setBiayaDraftError('');
        setBiayaDrawerOpen(true);
    };

    const openEditBiaya = (idx) => {
        const item = biayaForm.data.daftar_rincian_biaya[idx];
        setEditingBiayaIndex(idx);
        setBiayaDraft({
            komponen_biaya: item?.komponen_biaya || '',
            nominal_biaya: item?.nominal_biaya || '',
            keterangan: item?.keterangan || '',
        });
        setBiayaDraftError('');
        setBiayaDrawerOpen(true);
    };

    const saveBiayaDraft = (e) => {
        e.preventDefault();
        if (!biayaDraft.komponen_biaya.trim()) {
            setBiayaDraftError('Nama komponen biaya wajib diisi.');
            return;
        }
        const nextList = [...biayaForm.data.daftar_rincian_biaya];
        const cleanItem = {
            komponen_biaya: biayaDraft.komponen_biaya.trim(),
            nominal_biaya: biayaDraft.nominal_biaya.trim() || '-',
            keterangan: biayaDraft.keterangan.trim(),
        };
        if (editingBiayaIndex !== null) {
            nextList[editingBiayaIndex] = cleanItem;
        } else {
            nextList.push(cleanItem);
        }
        biayaForm.setData('daftar_rincian_biaya', nextList);
        setBiayaDrawerOpen(false);
    };

    // --- Alur Drawer Handlers ---
    const openAddAlur = () => {
        setEditingAlurIndex(null);
        setAlurDraft({
            langkah: String(alurForm.data.daftar_alur_pendaftaran.length + 1),
            judul: '',
            deskripsi: '',
        });
        setAlurDraftError('');
        setAlurDrawerOpen(true);
    };

    const openEditAlur = (idx) => {
        const item = alurForm.data.daftar_alur_pendaftaran[idx];
        setEditingAlurIndex(idx);
        setAlurDraft({
            langkah: item?.langkah || String(idx + 1),
            judul: item?.judul || '',
            deskripsi: item?.deskripsi || '',
        });
        setAlurDraftError('');
        setAlurDrawerOpen(true);
    };

    const saveAlurDraft = (e) => {
        e.preventDefault();
        if (!alurDraft.judul.trim()) {
            setAlurDraftError('Judul langkah pendaftaran wajib diisi.');
            return;
        }
        const nextList = [...alurForm.data.daftar_alur_pendaftaran];
        const cleanItem = {
            langkah: alurDraft.langkah.trim() || String(nextList.length + 1),
            judul: alurDraft.judul.trim(),
            deskripsi: alurDraft.deskripsi.trim(),
        };
        if (editingAlurIndex !== null) {
            nextList[editingAlurIndex] = cleanItem;
        } else {
            nextList.push(cleanItem);
        }
        alurForm.setData('daftar_alur_pendaftaran', nextList);
        setAlurDrawerOpen(false);
    };

    const moveAlur = (idx, direction) => {
        const targetIdx = idx + direction;
        const list = [...alurForm.data.daftar_alur_pendaftaran];
        if (targetIdx < 0 || targetIdx >= list.length) return;
        const temp = list[idx];
        list[idx] = list[targetIdx];
        list[targetIdx] = temp;
        const renumbered = list.map((item, i) => ({
            ...item,
            langkah: String(i + 1),
        }));
        alurForm.setData('daftar_alur_pendaftaran', renumbered);
    };

    const confirmDelete = () => {
        if (!deleteConfirm) return;
        if (deleteConfirm.type === 'biaya') {
            const nextList = biayaForm.data.daftar_rincian_biaya.filter(
                (_, i) => i !== deleteConfirm.index
            );
            biayaForm.setData('daftar_rincian_biaya', nextList);
        } else if (deleteConfirm.type === 'alur') {
            const nextList = alurForm.data.daftar_alur_pendaftaran
                .filter((_, i) => i !== deleteConfirm.index)
                .map((item, i) => ({ ...item, langkah: String(i + 1) }));
            alurForm.setData('daftar_alur_pendaftaran', nextList);
        }
        setDeleteConfirm(null);
    };

    return (
        <AdminLayout
            title={title}
            subtitle="Atur informasi brosur resmi, kebijakan biaya, dan 6 langkah alur pendaftaran SPMB pada portal publik."
            headerActions={
                <div className="inline-flex rounded-lg border border-stroke-card p-1 bg-surface-secondary">
                    <button
                        type="button"
                        onClick={() => setPageMode('edit')}
                        className={`inline-flex items-center gap-1.5 h-8 px-3 text-xs sm:text-sm rounded-md transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/25 ${
                            pageMode === 'edit'
                                ? 'bg-surface-primary border border-brand-200 shadow-xs text-brand-600 font-semibold'
                                : 'text-content-secondary hover:text-content-primary font-medium'
                        }`}
                    >
                        <IconPencil size={15} className={pageMode === 'edit' ? 'text-brand-500' : 'text-content-warning'} />
                        <span>Mode Edit</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setPageMode('preview')}
                        className={`inline-flex items-center gap-1.5 h-8 px-3 text-xs sm:text-sm rounded-md transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/25 ${
                            pageMode === 'preview'
                                ? 'bg-surface-primary border border-brand-200 shadow-xs text-brand-600 font-semibold'
                                : 'text-content-secondary hover:text-content-primary font-medium'
                        }`}
                    >
                        <IconEye size={15} className="text-brand-500" />
                        <span>Pratinjau Publik</span>
                    </button>
                </div>
            }
        >
            {pageMode === 'edit' ? (
                <div className="space-y-6">
                {/* SEKSI 1: HERO & BROSUR PDF (SIMPAN MANDIRI) */}
                <form
                    onSubmit={handleSaveHero}
                    noValidate
                    className="bg-surface-primary rounded-xl border border-stroke-card shadow-admin-card overflow-hidden"
                >
                    <button
                        type="button"
                        onClick={() => setOpenHero(!openHero)}
                        className="w-full p-5 flex items-center justify-between gap-4 text-left hover:bg-surface-secondary/40 transition"
                    >
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h2 className="text-base font-bold text-content-primary">
                                    Hero Utama & Brosur PDF SPMB
                                </h2>
                                {!openHero && isHeroDirty && (
                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-warning-100 border border-warning-500/30 text-xs font-medium text-content-warning">
                                        <span className="w-1.5 h-1.5 rounded-full bg-warning-500" />
                                        <span>Belum disimpan</span>
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-content-secondary mt-0.5">
                                Judul pembuka halaman SPMB, gambar latar, dan file brosur resmi PDF.
                            </p>
                        </div>
                        <span className="text-content-tertiary shrink-0">
                            {openHero ? <IconChevronUp size={18} /> : <IconChevronDown size={18} />}
                        </span>
                    </button>

                    {openHero && (
                        <div className="p-5 border-t border-stroke-card">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                                {/* Kolom Kiri: Form Judul, Subjudul, & Brosur PDF */}
                                <div className="lg:col-span-8 flex flex-col justify-between space-y-4">
                                    <WordHighlightField
                                        label="Judul Hero SPMB"
                                        required
                                        maxLength={255}
                                        value={heroForm.data.judul_hero_spmb}
                                        onChange={(val) => heroForm.setData('judul_hero_spmb', val)}
                                        placeholder="Contoh: Wujudkan Masa Depanmu Bersama SMK PGRI Gumelar"
                                        error={heroForm.errors.judul_hero_spmb}
                                        subjudulPreview={heroForm.data.subjudul_hero_spmb}
                                    />

                                    <div className="flex-1 flex flex-col">
                                        <div className="flex items-center justify-between mb-1.5">
                                            <label className="text-sm font-medium text-content-primary">
                                                Subjudul Hero SPMB <span className="text-content-negative">*</span>
                                            </label>
                                            <span className="text-xs text-content-tertiary">
                                                {heroForm.data.subjudul_hero_spmb.length} karakter
                                            </span>
                                        </div>
                                        <textarea
                                            rows={3}
                                            value={heroForm.data.subjudul_hero_spmb}
                                            onChange={(e) =>
                                                heroForm.setData('subjudul_hero_spmb', e.target.value)
                                            }
                                            placeholder="Masukkan paragraf pengantar pendaftaran..."
                                            className={textareaClass(Boolean(heroForm.errors.subjudul_hero_spmb))}
                                        />
                                        <p className="mt-1 text-xs text-content-tertiary">
                                            Ideal 100–250 karakter agar teks pengantar tetap ringkas dan seimbang.
                                        </p>
                                        {heroForm.errors.subjudul_hero_spmb && (
                                            <p className="mt-1 text-xs font-medium text-content-negative">
                                                {heroForm.errors.subjudul_hero_spmb}
                                            </p>
                                        )}
                                    </div>

                                    {/* Upload Brosur PDF */}
                                    <div>
                                        <label className="block text-sm font-medium text-content-primary mb-1.5">
                                            Dokumen Brosur Resmi (PDF)
                                        </label>

                                        <div
                                            onClick={() => pdfInputRef.current?.click()}
                                            onDragOver={(e) => {
                                                e.preventDefault();
                                                setPdfDragging(true);
                                            }}
                                            onDragLeave={() => setPdfDragging(false)}
                                            onDrop={(e) => {
                                                e.preventDefault();
                                                setPdfDragging(false);
                                                handlePickPdf(e.dataTransfer.files?.[0]);
                                            }}
                                            className={`cursor-pointer rounded-lg border border-dashed p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition ${
                                                pdfDragging
                                                    ? 'border-brand-500 bg-brand-50'
                                                    : 'border-stroke-input bg-surface-primary hover:border-brand-300'
                                            }`}
                                        >
                                            <input
                                                ref={pdfInputRef}
                                                type="file"
                                                accept="application/pdf"
                                                className="hidden"
                                                onChange={(e) => handlePickPdf(e.target.files?.[0])}
                                            />
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-brand-50 border border-brand-200 text-brand-500 flex items-center justify-center shrink-0">
                                                    <IconFileTypePdf size={20} />
                                                </div>
                                                <div>
                                                    <div className="text-sm font-medium text-content-primary">
                                                        {heroForm.data.file_brosur_pdf
                                                            ? heroForm.data.file_brosur_pdf.name
                                                            : 'Klik untuk unggah atau seret file PDF brosur ke sini'}
                                                    </div>
                                                    <div className="text-xs text-content-tertiary mt-0.5">
                                                        Format wajib PDF · Maksimal 10 MB
                                                    </div>
                                                </div>
                                            </div>

                                            {halaman?.file_brosur_pdf && !heroForm.data.file_brosur_pdf && (
                                                <div className="flex flex-col items-end gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                                                    <a
                                                        href="/spmb/unduh-brosur"
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border border-brand-500/20 bg-brand-500/10 text-brand-600 font-medium hover:bg-brand-500/15 transition"
                                                    >
                                                        <span>Lihat / Unduh Brosur</span>
                                                        <IconExternalLink size={13} />
                                                    </a>
                                                    <span className="text-[11px] text-content-tertiary truncate max-w-[200px]" title={halaman.file_brosur_pdf}>
                                                        {halaman.file_brosur_pdf.split('/').pop()}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                        {(pdfClientError || heroForm.errors.file_brosur_pdf) && (
                                            <p className="mt-1 text-xs font-medium text-content-negative">
                                                {pdfClientError || heroForm.errors.file_brosur_pdf}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Kolom Kanan: Foto / Gambar Latar Hero SPMB */}
                                <div className="lg:col-span-4 flex flex-col">
                                    <CompactImageUpload
                                        label="Gambar Latar Hero SPMB (Lanskap 16:9)"
                                        helperNote="Rasio lanskap 16:9 · JPG, PNG, WebP · Maks. 3 MB"
                                        currentUrl={halaman?.gambar_hero_spmb}
                                        file={heroForm.data.gambar_hero_spmb}
                                        error={heroForm.errors.gambar_hero_spmb}
                                        onFileSelect={(picked) => heroForm.setData('gambar_hero_spmb', picked)}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Footer Seksi 1: Simpan Mandiri */}
                    <div className="px-5 py-3.5 border-t border-stroke-card bg-surface-primary flex flex-wrap items-center justify-between gap-2">
                        {isHeroDirty ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-warning-100 border border-warning-500/30 text-xs font-medium text-content-warning">
                                <span className="w-1.5 h-1.5 rounded-full bg-warning-500" />
                                <span>Perubahan belum disimpan</span>
                            </span>
                        ) : (
                            <span className="text-xs text-content-tertiary">
                                Pengaturan hero dan brosur tersimpan.
                            </span>
                        )}
                        <div className="flex flex-wrap items-center gap-2 ml-auto">
                            {isHeroDirty && (
                                <CmsButton
                                    type="button"
                                    hierarchy="tertiary"
                                    size="sm"
                                    onClick={handleResetHero}
                                    disabled={heroForm.processing}
                                >
                                    Batalkan Perubahan
                                </CmsButton>
                            )}
                            <CmsButton
                                type="submit"
                                hierarchy="primary"
                                size="md"
                                loading={heroForm.processing}
                            >
                                {heroForm.processing ? 'Menyimpan...' : 'Simpan Hero & Brosur'}
                            </CmsButton>
                        </div>
                    </div>
                </form>

                {/* SEKSI 2: INFORMASI BIAYA PENDIDIKAN (SIMPAN MANDIRI) */}
                <form
                    onSubmit={handleSaveBiaya}
                    noValidate
                    className="bg-surface-primary rounded-xl border border-stroke-card shadow-admin-card overflow-hidden"
                >
                    <button
                        type="button"
                        onClick={() => setOpenBiaya(!openBiaya)}
                        className="w-full p-5 flex items-center justify-between gap-4 text-left hover:bg-surface-secondary/40 transition"
                    >
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h2 className="text-base font-bold text-content-primary">
                                    Informasi & Rincian Biaya Pendidikan
                                </h2>
                                {!openBiaya && isBiayaDirty && (
                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-warning-100 border border-warning-500/30 text-xs font-medium text-content-warning">
                                        <span className="w-1.5 h-1.5 rounded-full bg-warning-500" />
                                        <span>Belum disimpan</span>
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-content-secondary mt-0.5">
                                Kelola komponen pembiayaan atau kebijakan subsidi pendaftaran.
                            </p>
                        </div>
                        <span className="text-content-tertiary shrink-0">
                            {openBiaya ? <IconChevronUp size={18} /> : <IconChevronDown size={18} />}
                        </span>
                    </button>

                    {openBiaya && (
                        <div className="p-5 border-t border-stroke-card space-y-5">
                            <div className="space-y-4">
                                <WordHighlightField
                                    label="Judul Seksi Biaya"
                                    required
                                    maxLength={255}
                                    value={biayaForm.data.judul_biaya}
                                    onChange={(val) => biayaForm.setData('judul_biaya', val)}
                                    placeholder="Contoh: Informasi Biaya Pendidikan"
                                    error={biayaForm.errors.judul_biaya}
                                    subjudulPreview={biayaForm.data.subjudul_biaya}
                                />

                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label className="block text-sm font-medium text-content-primary">
                                            Subjudul Seksi Biaya <span className="text-content-negative">*</span>
                                        </label>
                                        <span className="text-xs text-content-tertiary">
                                            {biayaForm.data.subjudul_biaya.length} karakter
                                        </span>
                                    </div>
                                    <textarea
                                        rows={3}
                                        value={biayaForm.data.subjudul_biaya}
                                        onChange={(e) =>
                                            biayaForm.setData('subjudul_biaya', e.target.value)
                                        }
                                        placeholder="Masukkan keterangan kebijakan pembiayaan..."
                                        className={textareaClass(Boolean(biayaForm.errors.subjudul_biaya))}
                                    />
                                    {biayaForm.errors.subjudul_biaya && (
                                        <p className="mt-1 text-xs font-medium text-content-negative">
                                            {biayaForm.errors.subjudul_biaya}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Daftar Komponen Biaya */}
                            <div>
                                <div className="flex items-center justify-between gap-3 mb-3">
                                    <div className="text-sm font-medium text-content-primary">
                                        Daftar Komponen Biaya (
                                        {biayaForm.data.daftar_rincian_biaya.length})
                                    </div>
                                    <CmsButton
                                        type="button"
                                        hierarchy="secondary"
                                        size="sm"
                                        prefixIcon={<IconPlus size={14} className="text-brand-500" />}
                                        onClick={openAddBiaya}
                                    >
                                        Tambah Komponen
                                    </CmsButton>
                                </div>

                                {biayaForm.data.daftar_rincian_biaya.length > 0 ? (
                                    <div className="border border-stroke-card rounded-xl overflow-hidden divide-y divide-stroke-card">
                                        {biayaForm.data.daftar_rincian_biaya.map((item, idx) => (
                                            <div
                                                key={idx}
                                                className="p-3.5 sm:px-4 bg-surface-primary flex items-center justify-between gap-4 hover:bg-surface-secondary/40 transition"
                                            >
                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="text-sm font-semibold text-content-primary">
                                                            {item.komponen_biaya}
                                                        </span>
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs border border-brand-500/20 bg-brand-500/10 text-brand-600 font-medium">
                                                            {item.nominal_biaya || '-'}
                                                        </span>
                                                    </div>
                                                    {item.keterangan && (
                                                        <p className="text-xs text-content-secondary mt-0.5">
                                                            {item.keterangan}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="inline-flex items-center gap-1 shrink-0">
                                                    <CmsButton
                                                        type="button"
                                                        hierarchy="tertiary"
                                                        tone="warning"
                                                        size="icon-sm"
                                                        title="Ubah komponen biaya"
                                                        onClick={() => openEditBiaya(idx)}
                                                    >
                                                        <IconEdit size={16} />
                                                    </CmsButton>
                                                    <CmsButton
                                                        type="button"
                                                        hierarchy="tertiary"
                                                        tone="danger"
                                                        size="icon-sm"
                                                        title="Hapus komponen biaya"
                                                        onClick={() =>
                                                            setDeleteConfirm({
                                                                type: 'biaya',
                                                                index: idx,
                                                                label: item.komponen_biaya,
                                                             })
                                                        }
                                                    >
                                                        <IconTrash size={16} />
                                                    </CmsButton>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="p-6 rounded-xl border border-dashed border-stroke-input text-center text-xs text-content-tertiary">
                                        Belum ada rincian komponen biaya yang ditambahkan.
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Footer Seksi 2: Simpan Mandiri */}
                    <div className="px-5 py-3.5 border-t border-stroke-card bg-surface-primary flex flex-wrap items-center justify-between gap-2">
                        {isBiayaDirty ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-warning-100 border border-warning-500/30 text-xs font-medium text-content-warning">
                                <span className="w-1.5 h-1.5 rounded-full bg-warning-500" />
                                <span>Perubahan belum disimpan</span>
                            </span>
                        ) : (
                            <span className="text-xs text-content-tertiary">
                                Pengaturan informasi biaya tersimpan.
                            </span>
                        )}
                        <div className="flex flex-wrap items-center gap-2 ml-auto">
                            {isBiayaDirty && (
                                <CmsButton
                                    type="button"
                                    hierarchy="tertiary"
                                    size="sm"
                                    onClick={handleResetBiaya}
                                    disabled={biayaForm.processing}
                                >
                                    Batalkan Perubahan
                                </CmsButton>
                            )}
                            <CmsButton
                                type="submit"
                                hierarchy="primary"
                                size="md"
                                loading={biayaForm.processing}
                            >
                                {biayaForm.processing ? 'Menyimpan...' : 'Simpan Informasi Biaya'}
                            </CmsButton>
                        </div>
                    </div>
                </form>

                {/* SEKSI 3: ALUR PENDAFTARAN (SIMPAN MANDIRI) */}
                <form
                    onSubmit={handleSaveAlur}
                    noValidate
                    className="bg-surface-primary rounded-xl border border-stroke-card shadow-admin-card overflow-hidden"
                >
                    <button
                        type="button"
                        onClick={() => setOpenAlur(!openAlur)}
                        className="w-full p-5 flex items-center justify-between gap-4 text-left hover:bg-surface-secondary/40 transition"
                    >
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h2 className="text-base font-bold text-content-primary">
                                    Tahapan Alur Pendaftaran
                                </h2>
                                {!openAlur && isAlurDirty && (
                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-warning-100 border border-warning-500/30 text-xs font-medium text-content-warning">
                                        <span className="w-1.5 h-1.5 rounded-full bg-warning-500" />
                                        <span>Belum disimpan</span>
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-content-secondary mt-0.5">
                                Panduan langkah-langkah pendaftaran online bagi calon siswa baru.
                            </p>
                        </div>
                        <span className="text-content-tertiary shrink-0">
                            {openAlur ? <IconChevronUp size={18} /> : <IconChevronDown size={18} />}
                        </span>
                    </button>

                    {openAlur && (
                        <div className="p-5 border-t border-stroke-card space-y-5">
                            <div className="space-y-4">
                                <WordHighlightField
                                    label="Judul Seksi Alur"
                                    required
                                    maxLength={255}
                                    value={alurForm.data.judul_alur_pendaftaran}
                                    onChange={(val) => alurForm.setData('judul_alur_pendaftaran', val)}
                                    placeholder="Contoh: Alur & Tahapan Pendaftaran"
                                    error={alurForm.errors.judul_alur_pendaftaran}
                                    subjudulPreview={alurForm.data.subjudul_alur_pendaftaran}
                                />

                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label className="block text-sm font-medium text-content-primary">
                                            Subjudul Seksi Alur{' '}
                                            <span className="text-content-negative">*</span>
                                        </label>
                                        <span className="text-xs text-content-tertiary">
                                            {alurForm.data.subjudul_alur_pendaftaran.length} karakter
                                        </span>
                                    </div>
                                    <textarea
                                        rows={3}
                                        value={alurForm.data.subjudul_alur_pendaftaran}
                                        onChange={(e) =>
                                            alurForm.setData('subjudul_alur_pendaftaran', e.target.value)
                                        }
                                        placeholder="Masukkan deskripsi singkat alur pendaftaran..."
                                        className={textareaClass(
                                            Boolean(alurForm.errors.subjudul_alur_pendaftaran)
                                        )}
                                    />
                                    {alurForm.errors.subjudul_alur_pendaftaran && (
                                        <p className="mt-1 text-xs font-medium text-content-negative">
                                            {alurForm.errors.subjudul_alur_pendaftaran}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Daftar Langkah Alur */}
                            <div>
                                <div className="flex items-center justify-between gap-3 mb-3">
                                    <div className="text-sm font-medium text-content-primary">
                                        Daftar Langkah Pendaftaran (
                                        {alurForm.data.daftar_alur_pendaftaran.length})
                                    </div>
                                    <CmsButton
                                        type="button"
                                        hierarchy="secondary"
                                        size="sm"
                                        prefixIcon={<IconPlus size={14} className="text-brand-500" />}
                                        onClick={openAddAlur}
                                    >
                                        Tambah Langkah
                                    </CmsButton>
                                </div>

                                {alurForm.data.daftar_alur_pendaftaran.length > 0 ? (
                                    <div className="border border-stroke-card rounded-xl overflow-hidden divide-y divide-stroke-card">
                                        {alurForm.data.daftar_alur_pendaftaran.map((item, idx) => (
                                            <div
                                                key={idx}
                                                className="p-3.5 sm:px-4 bg-surface-primary flex items-start justify-between gap-4 hover:bg-surface-secondary/40 transition"
                                            >
                                                <div className="flex items-start gap-3 min-w-0">
                                                    <span className="w-7 h-7 rounded-full border border-brand-500/20 bg-brand-500/10 text-brand-600 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                                                        {item.langkah || idx + 1}
                                                    </span>
                                                    <div className="min-w-0">
                                                        <div className="text-sm font-semibold text-content-primary">
                                                            {item.judul}
                                                        </div>
                                                        {item.deskripsi && (
                                                            <p className="text-xs text-content-secondary mt-0.5">
                                                                {item.deskripsi}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="inline-flex items-center gap-1 shrink-0">
                                                    <CmsButton
                                                        type="button"
                                                        hierarchy="tertiary"
                                                        tone="brand"
                                                        size="icon-sm"
                                                        disabled={idx === 0}
                                                        title="Pindahkan ke atas"
                                                        onClick={() => moveAlur(idx, -1)}
                                                    >
                                                        <IconArrowUp size={15} />
                                                    </CmsButton>
                                                    <CmsButton
                                                        type="button"
                                                        hierarchy="tertiary"
                                                        tone="brand"
                                                        size="icon-sm"
                                                        disabled={
                                                            idx ===
                                                            alurForm.data.daftar_alur_pendaftaran
                                                                .length -
                                                                1
                                                        }
                                                        title="Pindahkan ke bawah"
                                                        onClick={() => moveAlur(idx, 1)}
                                                    >
                                                        <IconArrowDown size={15} />
                                                    </CmsButton>
                                                    <CmsButton
                                                        type="button"
                                                        hierarchy="tertiary"
                                                        tone="warning"
                                                        size="icon-sm"
                                                        title="Ubah langkah"
                                                        onClick={() => openEditAlur(idx)}
                                                    >
                                                        <IconEdit size={16} />
                                                    </CmsButton>
                                                    <CmsButton
                                                        type="button"
                                                        hierarchy="tertiary"
                                                        tone="danger"
                                                        size="icon-sm"
                                                        title="Hapus langkah"
                                                        onClick={() =>
                                                            setDeleteConfirm({
                                                                type: 'alur',
                                                                index: idx,
                                                                label: item.judul,
                                                            })
                                                        }
                                                    >
                                                        <IconTrash size={16} />
                                                    </CmsButton>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="p-6 rounded-xl border border-dashed border-stroke-input text-center text-xs text-content-tertiary">
                                        Belum ada tahapan alur pendaftaran yang ditambahkan.
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Footer Seksi 3: Simpan Mandiri */}
                    <div className="px-5 py-3.5 border-t border-stroke-card bg-surface-primary flex flex-wrap items-center justify-between gap-2">
                        {isAlurDirty ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-warning-100 border border-warning-500/30 text-xs font-medium text-content-warning">
                                <span className="w-1.5 h-1.5 rounded-full bg-warning-500" />
                                <span>Perubahan belum disimpan</span>
                            </span>
                        ) : (
                            <span className="text-xs text-content-tertiary">
                                Pengaturan alur pendaftaran tersimpan.
                            </span>
                        )}
                        <div className="flex flex-wrap items-center gap-2 ml-auto">
                            {isAlurDirty && (
                                <CmsButton
                                    type="button"
                                    hierarchy="tertiary"
                                    size="sm"
                                    onClick={handleResetAlur}
                                    disabled={alurForm.processing}
                                >
                                    Batalkan Perubahan
                                </CmsButton>
                            )}
                            <CmsButton
                                type="submit"
                                hierarchy="primary"
                                size="md"
                                loading={alurForm.processing}
                            >
                                {alurForm.processing ? 'Menyimpan...' : 'Simpan Alur Pendaftaran'}
                            </CmsButton>
                        </div>
                    </div>
                </form>

                {/* SEKSI 4: BANNER BAWAH (SIMPAN MANDIRI) */}
                <form
                    onSubmit={handleSaveBanner}
                    noValidate
                    className="bg-surface-primary rounded-xl border border-stroke-card shadow-admin-card overflow-hidden"
                >
                    <button
                        type="button"
                        onClick={() => setOpenBanner(!openBanner)}
                        className="w-full p-5 flex items-center justify-between gap-4 text-left hover:bg-surface-secondary/40 transition"
                    >
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h2 className="text-base font-bold text-content-primary">
                                    Banner Ajakan &amp; Kartu Gelombang (CTA)
                                </h2>
                                {!openBanner && isBannerDirty && (
                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-warning-100 border border-warning-500/30 text-xs font-medium text-content-warning">
                                        <span className="w-1.5 h-1.5 rounded-full bg-warning-500" />
                                        <span>Belum disimpan</span>
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-content-secondary mt-0.5">
                                Judul dan teks ajakan di sebelah kiri kartu gelombang pendaftaran pada halaman SPMB.
                            </p>
                        </div>
                        <span className="text-content-tertiary shrink-0">
                            {openBanner ? <IconChevronUp size={18} /> : <IconChevronDown size={18} />}
                        </span>
                    </button>

                    {openBanner && (
                        <div className="p-5 border-t border-stroke-card">
                            <div className="space-y-4">
                                {/* Form Judul & Subjudul Banner (Penuh tanpa upload foto) */}
                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label className="block text-sm font-medium text-content-primary">
                                            Judul Ajakan <span className="text-content-negative">*</span>
                                        </label>
                                        <span className="text-xs text-content-tertiary">
                                            {bannerForm.data.judul_banner_bawah_spmb.length}/255
                                        </span>
                                    </div>
                                    <input
                                        type="text"
                                        maxLength={255}
                                        value={bannerForm.data.judul_banner_bawah_spmb}
                                        onChange={(e) =>
                                            bannerForm.setData('judul_banner_bawah_spmb', e.target.value)
                                        }
                                        placeholder="Contoh: Masa Depan Cerah Dimulai dari Sini!"
                                        className={inputClass(
                                            Boolean(bannerForm.errors.judul_banner_bawah_spmb)
                                        )}
                                    />
                                    {bannerForm.errors.judul_banner_bawah_spmb && (
                                        <p className="mt-1 text-xs font-medium text-content-negative">
                                            {bannerForm.errors.judul_banner_bawah_spmb}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label className="block text-sm font-medium text-content-primary">
                                            Subjudul / Deskripsi Ajakan{' '}
                                            <span className="text-content-negative">*</span>
                                        </label>
                                        <span className="text-xs text-content-tertiary">
                                            {bannerForm.data.subjudul_banner_bawah_spmb.length} karakter
                                        </span>
                                    </div>
                                    <textarea
                                        rows={3}
                                        value={bannerForm.data.subjudul_banner_bawah_spmb}
                                        onChange={(e) =>
                                            bannerForm.setData('subjudul_banner_bawah_spmb', e.target.value)
                                        }
                                        placeholder="Contoh: Bergabunglah dengan SMK PGRI Gumelar, kembangkan keterampilanmu, dan persiapkan diri untuk meraih masa depan yang kamu impikan."
                                        className={textareaClass(
                                            Boolean(bannerForm.errors.subjudul_banner_bawah_spmb)
                                        )}
                                    />
                                    <p className="mt-1 text-xs text-content-tertiary">
                                        Ideal 100–200 karakter untuk teks ajakan kartu gelombang.
                                    </p>
                                    {bannerForm.errors.subjudul_banner_bawah_spmb && (
                                        <p className="mt-1 text-xs font-medium text-content-negative">
                                            {bannerForm.errors.subjudul_banner_bawah_spmb}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Footer Seksi 4: Simpan Mandiri */}
                    <div className="px-5 py-3.5 border-t border-stroke-card bg-surface-primary flex flex-wrap items-center justify-between gap-2">
                        {isBannerDirty ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-warning-100 border border-warning-500/30 text-xs font-medium text-content-warning">
                                <span className="w-1.5 h-1.5 rounded-full bg-warning-500" />
                                <span>Perubahan belum disimpan</span>
                            </span>
                        ) : (
                            <span className="text-xs text-content-tertiary">
                                Pengaturan banner ajakan tersimpan.
                            </span>
                        )}
                        <div className="flex flex-wrap items-center gap-2 ml-auto">
                            {isBannerDirty && (
                                <CmsButton
                                    type="button"
                                    hierarchy="tertiary"
                                    size="sm"
                                    onClick={handleResetBanner}
                                    disabled={bannerForm.processing}
                                >
                                    Batalkan Perubahan
                                </CmsButton>
                            )}
                            <CmsButton
                                type="submit"
                                hierarchy="primary"
                                size="md"
                                loading={bannerForm.processing}
                            >
                                {bannerForm.processing ? 'Menyimpan...' : 'Simpan Banner Ajakan'}
                            </CmsButton>
                        </div>
                    </div>
                </form>
            </div>
            ) : (
                <PublicPagePreviewFrame
                    title="Pratinjau 1:1 Halaman Publik SPMB"
                    subtitle="Menampilkan tampilan identik dengan halaman publik /spmb (termasuk Navbar & Footer)."
                    previewDevice={previewDevice}
                    onChangeDevice={setPreviewDevice}
                    onBackToEdit={() => setPageMode('edit')}
                    previewPath="/spmb"
                    transparentNavbar={true}
                    hasUnsavedChanges={hasUnsavedChanges}
                >
                    <SpmbContent
                        halaman={previewHalaman}
                        gelombang_aktif={gelombang_aktif}
                        semua_gelombang={semua_gelombang}
                        preview
                        isMobilePreview={previewDevice === 'mobile'}
                        previewBrosurUrl={heroPreviewPdf}
                        previewBrosurName={
                            heroForm.data.file_brosur_pdf?.name ||
                            (halaman?.file_brosur_pdf ? halaman.file_brosur_pdf.split('/').pop() : undefined)
                        }
                    />
                </PublicPagePreviewFrame>
            )}

            {/* SLIDE-OVER DRAWER: KOMPONEN BIAYA */}
            {biayaDrawerOpen &&
                createPortal(
                    <div className="fixed inset-0 z-[60] flex justify-end">
                        <div
                            className="fixed inset-0 bg-brand-900/35 backdrop-blur-[1px]"
                            onClick={() => setBiayaDrawerOpen(false)}
                        />
                        <div className="relative z-[70] w-full max-w-md bg-surface-primary h-full shadow-2xl border-l border-stroke-card flex flex-col">
                            <div className="px-5 py-4 border-b border-stroke-card bg-surface-primary flex items-center justify-between">
                                <div>
                                    <h2 className="text-base sm:text-lg font-bold text-content-primary">
                                        {editingBiayaIndex !== null
                                            ? 'Ubah Komponen Biaya'
                                            : 'Tambah Komponen Biaya'}
                                    </h2>
                                    <p className="text-xs text-content-secondary mt-0.5">
                                        Isi rincian item pembiayaan atau program subsidi.
                                    </p>
                                </div>
                                <CmsButton
                                    hierarchy="tertiary"
                                    size="icon-sm"
                                    onClick={() => setBiayaDrawerOpen(false)}
                                >
                                    <IconX size={18} />
                                </CmsButton>
                            </div>

                            <form
                                id="biaya-item-form"
                                onSubmit={saveBiayaDraft}
                                className="flex-1 overflow-y-auto p-5 space-y-4"
                            >
                                <div>
                                    <label className="block text-sm font-medium text-content-primary mb-1.5">
                                        Nama Komponen <span className="text-content-negative">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={biayaDraft.komponen_biaya}
                                        onChange={(e) =>
                                            setBiayaDraft({
                                                ...biayaDraft,
                                                komponen_biaya: e.target.value,
                                            })
                                        }
                                        placeholder="Masukkan nama komponen biaya..."
                                        className={inputClass(Boolean(biayaDraftError))}
                                    />
                                    {biayaDraftError && (
                                        <p className="mt-1 text-xs font-medium text-content-negative">
                                            {biayaDraftError}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-content-primary mb-1.5">
                                        Nominal / Status
                                    </label>
                                    <input
                                        type="text"
                                        value={biayaDraft.nominal_biaya}
                                        onChange={(e) =>
                                            setBiayaDraft({
                                                ...biayaDraft,
                                                nominal_biaya: e.target.value,
                                            })
                                        }
                                        placeholder="Masukkan nominal atau keterangan bebas biaya..."
                                        className={inputClass(false)}
                                    />
                                    <p className="mt-1 text-xs text-content-tertiary">
                                        Kosongkan atau isi tanda strip (-) jika nominal disamarkan.
                                    </p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-content-primary mb-1.5">
                                        Keterangan Tambahan
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={biayaDraft.keterangan}
                                        onChange={(e) =>
                                            setBiayaDraft({
                                                ...biayaDraft,
                                                keterangan: e.target.value,
                                            })
                                        }
                                        placeholder="Masukkan keterangan singkat..."
                                        className={textareaClass(false)}
                                    />
                                </div>
                            </form>

                            <div className="px-5 py-4 border-t border-stroke-card bg-surface-primary flex items-center justify-end gap-2.5">
                                <CmsButton
                                    hierarchy="secondary"
                                    size="md"
                                    onClick={() => setBiayaDrawerOpen(false)}
                                >
                                    Batal
                                </CmsButton>
                                <CmsButton
                                    type="submit"
                                    form="biaya-item-form"
                                    hierarchy="primary"
                                    size="md"
                                >
                                    Terapkan ke Daftar
                                </CmsButton>
                            </div>
                        </div>
                    </div>,
                    document.body
                )}

            {/* SLIDE-OVER DRAWER: LANGKAH ALUR */}
            {alurDrawerOpen &&
                createPortal(
                    <div className="fixed inset-0 z-[60] flex justify-end">
                        <div
                            className="fixed inset-0 bg-brand-900/35 backdrop-blur-[1px]"
                            onClick={() => setAlurDrawerOpen(false)}
                        />
                        <div className="relative z-[70] w-full max-w-md bg-surface-primary h-full shadow-2xl border-l border-stroke-card flex flex-col">
                            <div className="px-5 py-4 border-b border-stroke-card bg-surface-primary flex items-center justify-between">
                                <div>
                                    <h2 className="text-base sm:text-lg font-bold text-content-primary">
                                        {editingAlurIndex !== null
                                            ? 'Ubah Langkah Pendaftaran'
                                            : 'Tambah Langkah Pendaftaran'}
                                    </h2>
                                    <p className="text-xs text-content-secondary mt-0.5">
                                        Susun tahapan alur yang mudah dipahami calon siswa.
                                    </p>
                                </div>
                                <CmsButton
                                    hierarchy="tertiary"
                                    size="icon-sm"
                                    onClick={() => setAlurDrawerOpen(false)}
                                >
                                    <IconX size={18} />
                                </CmsButton>
                            </div>

                            <form
                                id="alur-item-form"
                                onSubmit={saveAlurDraft}
                                className="flex-1 overflow-y-auto p-5 space-y-4"
                            >
                                <div>
                                    <label className="block text-sm font-medium text-content-primary mb-1.5">
                                        Nomor Langkah
                                    </label>
                                    <input
                                        type="text"
                                        value={alurDraft.langkah}
                                        onChange={(e) =>
                                            setAlurDraft({ ...alurDraft, langkah: e.target.value })
                                        }
                                        placeholder="Masukkan nomor urut..."
                                        className={inputClass(false)}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-content-primary mb-1.5">
                                        Judul Langkah <span className="text-content-negative">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={alurDraft.judul}
                                        onChange={(e) =>
                                            setAlurDraft({ ...alurDraft, judul: e.target.value })
                                        }
                                        placeholder="Masukkan judul tahapan..."
                                        className={inputClass(Boolean(alurDraftError))}
                                    />
                                    {alurDraftError && (
                                        <p className="mt-1 text-xs font-medium text-content-negative">
                                            {alurDraftError}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-content-primary mb-1.5">
                                        Deskripsi Langkah
                                    </label>
                                    <textarea
                                        rows={4}
                                        value={alurDraft.deskripsi}
                                        onChange={(e) =>
                                            setAlurDraft({
                                                ...alurDraft,
                                                deskripsi: e.target.value,
                                            })
                                        }
                                        placeholder="Masukkan penjelasan singkat langkah pendaftaran..."
                                        className={textareaClass(false)}
                                    />
                                </div>
                            </form>

                            <div className="px-5 py-4 border-t border-stroke-card bg-surface-primary flex items-center justify-end gap-2.5">
                                <CmsButton
                                    hierarchy="secondary"
                                    size="md"
                                    onClick={() => setAlurDrawerOpen(false)}
                                >
                                    Batal
                                </CmsButton>
                                <CmsButton
                                    type="submit"
                                    form="alur-item-form"
                                    hierarchy="primary"
                                    size="md"
                                >
                                    Terapkan ke Daftar
                                </CmsButton>
                            </div>
                        </div>
                    </div>,
                    document.body
                )}

            {/* MODAL KONFIRMASI HAPUS ITEM */}
            {deleteConfirm &&
                createPortal(
                    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
                        <div
                            className="fixed inset-0 bg-brand-900/40 backdrop-blur-[1px]"
                            onClick={() => setDeleteConfirm(null)}
                        />
                        <div className="relative z-10 w-full max-w-md bg-surface-primary rounded-xl border border-stroke-card shadow-2xl overflow-hidden">
                            <div className="p-5 sm:p-6">
                                <div className="w-10 h-10 rounded-full bg-negative-100 text-content-negative flex items-center justify-center mb-4">
                                    <IconAlertCircle size={20} />
                                </div>
                                <h3 className="text-base font-bold text-content-primary">
                                    Hapus Item dari Daftar?
                                </h3>
                                <p className="text-sm text-content-secondary mt-1.5">
                                    Anda yakin ingin menghapus{' '}
                                    <strong className="text-content-primary">
                                        {deleteConfirm.label}
                                    </strong>
                                    ? Jangan lupa tekan Simpan Pengaturan setelahnya.
                                </p>
                            </div>
                            <div className="px-5 py-4 border-t border-stroke-card bg-surface-primary flex items-center justify-end gap-2.5">
                                <CmsButton
                                    hierarchy="secondary"
                                    size="md"
                                    onClick={() => setDeleteConfirm(null)}
                                >
                                    Batal
                                </CmsButton>
                                <CmsButton
                                    hierarchy="primary"
                                    tone="danger"
                                    size="md"
                                    onClick={confirmDelete}
                                >
                                    Hapus Item
                                </CmsButton>
                            </div>
                        </div>
                    </div>,
                    document.body
                )}
        </AdminLayout>
    );
}
