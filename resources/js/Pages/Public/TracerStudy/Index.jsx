import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import ScrollReveal, {
    MagneticWrap,
    SplitTextReveal,
    SpotlightCard,
} from '@/Components/Public/ScrollReveal';
import { renderHeroTitle } from '@/Utils/textHighlight';
import {
    IconArrowLeft,
    IconArrowRight,
    IconBriefcase,
    IconBuildingStore,
    IconCalendar,
    IconCheck,
    IconChevronDown,
    IconChevronLeft,
    IconChevronRight,
    IconHome,
    IconKey,
    IconPhoto,
    IconSchool,
    IconSearch,
    IconShieldCheck,
    IconUpload,
    IconX,
} from '@tabler/icons-react';

const STATUS_OPTIONS = [
    {
        value: 'Bekerja',
        label: 'Bekerja',
        desc: 'Bekerja di perusahaan, bengkel, atau instansi',
        icon: IconBriefcase,
    },
    {
        value: 'Kuliah',
        label: 'Melanjutkan Kuliah',
        desc: 'Sedang menempuh pendidikan tinggi / universitas',
        icon: IconSchool,
    },
    {
        value: 'Wirausaha',
        label: 'Wirausaha',
        desc: 'Memiliki usaha mandiri / bengkel sendiri',
        icon: IconBuildingStore,
    },
    {
        value: 'Mencari Kerja',
        label: 'Mencari Kerja',
        desc: 'Sedang aktif melamar atau menunggu peluang kerja',
        icon: IconSearch,
    },
];

const FORM_STEPS = [
    { number: 1, label: 'Data Alumni' },
    { number: 2, label: 'Status Setelah Lulus' },
    { number: 3, label: 'Informasi Lanjutan' },
];

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FOTO_BYTES = 2 * 1024 * 1024;

function inputClass(hasError) {
    return `w-full h-11 px-4 rounded-xl border bg-white text-[#1f1f1f] text-sm font-body placeholder:text-slate-400 focus:outline-none transition-all ${
        hasError
            ? 'border-red-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/15'
            : 'border-slate-200 focus:border-[#4F6DF5] focus:ring-4 focus:ring-[#4F6DF5]/15'
    }`;
}

function AestheticYearPicker({ value, onChange, hasError = false }) {
    const [open, setOpen] = useState(false);
    const [page, setPage] = useState(0);
    const wrapperRef = useRef(null);

    const maxYear = new Date().getFullYear();
    const minYear = 1990;
    const pageSize = 16;

    const allYears = useMemo(() => {
        const list = [];
        for (let y = maxYear; y >= minYear; y -= 1) {
            list.push(String(y));
        }
        return list;
    }, [maxYear]);

    const totalPages = Math.ceil(allYears.length / pageSize);
    const visibleYears = allYears.slice(page * pageSize, (page + 1) * pageSize);

    useEffect(() => {
        if (!open) return undefined;
        const handleOutside = (e) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        const handleEsc = (e) => {
            if (e.key === 'Escape') setOpen(false);
        };
        document.addEventListener('mousedown', handleOutside);
        window.addEventListener('keydown', handleEsc);
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            window.removeEventListener('keydown', handleEsc);
        };
    }, [open]);

    useEffect(() => {
        if (!value) return;
        const idx = allYears.indexOf(String(value));
        if (idx >= 0) {
            setPage(Math.floor(idx / pageSize));
        }
    }, [value, allYears]);

    const rangeLabel =
        visibleYears.length > 0
            ? `${visibleYears[visibleYears.length - 1]} – ${visibleYears[0]}`
            : '';

    return (
        <div ref={wrapperRef} className="relative">
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-expanded={open}
                className={`w-full h-11 px-4 rounded-xl border bg-white text-sm font-body flex items-center justify-between gap-2 transition-all cursor-pointer focus:outline-none ${
                    hasError
                        ? 'border-red-500 ring-4 ring-red-500/10'
                        : open
                          ? 'border-[#4F6DF5] ring-4 ring-[#4F6DF5]/15'
                          : 'border-slate-200 hover:border-slate-300'
                }`}
            >
                <span className="flex items-center gap-2.5 min-w-0">
                    <IconCalendar
                        size={17}
                        stroke={1.8}
                        className={open || value ? 'text-[#4F6DF5] shrink-0' : 'text-slate-400 shrink-0'}
                    />
                    <span className={value ? 'text-[#1f1f1f] font-medium' : 'text-slate-400'}>
                        {value || 'Pilih tahun kelulusan'}
                    </span>
                </span>
                <IconChevronDown
                    size={16}
                    className={`text-slate-400 shrink-0 transition-transform duration-200 ${
                        open ? 'rotate-180 text-[#4F6DF5]' : ''
                    }`}
                />
            </button>

            {open && (
                <div className="absolute left-0 right-0 mt-2 z-40 rounded-2xl border border-slate-200/90 bg-white shadow-[0_18px_40px_-12px_rgba(15,23,42,0.18)] p-3.5">
                    <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-100">
                        <button
                            type="button"
                            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                            disabled={page >= totalPages - 1}
                            title="Tahun lebih lama"
                            className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:border-[#4F6DF5] hover:text-[#4F6DF5] disabled:opacity-35 disabled:pointer-events-none text-slate-600 flex items-center justify-center transition cursor-pointer"
                        >
                            <IconChevronLeft size={14} />
                        </button>
                        <div className="text-center">
                            <span className="font-heading text-xs font-bold text-[#252525] block">
                                {rangeLabel}
                            </span>
                            <span className="font-body text-[10px] text-slate-400 block">
                                Pilih tahun lulus
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setPage((p) => Math.max(0, p - 1))}
                            disabled={page <= 0}
                            title="Tahun lebih baru"
                            className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:border-[#4F6DF5] hover:text-[#4F6DF5] disabled:opacity-35 disabled:pointer-events-none text-slate-600 flex items-center justify-center transition cursor-pointer"
                        >
                            <IconChevronRight size={14} />
                        </button>
                    </div>

                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                            gap: '0.45rem',
                        }}
                    >
                        {visibleYears.map((yr) => {
                            const selected = String(value) === yr;
                            return (
                                <button
                                    key={yr}
                                    type="button"
                                    onClick={() => {
                                        onChange(yr);
                                        setOpen(false);
                                    }}
                                    className={`h-9 rounded-xl font-heading text-xs font-semibold transition-all cursor-pointer ${
                                        selected
                                            ? 'bg-[#4F6DF5] text-white shadow-md shadow-[#4F6DF5]/25'
                                            : 'bg-[#F8FAFC] text-[#252525] border border-slate-200/70 hover:border-[#4F6DF5]/60 hover:bg-[#EEF2FF] hover:text-[#4F6DF5]'
                                    }`}
                                >
                                    {yr}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

function AestheticSelect({ value, options, onChange, hasError = false, icon: LeadingIcon = IconSchool }) {
    const [open, setOpen] = useState(false);
    const wrapperRef = useRef(null);

    useEffect(() => {
        if (!open) return undefined;
        const handleOutside = (e) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        const handleEsc = (e) => {
            if (e.key === 'Escape') setOpen(false);
        };
        document.addEventListener('mousedown', handleOutside);
        window.addEventListener('keydown', handleEsc);
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            window.removeEventListener('keydown', handleEsc);
        };
    }, [open]);

    return (
        <div ref={wrapperRef} className="relative">
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-expanded={open}
                className={`w-full h-11 px-4 rounded-xl border bg-white text-sm font-body flex items-center justify-between gap-2 transition-all cursor-pointer focus:outline-none ${
                    hasError
                        ? 'border-red-500 ring-4 ring-red-500/10'
                        : open
                          ? 'border-[#4F6DF5] ring-4 ring-[#4F6DF5]/15'
                          : 'border-slate-200 hover:border-slate-300'
                }`}
            >
                <span className="flex items-center gap-2.5 min-w-0">
                    <LeadingIcon
                        size={17}
                        stroke={1.8}
                        className={open || value ? 'text-[#4F6DF5] shrink-0' : 'text-slate-400 shrink-0'}
                    />
                    <span className="text-[#1f1f1f] font-medium truncate">
                        {value || 'Pilih opsi'}
                    </span>
                </span>
                <IconChevronDown
                    size={16}
                    className={`text-slate-400 shrink-0 transition-transform duration-200 ${
                        open ? 'rotate-180 text-[#4F6DF5]' : ''
                    }`}
                />
            </button>

            {open && (
                <div className="absolute left-0 right-0 mt-2 z-40 rounded-2xl border border-slate-200/90 bg-white shadow-[0_18px_40px_-12px_rgba(15,23,42,0.18)] p-1.5 max-h-56 overflow-y-auto">
                    {options.map((opt, idx) => {
                        const selected = opt === value;
                        return (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                    onChange(opt);
                                    setOpen(false);
                                }}
                                className={`w-full px-3 py-2.5 rounded-xl text-left text-xs sm:text-sm font-body flex items-center justify-between gap-2 transition cursor-pointer ${
                                    selected
                                        ? 'bg-[#EEF2FF] text-[#4F6DF5] font-semibold'
                                        : 'text-[#252525] hover:bg-slate-50'
                                }`}
                            >
                                <span className="truncate">{opt}</span>
                                {selected && <IconCheck size={15} className="text-[#4F6DF5] shrink-0" />}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

function DecorativeQuoteIcon({ className = '' }) {
    return (
        <span
            aria-hidden="true"
            className={`font-number font-bold text-[68px] sm:text-[78px] leading-[0.68] select-none inline-flex items-center justify-center translate-y-3 ${className}`}
        >
            “
        </span>
    );
}

function AlumniQuoteAvatar({ src, name }) {
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        setFailed(false);
    }, [src]);

    const initials = String(name || 'A')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p.charAt(0).toUpperCase())
        .join('');

    if (src && !failed) {
        return (
            <img
                src={src}
                alt={name}
                onError={() => setFailed(true)}
                className="w-12 h-12 rounded-full object-cover shrink-0 border border-slate-200/80 shadow-xs"
            />
        );
    }

    return (
        <div className="w-12 h-12 rounded-full font-heading text-xs font-bold flex items-center justify-center shrink-0 bg-[#EEF2FF] text-[#4F6DF5] border border-[#4F6DF5]/20">
            {initials || 'A'}
        </div>
    );
}

export default function TracerStudyIndex({
    header = null,
    testimoni_header = null,
    program_keahlians = [],
    passkey_verified = false,
    verified_passkey = null,
    submitted_success = false,
    testimonis = [],
}) {
    const availablePrograms =
        Array.isArray(program_keahlians) && program_keahlians.length > 0
            ? program_keahlians
            : ['Teknik Sepeda Motor (TSM)'];

    const [showSuccess, setShowSuccess] = useState(Boolean(submitted_success));
    const [unlockedCode, setUnlockedCode] = useState(
        passkey_verified && verified_passkey ? verified_passkey : ''
    );
    const [step, setStep] = useState(1);
    const [clientErrors, setClientErrors] = useState({});
    const [fotoPreviewUrl, setFotoPreviewUrl] = useState('');
    const [fotoClientError, setFotoClientError] = useState('');
    const [activeQuoteIndex, setActiveQuoteIndex] = useState(0);
    const fotoInputRef = useRef(null);
    const isQuotePausedRef = useRef(false);
    const quoteOffsetRef = useRef(0);
    const quoteNudgeRef = useRef(0);
    const quoteCardRefs = useRef([]);
    const lastRoundedQuoteRef = useRef(0);

    const passkeyForm = useForm({
        kode_validasi: '',
    });

    const tracerForm = useForm({
        kode_validasi: passkey_verified && verified_passkey ? verified_passkey : '',
        nama_lengkap_alumni: '',
        tahun_kelulusan: '',
        program_keahlian: availablePrograms[0] || 'Teknik Sepeda Motor (TSM)',
        nomor_whatsapp_alumni: '',
        email_alumni: '',
        status_alumni: [],
        nama_tempat_kerja: '',
        posisi_pekerjaan: '',
        nama_kampus: '',
        program_studi: '',
        nama_usaha_bidang: '',
        isi_testimoni_alumni: '',
        foto_profil_alumni: null,
    });

    useEffect(() => {
        if (passkey_verified && verified_passkey) {
            setUnlockedCode(verified_passkey);
            setStep(1);
            tracerForm.setData('kode_validasi', verified_passkey);
        }
    }, [passkey_verified, verified_passkey]);

    useEffect(() => {
        if (submitted_success) {
            setShowSuccess(true);
            setUnlockedCode('');
            setStep(1);
        }
    }, [submitted_success]);

    useEffect(() => {
        if (!tracerForm.data.foto_profil_alumni) {
            setFotoPreviewUrl('');
            return undefined;
        }
        const objectUrl = URL.createObjectURL(tracerForm.data.foto_profil_alumni);
        setFotoPreviewUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [tracerForm.data.foto_profil_alumni]);

    const approvedQuotes = Array.isArray(testimonis) ? testimonis : [];

    const marqueeSlides = useMemo(() => {
        const total = approvedQuotes.length;
        if (total === 0) return [];
        if (total === 1) {
            return [{ key: `${approvedQuotes[0].id}-single`, item: approvedQuotes[0], origIdx: 0 }];
        }
        const repeatCount = total < 6 ? Math.ceil(6 / total) : 1;
        const list = [];
        for (let copy = 0; copy < repeatCount; copy += 1) {
            for (let i = 0; i < total; i += 1) {
                list.push({
                    key: `${approvedQuotes[i].id}-copy-${copy}`,
                    item: approvedQuotes[i],
                    origIdx: i,
                });
            }
        }
        return list;
    }, [approvedQuotes]);

    useEffect(() => {
        if (approvedQuotes.length > 0 && activeQuoteIndex >= approvedQuotes.length) {
            setActiveQuoteIndex(0);
        }
    }, [approvedQuotes.length, activeQuoteIndex]);

    useEffect(() => {
        const ringLen = marqueeSlides.length;
        const baseLen = approvedQuotes.length;
        if (ringLen <= 1 || baseLen <= 1) {
            quoteOffsetRef.current = 0;
            quoteNudgeRef.current = 0;
            return undefined;
        }

        const STEP_X = 490;
        const CARDS_PER_SEC = 0.16;
        let rafId = 0;
        let lastTime = performance.now();

        const applyFrame = (offset) => {
            const half = ringLen / 2;
            for (let i = 0; i < ringLen; i += 1) {
                const el = quoteCardRefs.current[i];
                if (!el) continue;

                let rel = (((i - offset) % ringLen) + ringLen) % ringLen;
                if (rel >= half) rel -= ringLen;

                const absRel = Math.abs(rel);
                const clampRel = Math.min(1, absRel);
                const archEase = 0.5 - 0.5 * Math.cos(Math.PI * clampRel);
                const x = rel * STEP_X;
                const y = -26 + 56 * archEase + Math.max(0, absRel - 1) * 20;
                const scale = 1 - 0.09 * archEase - Math.max(0, absRel - 1) * 0.04;

                let opacity = 0;
                if (absRel <= 1.25) {
                    opacity = 1 - 0.24 * archEase;
                } else if (absRel <= 2.15) {
                    opacity = Math.max(0, 0.76 * (1 - (absRel - 1.25) / 0.9));
                }

                const zIndex = Math.max(1, Math.round(30 - absRel * 10));
                const isPeak = absRel < 0.35;

                el.style.transform = `translateX(${x.toFixed(2)}px) translateY(${y.toFixed(2)}px) scale(${scale.toFixed(4)})`;
                el.style.opacity = opacity.toFixed(3);
                el.style.zIndex = String(zIndex);
                el.style.pointerEvents = opacity < 0.08 ? 'none' : 'auto';
                el.style.border = isPeak
                    ? '1.5px solid rgba(79, 109, 245, 0.16)'
                    : '1px solid rgba(226, 232, 240, 0.78)';
                el.style.boxShadow = isPeak
                    ? '0 22px 54px -14px rgba(79, 109, 245, 0.16), 0 6px 20px -6px rgba(15, 23, 42, 0.05)'
                    : '0 10px 28px -14px rgba(15, 23, 42, 0.07)';
            }
        };

        const tick = (now) => {
            const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
            lastTime = now;

            if (Math.abs(quoteNudgeRef.current) > 0.001) {
                const delta = quoteNudgeRef.current * Math.min(1, dt * 8.5);
                quoteOffsetRef.current += delta;
                quoteNudgeRef.current -= delta;
            } else {
                quoteNudgeRef.current = 0;
                if (!isQuotePausedRef.current) {
                    quoteOffsetRef.current += CARDS_PER_SEC * dt;
                }
            }

            quoteOffsetRef.current = ((quoteOffsetRef.current % ringLen) + ringLen) % ringLen;
            applyFrame(quoteOffsetRef.current);

            const rounded = ((Math.round(quoteOffsetRef.current) % baseLen) + baseLen) % baseLen;
            if (rounded !== lastRoundedQuoteRef.current) {
                lastRoundedQuoteRef.current = rounded;
                setActiveQuoteIndex(rounded);
            }

            rafId = window.requestAnimationFrame(tick);
        };

        applyFrame(quoteOffsetRef.current);
        rafId = window.requestAnimationFrame(tick);

        return () => {
            if (rafId) window.cancelAnimationFrame(rafId);
        };
    }, [marqueeSlides, approvedQuotes.length]);

    const handleNudgeQuote = (direction) => {
        if (approvedQuotes.length <= 1) return;
        quoteNudgeRef.current += direction;
        setActiveQuoteIndex(
            (prev) => (prev + direction + approvedQuotes.length) % approvedQuotes.length
        );
    };

    const handleCenterSlideIndex = (slideIdx) => {
        const ringLen = marqueeSlides.length;
        if (ringLen <= 1) return;
        let rel = (((slideIdx - quoteOffsetRef.current) % ringLen) + ringLen) % ringLen;
        if (rel >= ringLen / 2) rel -= ringLen;
        quoteNudgeRef.current = rel;
    };

    const selectedStatuses = tracerForm.data.status_alumni;
    const isWorking = selectedStatuses.includes('Bekerja');
    const isStudying = selectedStatuses.includes('Kuliah');
    const isEntrepreneur = selectedStatuses.includes('Wirausaha');

    const handleVerifyPasskey = (e) => {
        e.preventDefault();
        passkeyForm.post('/tracer-study/verify-passkey', {
            preserveScroll: true,
        });
    };

    const handleToggleStatus = (statusVal) => {
        const exists = selectedStatuses.includes(statusVal);
        const nextStatuses = exists
            ? selectedStatuses.filter((item) => item !== statusVal)
            : [...selectedStatuses, statusVal];
        tracerForm.setData('status_alumni', nextStatuses);
        if (clientErrors.status_alumni) {
            setClientErrors((prev) => ({ ...prev, status_alumni: undefined }));
        }
    };

    const handleFotoChange = (e) => {
        const picked = e.target.files?.[0];
        if (!picked) return;

        if (!ALLOWED_IMAGE_TYPES.includes(picked.type)) {
            setFotoClientError('Format foto harus JPG, PNG, atau WebP.');
            e.target.value = '';
            return;
        }
        if (picked.size > MAX_FOTO_BYTES) {
            setFotoClientError('Ukuran foto maksimal 2 MB.');
            e.target.value = '';
            return;
        }
        setFotoClientError('');
        tracerForm.setData('foto_profil_alumni', picked);
    };

    const clearFoto = () => {
        setFotoClientError('');
        tracerForm.setData('foto_profil_alumni', null);
        if (fotoInputRef.current) {
            fotoInputRef.current.value = '';
        }
    };

    const validateStep1 = () => {
        const errs = {};
        if (!tracerForm.data.nama_lengkap_alumni.trim()) {
            errs.nama_lengkap_alumni = 'Nama lengkap alumni wajib diisi.';
        }
        if (!/^\d{4}$/.test(String(tracerForm.data.tahun_kelulusan || '').trim())) {
            errs.tahun_kelulusan = 'Pilih tahun kelulusan Anda.';
        }
        if (!tracerForm.data.nomor_whatsapp_alumni.trim()) {
            errs.nomor_whatsapp_alumni = 'Nomor WhatsApp aktif wajib diisi.';
        } else if (tracerForm.data.nomor_whatsapp_alumni.trim().length < 9) {
            errs.nomor_whatsapp_alumni = 'Nomor WhatsApp minimal 9 digit.';
        }

        setClientErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const validateStep2 = () => {
        const errs = {};
        if (selectedStatuses.length === 0) {
            errs.status_alumni = 'Pilih minimal 1 status aktivitas Anda saat ini.';
        }
        if (isWorking) {
            if (!tracerForm.data.nama_tempat_kerja.trim()) {
                errs.nama_tempat_kerja = 'Nama perusahaan / tempat kerja wajib diisi.';
            }
            if (!tracerForm.data.posisi_pekerjaan.trim()) {
                errs.posisi_pekerjaan = 'Posisi / jabatan pekerjaan wajib diisi.';
            }
        }
        if (isStudying) {
            if (!tracerForm.data.nama_kampus.trim()) {
                errs.nama_kampus = 'Nama kampus / perguruan tinggi wajib diisi.';
            }
            if (!tracerForm.data.program_studi.trim()) {
                errs.program_studi = 'Program studi / jurusan kuliah wajib diisi.';
            }
        }
        if (isEntrepreneur && !tracerForm.data.nama_usaha_bidang.trim()) {
            errs.nama_usaha_bidang = 'Nama atau bidang usaha wajib diisi.';
        }

        setClientErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleNextStep = () => {
        if (step === 1 && validateStep1()) {
            setStep(2);
        } else if (step === 2 && validateStep2()) {
            setStep(3);
        }
    };

    const handlePrevStep = () => {
        setClientErrors({});
        setStep((prev) => Math.max(1, prev - 1));
    };

    const handleSubmitForm = (e) => {
        e.preventDefault();
        if (!validateStep1()) {
            setStep(1);
            return;
        }
        if (!validateStep2()) {
            setStep(2);
            return;
        }

        tracerForm.post('/tracer-study', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setShowSuccess(true);
                setUnlockedCode('');
                setStep(1);
                tracerForm.reset();
                setClientErrors({});
                clearFoto();
            },
            onError: (serverErrs) => {
                if (
                    serverErrs.nama_lengkap_alumni ||
                    serverErrs.tahun_kelulusan ||
                    serverErrs.nomor_whatsapp_alumni ||
                    serverErrs.email_alumni
                ) {
                    setStep(1);
                } else if (
                    serverErrs.status_alumni ||
                    serverErrs.nama_tempat_kerja ||
                    serverErrs.posisi_pekerjaan ||
                    serverErrs.nama_kampus ||
                    serverErrs.program_studi ||
                    serverErrs.nama_usaha_bidang
                ) {
                    setStep(2);
                }
            },
        });
    };

    const handleResetGate = () => {
        setShowSuccess(false);
        setUnlockedCode('');
        setStep(1);
        passkeyForm.reset();
        passkeyForm.clearErrors();
        tracerForm.reset();
        tracerForm.clearErrors();
        setClientErrors({});
        clearFoto();
    };

    const judulHalaman =
        header?.judul_header ||
        header?.judul_halaman ||
        'Mari Tetap Terhubung Melalui {Tracer Study}';
    const subjudulHalaman =
        header?.subjudul_header ||
        header?.sub_judul_halaman ||
        'Bagikan informasi tentang perjalananmu setelah lulus dari SMK PGRI Gumelar. Melalui Tracer Study, sekolah dapat mengetahui perkembangan alumni, mulai dari status pekerjaan hingga pendidikan lanjutan. Informasi ini akan membantu sekolah mengevaluasi pembelajaran dan meningkatkan kualitas pendidikan agar semakin relevan dengan kebutuhan dunia kerja.';

    const judulTestimoni =
        testimoni_header?.judul_header ||
        '{Pengalaman} Mereka, {Inspirasi} untuk Kita';
    const subjudulTestimoni =
        testimoni_header?.subjudul_header ||
        'Simak pengalaman alumni SMK PGRI Gumelar setelah lulus dan bagaimana pembelajaran di sekolah menjadi bekal untuk melangkah ke masa depan.';

    const renderAlumniHeadline = (item) => {
        const shortProg = item.program_keahlian?.includes('TSM')
            ? 'Alumni TSM'
            : item.program_keahlian || 'Alumni';
        const base = `${shortProg} ${item.tahun_kelulusan || ''}`.trim();

        if (item.nama_tempat_kerja) {
            const job = item.posisi_pekerjaan
                ? `${item.posisi_pekerjaan} ${item.nama_tempat_kerja}`
                : item.nama_tempat_kerja;
            return `${base} | ${job}`;
        }
        if (item.nama_kampus) {
            const study = item.program_studi
                ? `${item.program_studi} ${item.nama_kampus}`
                : item.nama_kampus;
            return `${base} | ${study}`;
        }
        if (item.nama_usaha_bidang) {
            return `${base} | ${item.nama_usaha_bidang}`;
        }
        return base;
    };

    return (
        <PublicLayout title="Tracer Study Alumni">
            <div className="bg-white min-h-screen">
                {/* 1. HERO & FORM SECTION (2 KOLOM SIMETRIS DI TENGAH) */}
                <section className="pt-12 pb-16 lg:pt-16 lg:pb-24">
                    <div style={{ maxWidth: '70rem' }} className="mx-auto px-4 sm:px-6 lg:px-8">
                        <div
                            className={`grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 ${
                                unlockedCode && !showSuccess ? 'items-start' : 'items-center'
                            }`}
                        >
                            {/* SISI KIRI: JUDUL & DESKRIPSI HALAMAN */}
                            <div className="lg:col-span-6 space-y-5 text-left">
                                <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#252525] leading-tight font-heading">
                                    <SplitTextReveal immediate baseDelay={60} stagger={45}>
                                        {renderHeroTitle(judulHalaman, ['Tracer Study'], 'text-[#4F6DF5]')}
                                    </SplitTextReveal>
                                </h1>

                                <ScrollReveal variant="blur-up" delay={150} immediate>
                                    <p className="font-body text-sm sm:text-base text-[rgba(37,37,37,0.7)] leading-relaxed max-w-xl">
                                        {subjudulHalaman}
                                    </p>
                                </ScrollReveal>
                            </div>

                            {/* SISI KANAN: KARTU KODE ALUMNI (RINGKAS) / STEPPER 3 LANGKAH */}
                            <div className="lg:col-span-6 flex justify-center lg:justify-end">
                                <ScrollReveal
                                    variant="scale-up"
                                    delay={160}
                                    immediate
                                    className="w-full flex justify-center lg:justify-end"
                                >
                                    <div
                                        style={{
                                            maxWidth: unlockedCode && !showSuccess ? '33rem' : '24rem',
                                        }}
                                        className="w-full"
                                    >
                                        <SpotlightCard
                                            className={`w-full ${
                                                unlockedCode && !showSuccess ? 'rounded-3xl' : 'rounded-2xl'
                                            }`}
                                            color="rgba(79, 109, 245, 0.06)"
                                        >
                                            <div
                                                className={`bg-white border border-slate-200/80 shadow-[0_14px_45px_-12px_rgba(15,23,42,0.12)] w-full ${
                                                    unlockedCode && !showSuccess
                                                        ? 'rounded-3xl p-6 sm:p-8'
                                                        : 'rounded-2xl p-5 sm:p-6'
                                                }`}
                                            >
                                    {showSuccess ? (
                                        /* KONFIRMASI BERHASIL MENGISI */
                                        <div className="py-4 text-center space-y-4">
                                            <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                                                <IconCheck size={24} stroke={2.8} />
                                            </div>
                                            <div className="space-y-1.5">
                                                <span className="font-badge text-[11px] uppercase tracking-wider text-emerald-600 font-semibold block">
                                                    Respon Tercatat
                                                </span>
                                                <h3 className="font-heading text-lg sm:text-xl font-bold text-[#252525]">
                                                    Terima Kasih atas Partisipasi Anda!
                                                </h3>
                                                <p className="font-body text-xs sm:text-sm text-[rgba(37,37,37,0.7)] leading-relaxed">
                                                    Data Tracer Study Anda telah tersimpan di sistem SMK PGRI Gumelar. Testimoni yang dikirim akan ditinjau admin sebelum ditampilkan di halaman publik.
                                                </p>
                                            </div>
                                            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                                                <button
                                                    type="button"
                                                    onClick={handleResetGate}
                                                    className="px-4 py-2 rounded-xl border border-slate-200 hover:border-[#4F6DF5] text-xs font-semibold text-[#1f1f1f] hover:text-[#4F6DF5] font-body transition cursor-pointer"
                                                >
                                                    Selesai &amp; Tutup
                                                </button>
                                                <MagneticWrap strength={0.18}>
                                                    <Link
                                                        href="/"
                                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4F6DF5] hover:bg-[#3B5BDB] text-white text-xs font-semibold font-body shadow-md shadow-[#4F6DF5]/25 transition"
                                                    >
                                                        <IconHome size={14} />
                                                        <span>Ke Beranda</span>
                                                    </Link>
                                                </MagneticWrap>
                                            </div>
                                        </div>
                                    ) : !unlockedCode ? (
                                        /* GERBANG MASUKKAN KODE ALUMNI (KARTU RINGKAS SEBELUM FORMULIR TERBUKA) */
                                        <div className="space-y-4">
                                            <div className="flex items-start gap-3.5">
                                                <div className="w-11 h-11 rounded-xl bg-[#EEF2FF] border border-[#4F6DF5]/20 text-[#4F6DF5] flex items-center justify-center shrink-0">
                                                    <IconKey size={20} stroke={1.8} />
                                                </div>
                                                <div className="space-y-0.5 min-w-0">
                                                    <span className="font-badge text-[10px] uppercase tracking-wider text-[#4F6DF5] font-semibold block">
                                                        Verifikasi Akses Alumni
                                                    </span>
                                                    <h2 className="font-heading text-lg font-bold text-[#252525] leading-snug">
                                                        Masukkan Kode Alumni
                                                    </h2>
                                                    <p className="font-body text-xs text-[rgba(37,37,37,0.68)] leading-relaxed">
                                                        Masukkan kode validasi dari sekolah untuk membuka formulir.
                                                    </p>
                                                </div>
                                            </div>

                                            <form onSubmit={handleVerifyPasskey} className="space-y-3">
                                                <div>
                                                    <label
                                                        htmlFor="kode_validasi_input"
                                                        className="block text-xs font-semibold text-[#1f1f1f] mb-1 font-body"
                                                    >
                                                        Kode Alumni <span className="text-red-500">*</span>
                                                    </label>
                                                    <input
                                                        id="kode_validasi_input"
                                                        type="text"
                                                        maxLength={50}
                                                        value={passkeyForm.data.kode_validasi}
                                                        onChange={(e) =>
                                                            passkeyForm.setData(
                                                                'kode_validasi',
                                                                e.target.value.toUpperCase()
                                                            )
                                                        }
                                                        placeholder="Contoh: ALUMNI-GUMELAR"
                                                        className={`w-full h-10 px-3.5 rounded-xl border bg-[#F8FAFC] focus:bg-white font-badge text-sm font-bold tracking-wider text-center text-[#1f1f1f] placeholder:font-body placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:outline-none transition-all ${
                                                            passkeyForm.errors.kode_validasi
                                                                ? 'border-red-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/15'
                                                                : 'border-slate-200 focus:border-[#4F6DF5] focus:ring-4 focus:ring-[#4F6DF5]/15'
                                                        }`}
                                                    />
                                                    {passkeyForm.errors.kode_validasi && (
                                                        <p className="mt-1.5 text-xs text-red-500 font-medium text-center font-body">
                                                            {passkeyForm.errors.kode_validasi}
                                                        </p>
                                                    )}
                                                </div>

                                                <MagneticWrap strength={0.14} className="w-full">
                                                    <button
                                                        type="submit"
                                                        disabled={passkeyForm.processing}
                                                        className="w-full h-10 inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-[#4F6DF5] hover:bg-[#3B5BDB] disabled:opacity-60 text-white font-body text-xs sm:text-sm font-semibold shadow-md shadow-[#4F6DF5]/25 transition-all cursor-pointer"
                                                    >
                                                        <span>
                                                            {passkeyForm.processing ? 'Memeriksa...' : 'Lanjut Isi Kuesioner'}
                                                        </span>
                                                        <span className="w-5 h-5 rounded-full bg-white text-[#4F6DF5] flex items-center justify-center shrink-0">
                                                            <IconArrowRight size={12} stroke={2.4} />
                                                        </span>
                                                    </button>
                                                </MagneticWrap>
                                            </form>

                                            <p className="font-body text-[11px] text-center text-slate-400">
                                                Belum punya kode? Hubungi BKK atau grup alumni SMK PGRI Gumelar.
                                            </p>
                                        </div>
                                    ) : (
                                        /* FORMULIR STEPPER 3 TAHAP SETELAH KODE TERVERIFIKASI */
                                        <div className="space-y-6">
                                            {/* Header Kecil Passkey Terverifikasi + Tombol Tutup */}
                                            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700 font-badge">
                                                    <IconShieldCheck size={13} />
                                                    <span>Kode: {unlockedCode}</span>
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={handleResetGate}
                                                    className="text-xs font-medium text-slate-500 hover:text-slate-800 font-body cursor-pointer"
                                                >
                                                    Tutup
                                                </button>
                                            </div>

                                            {/* 3-Step Indicator persis desain Figma */}
                                            <div className="flex flex-row items-start justify-between gap-2 text-center">
                                                {FORM_STEPS.map((item) => {
                                                    const isCurrent = step === item.number;
                                                    const isCompleted = step > item.number;

                                                    return (
                                                        <div key={item.number} className="flex-1 min-w-0 flex flex-col items-center gap-1.5">
                                                            <div
                                                                className={`w-8 h-8 rounded-full flex items-center justify-center font-heading text-xs font-bold transition-all ${
                                                                    isCurrent
                                                                        ? 'bg-[#4F6DF5] text-white shadow-md shadow-[#4F6DF5]/30'
                                                                        : isCompleted
                                                                          ? 'bg-[#EEF2FF] text-[#4F6DF5] border border-[#4F6DF5]/40'
                                                                          : 'bg-white border border-slate-200 text-slate-400'
                                                                }`}
                                                            >
                                                                {isCompleted ? (
                                                                    <IconCheck size={14} stroke={2.8} />
                                                                ) : (
                                                                    item.number
                                                                )}
                                                            </div>
                                                            <span
                                                                className={`font-body text-[11px] leading-tight ${
                                                                    isCurrent || isCompleted
                                                                        ? 'font-semibold text-[#252525]'
                                                                        : 'font-normal text-slate-400'
                                                                }`}
                                                            >
                                                                {item.label}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            <form onSubmit={handleSubmitForm} noValidate className="space-y-4">
                                                {/* STEP 1: DATA ALUMNI */}
                                                {step === 1 && (
                                                    <div className="space-y-4">
                                                        <div>
                                                            <label className="block text-xs sm:text-sm font-semibold text-[#252525] mb-1.5 font-body">
                                                                Nama Lengkap <span className="text-red-500">*</span>
                                                            </label>
                                                            <input
                                                                type="text"
                                                                maxLength={150}
                                                                value={tracerForm.data.nama_lengkap_alumni}
                                                                onChange={(e) =>
                                                                    tracerForm.setData(
                                                                        'nama_lengkap_alumni',
                                                                        e.target.value
                                                                    )
                                                                }
                                                                placeholder="Masukkan nama lengkap"
                                                                className={inputClass(
                                                                    Boolean(
                                                                        clientErrors.nama_lengkap_alumni ||
                                                                            tracerForm.errors.nama_lengkap_alumni
                                                                    )
                                                                )}
                                                            />
                                                            {(clientErrors.nama_lengkap_alumni ||
                                                                tracerForm.errors.nama_lengkap_alumni) && (
                                                                <p className="mt-1 text-xs text-red-500 font-medium font-body">
                                                                    {clientErrors.nama_lengkap_alumni ||
                                                                        tracerForm.errors.nama_lengkap_alumni}
                                                                </p>
                                                            )}
                                                        </div>

                                                        <div>
                                                            <label className="block text-xs sm:text-sm font-semibold text-[#252525] mb-1.5 font-body">
                                                                Tahun Kelulusan <span className="text-red-500">*</span>
                                                            </label>
                                                            <AestheticYearPicker
                                                                value={tracerForm.data.tahun_kelulusan}
                                                                onChange={(selectedYear) => {
                                                                    tracerForm.setData('tahun_kelulusan', selectedYear);
                                                                    if (clientErrors.tahun_kelulusan) {
                                                                        setClientErrors((prev) => ({
                                                                            ...prev,
                                                                            tahun_kelulusan: undefined,
                                                                        }));
                                                                    }
                                                                }}
                                                                hasError={Boolean(
                                                                    clientErrors.tahun_kelulusan ||
                                                                        tracerForm.errors.tahun_kelulusan
                                                                )}
                                                            />
                                                            {(clientErrors.tahun_kelulusan ||
                                                                tracerForm.errors.tahun_kelulusan) && (
                                                                <p className="mt-1 text-xs text-red-500 font-medium font-body">
                                                                    {clientErrors.tahun_kelulusan ||
                                                                        tracerForm.errors.tahun_kelulusan}
                                                                </p>
                                                            )}
                                                        </div>

                                                        <div>
                                                            <label className="block text-xs sm:text-sm font-semibold text-[#252525] mb-1.5 font-body">
                                                                Program Keahlian
                                                            </label>
                                                            <AestheticSelect
                                                                value={tracerForm.data.program_keahlian}
                                                                options={availablePrograms}
                                                                onChange={(prog) =>
                                                                    tracerForm.setData('program_keahlian', prog)
                                                                }
                                                                hasError={Boolean(tracerForm.errors.program_keahlian)}
                                                            />
                                                        </div>

                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                                            <div>
                                                                <label className="block text-xs sm:text-sm font-semibold text-[#252525] mb-1.5 font-body">
                                                                    No. WhatsApp <span className="text-red-500">*</span>
                                                                </label>
                                                                <input
                                                                    type="tel"
                                                                    maxLength={20}
                                                                    value={tracerForm.data.nomor_whatsapp_alumni}
                                                                    onChange={(e) =>
                                                                        tracerForm.setData(
                                                                            'nomor_whatsapp_alumni',
                                                                            e.target.value.replace(/[^\d+]/g, '')
                                                                        )
                                                                    }
                                                                    placeholder="08xxxxxxxxxx"
                                                                    className={inputClass(
                                                                        Boolean(
                                                                            clientErrors.nomor_whatsapp_alumni ||
                                                                                tracerForm.errors.nomor_whatsapp_alumni
                                                                        )
                                                                    )}
                                                                />
                                                                {(clientErrors.nomor_whatsapp_alumni ||
                                                                    tracerForm.errors.nomor_whatsapp_alumni) && (
                                                                    <p className="mt-1 text-xs text-red-500 font-medium font-body">
                                                                        {clientErrors.nomor_whatsapp_alumni ||
                                                                            tracerForm.errors.nomor_whatsapp_alumni}
                                                                    </p>
                                                                )}
                                                            </div>

                                                            <div>
                                                                <label className="block text-xs sm:text-sm font-semibold text-[#252525] mb-1.5 font-body">
                                                                    Email{' '}
                                                                    <span className="text-slate-400 font-normal">
                                                                        (Opsional)
                                                                    </span>
                                                                </label>
                                                                <input
                                                                    type="email"
                                                                    maxLength={150}
                                                                    value={tracerForm.data.email_alumni}
                                                                    onChange={(e) =>
                                                                        tracerForm.setData('email_alumni', e.target.value)
                                                                    }
                                                                    placeholder="nama@email.com"
                                                                    className={inputClass(
                                                                        Boolean(tracerForm.errors.email_alumni)
                                                                    )}
                                                                />
                                                                {tracerForm.errors.email_alumni && (
                                                                    <p className="mt-1 text-xs text-red-500 font-medium font-body">
                                                                        {tracerForm.errors.email_alumni}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <div className="pt-3 flex justify-end">
                                                            <button
                                                                type="button"
                                                                onClick={handleNextStep}
                                                                className="inline-flex items-center gap-2.5 pl-6 pr-3 py-2.5 rounded-xl bg-[#4F6DF5] hover:bg-[#3B5BDB] text-white font-body text-sm font-semibold shadow-md shadow-[#4F6DF5]/25 transition cursor-pointer"
                                                            >
                                                                <span>Lanjut</span>
                                                                <span className="w-5 h-5 rounded-full bg-white text-[#4F6DF5] flex items-center justify-center shrink-0">
                                                                    <IconArrowRight size={13} stroke={2.4} />
                                                                </span>
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* STEP 2: STATUS SETELAH LULUS + INPUT KONDISIONAL */}
                                                {step === 2 && (
                                                    <div className="space-y-4">
                                                        <div>
                                                            <p className="text-xs text-slate-500 font-body mb-2.5">
                                                                Pilih satu atau lebih status aktivitas Anda saat ini:
                                                            </p>
                                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                                {STATUS_OPTIONS.map((opt) => {
                                                                    const Icon = opt.icon;
                                                                    const checked = selectedStatuses.includes(opt.value);
                                                                    return (
                                                                        <button
                                                                            key={opt.value}
                                                                            type="button"
                                                                            onClick={() => handleToggleStatus(opt.value)}
                                                                            className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                                                                                checked
                                                                                    ? 'border-[#4F6DF5] bg-[#EEF2FF]/70 ring-2 ring-[#4F6DF5]/15'
                                                                                    : 'border-slate-200 bg-white hover:border-slate-300'
                                                                            }`}
                                                                        >
                                                                            <div
                                                                                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                                                                    checked
                                                                                        ? 'bg-[#4F6DF5] text-white'
                                                                                        : 'bg-slate-100 text-slate-500'
                                                                                }`}
                                                                            >
                                                                                <Icon size={16} />
                                                                            </div>
                                                                            <div className="flex-1 min-w-0">
                                                                                <div className="flex items-center justify-between gap-1">
                                                                                    <span className="font-heading text-xs font-bold text-[#252525]">
                                                                                        {opt.label}
                                                                                    </span>
                                                                                    <span
                                                                                        className={`w-4 h-4 rounded flex items-center justify-center border text-white shrink-0 ${
                                                                                            checked
                                                                                                ? 'bg-[#4F6DF5] border-[#4F6DF5]'
                                                                                                : 'border-slate-300 bg-white'
                                                                                        }`}
                                                                                    >
                                                                                        {checked && (
                                                                                            <IconCheck size={10} stroke={3} />
                                                                                        )}
                                                                                    </span>
                                                                                </div>
                                                                                <p className="font-body text-[11px] text-slate-500 mt-0.5 leading-snug">
                                                                                    {opt.desc}
                                                                                </p>
                                                                            </div>
                                                                        </button>
                                                                    );
                                                                })}
                                                            </div>
                                                            {(clientErrors.status_alumni ||
                                                                tracerForm.errors.status_alumni) && (
                                                                <p className="mt-1.5 text-xs text-red-500 font-medium font-body">
                                                                    {clientErrors.status_alumni ||
                                                                        tracerForm.errors.status_alumni}
                                                                </p>
                                                            )}
                                                        </div>

                                                        {(isWorking || isStudying || isEntrepreneur) && (
                                                            <div className="space-y-3 p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
                                                                {isWorking && (
                                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                                        <div>
                                                                            <label className="block text-xs font-semibold text-[#252525] mb-1 font-body">
                                                                                Nama Tempat Kerja <span className="text-red-500">*</span>
                                                                            </label>
                                                                            <input
                                                                                type="text"
                                                                                maxLength={150}
                                                                                value={tracerForm.data.nama_tempat_kerja}
                                                                                onChange={(e) =>
                                                                                    tracerForm.setData(
                                                                                        'nama_tempat_kerja',
                                                                                        e.target.value
                                                                                    )
                                                                                }
                                                                                placeholder="PT / Bengkel / Instansi"
                                                                                className={inputClass(
                                                                                    Boolean(
                                                                                        clientErrors.nama_tempat_kerja ||
                                                                                            tracerForm.errors.nama_tempat_kerja
                                                                                    )
                                                                                )}
                                                                            />
                                                                            {(clientErrors.nama_tempat_kerja ||
                                                                                tracerForm.errors.nama_tempat_kerja) && (
                                                                                <p className="mt-1 text-[11px] text-red-500 font-medium font-body">
                                                                                    {clientErrors.nama_tempat_kerja ||
                                                                                        tracerForm.errors.nama_tempat_kerja}
                                                                                </p>
                                                                            )}
                                                                        </div>
                                                                        <div>
                                                                            <label className="block text-xs font-semibold text-[#252525] mb-1 font-body">
                                                                                Posisi / Jabatan <span className="text-red-500">*</span>
                                                                            </label>
                                                                            <input
                                                                                type="text"
                                                                                maxLength={150}
                                                                                value={tracerForm.data.posisi_pekerjaan}
                                                                                onChange={(e) =>
                                                                                    tracerForm.setData(
                                                                                        'posisi_pekerjaan',
                                                                                        e.target.value
                                                                                    )
                                                                                }
                                                                                placeholder="Mekanik / Operator"
                                                                                className={inputClass(
                                                                                    Boolean(
                                                                                        clientErrors.posisi_pekerjaan ||
                                                                                            tracerForm.errors.posisi_pekerjaan
                                                                                    )
                                                                                )}
                                                                            />
                                                                            {(clientErrors.posisi_pekerjaan ||
                                                                                tracerForm.errors.posisi_pekerjaan) && (
                                                                                <p className="mt-1 text-[11px] text-red-500 font-medium font-body">
                                                                                    {clientErrors.posisi_pekerjaan ||
                                                                                        tracerForm.errors.posisi_pekerjaan}
                                                                                </p>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {isStudying && (
                                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                                        <div>
                                                                            <label className="block text-xs font-semibold text-[#252525] mb-1 font-body">
                                                                                Nama Kampus <span className="text-red-500">*</span>
                                                                            </label>
                                                                            <input
                                                                                type="text"
                                                                                maxLength={150}
                                                                                value={tracerForm.data.nama_kampus}
                                                                                onChange={(e) =>
                                                                                    tracerForm.setData(
                                                                                        'nama_kampus',
                                                                                        e.target.value
                                                                                    )
                                                                                }
                                                                                placeholder="Nama perguruan tinggi"
                                                                                className={inputClass(
                                                                                    Boolean(
                                                                                        clientErrors.nama_kampus ||
                                                                                            tracerForm.errors.nama_kampus
                                                                                    )
                                                                                )}
                                                                            />
                                                                            {(clientErrors.nama_kampus ||
                                                                                tracerForm.errors.nama_kampus) && (
                                                                                <p className="mt-1 text-[11px] text-red-500 font-medium font-body">
                                                                                    {clientErrors.nama_kampus ||
                                                                                        tracerForm.errors.nama_kampus}
                                                                                </p>
                                                                            )}
                                                                        </div>
                                                                        <div>
                                                                            <label className="block text-xs font-semibold text-[#252525] mb-1 font-body">
                                                                                Program Studi <span className="text-red-500">*</span>
                                                                            </label>
                                                                            <input
                                                                                type="text"
                                                                                maxLength={150}
                                                                                value={tracerForm.data.program_studi}
                                                                                onChange={(e) =>
                                                                                    tracerForm.setData(
                                                                                        'program_studi',
                                                                                        e.target.value
                                                                                    )
                                                                                }
                                                                                placeholder="Contoh: Teknik Mesin"
                                                                                className={inputClass(
                                                                                    Boolean(
                                                                                        clientErrors.program_studi ||
                                                                                            tracerForm.errors.program_studi
                                                                                    )
                                                                                )}
                                                                            />
                                                                            {(clientErrors.program_studi ||
                                                                                tracerForm.errors.program_studi) && (
                                                                                <p className="mt-1 text-[11px] text-red-500 font-medium font-body">
                                                                                    {clientErrors.program_studi ||
                                                                                        tracerForm.errors.program_studi}
                                                                                </p>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {isEntrepreneur && (
                                                                    <div>
                                                                        <label className="block text-xs font-semibold text-[#252525] mb-1 font-body">
                                                                            Nama &amp; Bidang Usaha <span className="text-red-500">*</span>
                                                                        </label>
                                                                        <input
                                                                            type="text"
                                                                            maxLength={150}
                                                                            value={tracerForm.data.nama_usaha_bidang}
                                                                            onChange={(e) =>
                                                                                tracerForm.setData(
                                                                                    'nama_usaha_bidang',
                                                                                    e.target.value
                                                                                )
                                                                            }
                                                                            placeholder="Contoh: Bengkel Motor Mandiri"
                                                                            className={inputClass(
                                                                                Boolean(
                                                                                    clientErrors.nama_usaha_bidang ||
                                                                                        tracerForm.errors.nama_usaha_bidang
                                                                                )
                                                                            )}
                                                                        />
                                                                        {(clientErrors.nama_usaha_bidang ||
                                                                            tracerForm.errors.nama_usaha_bidang) && (
                                                                            <p className="mt-1 text-[11px] text-red-500 font-medium font-body">
                                                                                {clientErrors.nama_usaha_bidang ||
                                                                                    tracerForm.errors.nama_usaha_bidang}
                                                                            </p>
                                                                        )}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}

                                                        <div className="pt-3 flex items-center justify-between gap-3">
                                                            <button
                                                                type="button"
                                                                onClick={handlePrevStep}
                                                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 text-xs sm:text-sm font-semibold text-slate-700 font-body transition cursor-pointer"
                                                            >
                                                                <IconArrowLeft size={15} />
                                                                <span>Kembali</span>
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={handleNextStep}
                                                                className="inline-flex items-center gap-2.5 pl-6 pr-3 py-2.5 rounded-xl bg-[#4F6DF5] hover:bg-[#3B5BDB] text-white font-body text-sm font-semibold shadow-md shadow-[#4F6DF5]/25 transition cursor-pointer"
                                                            >
                                                                <span>Lanjut</span>
                                                                <span className="w-5 h-5 rounded-full bg-white text-[#4F6DF5] flex items-center justify-center shrink-0">
                                                                    <IconArrowRight size={13} stroke={2.4} />
                                                                </span>
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* STEP 3: INFORMASI LANJUTAN (TESTIMONI & FOTO OPSIONAL) */}
                                                {step === 3 && (
                                                    <div className="space-y-4">
                                                        <div>
                                                            <div className="flex items-center justify-between mb-1.5">
                                                                <label className="text-xs sm:text-sm font-semibold text-[#252525] font-body">
                                                                    Testimoni / Kesan Pesan{' '}
                                                                    <span className="text-slate-400 font-normal">
                                                                        (Opsional)
                                                                    </span>
                                                                </label>
                                                                <span className="text-xs text-slate-400 font-body">
                                                                    {tracerForm.data.isi_testimoni_alumni.length}/1000
                                                                </span>
                                                            </div>
                                                            <textarea
                                                                rows={4}
                                                                maxLength={1000}
                                                                value={tracerForm.data.isi_testimoni_alumni}
                                                                onChange={(e) =>
                                                                    tracerForm.setData(
                                                                        'isi_testimoni_alumni',
                                                                        e.target.value
                                                                    )
                                                                }
                                                                placeholder="Ceritakan pengalaman belajar di SMK PGRI Gumelar..."
                                                                className="w-full p-3.5 rounded-xl border border-slate-200 bg-white text-[#1f1f1f] text-sm font-body placeholder:text-slate-400 focus:outline-none focus:border-[#4F6DF5] focus:ring-4 focus:ring-[#4F6DF5]/15 transition-all"
                                                            />
                                                        </div>

                                                        <div>
                                                            <span className="block text-xs sm:text-sm font-semibold text-[#252525] mb-1.5 font-body">
                                                                Foto Profil{' '}
                                                                <span className="text-slate-400 font-normal">
                                                                    (Opsional)
                                                                </span>
                                                            </span>
                                                            <div className="p-4 rounded-xl border border-dashed border-slate-200 bg-[#F8FAFC] flex items-center justify-between gap-4">
                                                                {fotoPreviewUrl ? (
                                                                    <div className="flex items-center gap-3">
                                                                        <img
                                                                            src={fotoPreviewUrl}
                                                                            alt="Preview"
                                                                            className="w-12 h-12 rounded-full object-cover border border-slate-200"
                                                                        />
                                                                        <button
                                                                            type="button"
                                                                            onClick={clearFoto}
                                                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 transition cursor-pointer"
                                                                        >
                                                                            <IconX size={13} />
                                                                            <span>Hapus Foto</span>
                                                                        </button>
                                                                    </div>
                                                                ) : (
                                                                    <>
                                                                        <div className="flex items-center gap-3 min-w-0">
                                                                            <div className="w-10 h-10 rounded-full bg-white border border-slate-200 text-slate-400 flex items-center justify-center shrink-0">
                                                                                <IconPhoto size={18} />
                                                                            </div>
                                                                            <p className="text-xs text-slate-500 font-body truncate">
                                                                                JPG, PNG, WebP · Maks. 2 MB
                                                                            </p>
                                                                        </div>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => fotoInputRef.current?.click()}
                                                                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-200 hover:border-[#4F6DF5] text-xs font-semibold text-[#252525] hover:text-[#4F6DF5] transition cursor-pointer shrink-0"
                                                                        >
                                                                            <IconUpload size={14} />
                                                                            <span>Pilih Foto</span>
                                                                        </button>
                                                                    </>
                                                                )}
                                                                <input
                                                                    ref={fotoInputRef}
                                                                    type="file"
                                                                    accept="image/jpeg,image/png,image/webp"
                                                                    onChange={handleFotoChange}
                                                                    className="hidden"
                                                                />
                                                            </div>
                                                            {(fotoClientError ||
                                                                tracerForm.errors.foto_profil_alumni) && (
                                                                <p className="mt-1 text-xs text-red-500 font-medium font-body">
                                                                    {fotoClientError ||
                                                                        tracerForm.errors.foto_profil_alumni}
                                                                </p>
                                                            )}
                                                        </div>

                                                        <div className="pt-3 flex items-center justify-between gap-3">
                                                            <button
                                                                type="button"
                                                                onClick={handlePrevStep}
                                                                disabled={tracerForm.processing}
                                                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 text-xs sm:text-sm font-semibold text-slate-700 font-body transition cursor-pointer"
                                                            >
                                                                <IconArrowLeft size={15} />
                                                                <span>Kembali</span>
                                                            </button>

                                                            <MagneticWrap strength={0.18}>
                                                                <button
                                                                    type="submit"
                                                                    disabled={tracerForm.processing}
                                                                    className="inline-flex items-center gap-2.5 pl-6 pr-3 py-2.5 rounded-xl bg-[#4F6DF5] hover:bg-[#3B5BDB] disabled:opacity-60 text-white font-body text-sm font-semibold shadow-md shadow-[#4F6DF5]/25 transition cursor-pointer"
                                                                >
                                                                    <span>
                                                                        {tracerForm.processing ? 'Mengirim...' : 'Kirim Data'}
                                                                    </span>
                                                                    <span className="w-5 h-5 rounded-full bg-white text-[#4F6DF5] flex items-center justify-center shrink-0">
                                                                        <IconArrowRight size={13} stroke={2.4} />
                                                                    </span>
                                                                </button>
                                                            </MagneticWrap>
                                                        </div>
                                                    </div>
                                                )}
                                            </form>
                                        </div>
                                    )}
                                            </div>
                                        </SpotlightCard>
                                    </div>
                                </ScrollReveal>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 2. SEKSI SUARA ALUMNI: "PENGALAMAN MEREKA, INSPIRASI UNTUK KITA" */}
                <section className="py-16 lg:py-24 bg-white overflow-hidden">
                    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-10">
                        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12 sm:mb-14">
                            <ScrollReveal variant="fade-in" delay={40}>
                                <span className="font-badge text-xs font-medium text-[#4F6DF5] block">
                                    Suara Alumni
                                </span>
                            </ScrollReveal>
                            <h2 className="font-heading text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#252525] leading-tight tracking-tight">
                                <SplitTextReveal baseDelay={80} stagger={45}>
                                    {renderHeroTitle(
                                        judulTestimoni,
                                        ['Pengalaman', 'Inspirasi'],
                                        'text-[#4F6DF5]'
                                    )}
                                </SplitTextReveal>
                            </h2>
                            {subjudulTestimoni && (
                                <ScrollReveal variant="blur-up" delay={160}>
                                    <p className="font-body text-sm sm:text-base text-[rgba(37,37,37,0.7)] leading-relaxed max-w-2xl mx-auto">
                                        {subjudulTestimoni}
                                    </p>
                                </ScrollReveal>
                            )}
                        </div>

                        {approvedQuotes.length > 0 ? (
                            <ScrollReveal variant="fade-up" delay={140} className="space-y-8">
                                {/* Carousel Kartu Putih Melengkung (Arch) + Running Halus Tanpa Jeda (Berhenti Saat Disentuh) */}
                                <div
                                    style={{ height: '365px' }}
                                    className="hidden md:flex relative items-center justify-center overflow-hidden"
                                >
                                    {marqueeSlides.map(({ key, item }, slideIdx) => {
                                        const isSingle = marqueeSlides.length === 1;

                                        return (
                                            <button
                                                key={key}
                                                ref={(el) => {
                                                    quoteCardRefs.current[slideIdx] = el;
                                                }}
                                                type="button"
                                                onClick={() => handleCenterSlideIndex(slideIdx)}
                                                onMouseEnter={() => {
                                                    isQuotePausedRef.current = true;
                                                }}
                                                onMouseLeave={() => {
                                                    isQuotePausedRef.current = false;
                                                }}
                                                onTouchStart={() => {
                                                    isQuotePausedRef.current = true;
                                                }}
                                                onTouchEnd={() => {
                                                    isQuotePausedRef.current = false;
                                                }}
                                                onFocus={() => {
                                                    isQuotePausedRef.current = true;
                                                }}
                                                onBlur={() => {
                                                    isQuotePausedRef.current = false;
                                                }}
                                                style={{
                                                    transform: isSingle
                                                        ? 'translateX(0px) translateY(-20px) scale(1)'
                                                        : 'translateX(0px) translateY(-26px) scale(1)',
                                                    zIndex: isSingle ? 20 : 1,
                                                    opacity: isSingle ? 1 : 0,
                                                    willChange: 'transform, opacity',
                                                    width: '485px',
                                                    minHeight: '246px',
                                                    borderRadius: '18px',
                                                    padding: '2rem 2.25rem',
                                                    border: '1.5px solid rgba(79, 109, 245, 0.14)',
                                                    boxShadow:
                                                        '0 22px 54px -14px rgba(79, 109, 245, 0.16), 0 6px 20px -6px rgba(15, 23, 42, 0.05)',
                                                }}
                                                className="absolute bg-white text-left flex flex-col justify-between cursor-pointer select-none"
                                            >
                                                <p
                                                    style={{ lineHeight: 1.7 }}
                                                    className="font-body text-[15px] italic text-[#252525] line-clamp-4"
                                                >
                                                    <span className="font-number not-italic">&ldquo;</span>
                                                    {item.isi_testimoni_alumni}
                                                    <span className="font-number not-italic">&rdquo;</span>
                                                </p>

                                                <div className="flex items-end justify-between gap-4 pt-7">
                                                    <div className="flex items-center gap-3.5 min-w-0">
                                                        <AlumniQuoteAvatar
                                                            src={item.foto_profil_alumni}
                                                            name={item.nama_lengkap_alumni}
                                                        />
                                                        <div className="min-w-0">
                                                            <p className="font-heading text-[15px] font-bold text-[#1f1f1f] truncate">
                                                                {item.nama_lengkap_alumni}
                                                            </p>
                                                            <p className="font-body text-xs text-slate-500 truncate mt-0.5">
                                                                {renderAlumniHeadline(item)}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <span
                                                        style={{
                                                            color: '#E0E7FF',
                                                            width: '3.25rem',
                                                            height: '2.5rem',
                                                        }}
                                                        className="shrink-0 flex items-center justify-center"
                                                    >
                                                        <DecorativeQuoteIcon className="w-full h-full" />
                                                    </span>
                                                </div>
                                            </button>
                                        );
                                    })}

                                    {/* Efek Memudar Putih di Tepi Kiri & Kanan */}
                                    <div
                                        aria-hidden="true"
                                        style={{
                                            width: '10rem',
                                            background:
                                                'linear-gradient(to right, #ffffff 0%, rgba(255,255,255,0.82) 50%, rgba(255,255,255,0) 100%)',
                                        }}
                                        className="pointer-events-none absolute inset-y-0 left-0 z-30"
                                    />
                                    <div
                                        aria-hidden="true"
                                        style={{
                                            width: '10rem',
                                            background:
                                                'linear-gradient(to left, #ffffff 0%, rgba(255,255,255,0.82) 50%, rgba(255,255,255,0) 100%)',
                                        }}
                                        className="pointer-events-none absolute inset-y-0 right-0 z-30"
                                    />
                                </div>

                                {/* Tampilan Mobile */}
                                <div className="md:hidden">
                                    {(() => {
                                        const activeItem = approvedQuotes[activeQuoteIndex];
                                        if (!activeItem) return null;
                                        return (
                                            <div
                                                onMouseEnter={() => {
                                                    isQuotePausedRef.current = true;
                                                }}
                                                onMouseLeave={() => {
                                                    isQuotePausedRef.current = false;
                                                }}
                                                onTouchStart={() => {
                                                    isQuotePausedRef.current = true;
                                                }}
                                                onTouchEnd={() => {
                                                    isQuotePausedRef.current = false;
                                                }}
                                                style={{
                                                    borderRadius: '18px',
                                                    border: '1.5px solid rgba(79, 109, 245, 0.14)',
                                                    boxShadow:
                                                        '0 18px 46px -14px rgba(79, 109, 245, 0.15), 0 4px 14px -4px rgba(15, 23, 42, 0.04)',
                                                }}
                                                className="bg-white p-6 space-y-5 text-left"
                                            >
                                                <p
                                                    style={{ lineHeight: 1.7 }}
                                                    className="font-body text-sm italic text-[#252525]"
                                                >
                                                    <span className="font-number not-italic">&ldquo;</span>
                                                    {activeItem.isi_testimoni_alumni}
                                                    <span className="font-number not-italic">&rdquo;</span>
                                                </p>
                                                <div className="flex items-end justify-between gap-3 pt-3">
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <AlumniQuoteAvatar
                                                            src={activeItem.foto_profil_alumni}
                                                            name={activeItem.nama_lengkap_alumni}
                                                        />
                                                        <div className="min-w-0">
                                                            <p className="font-heading text-sm font-bold text-[#1f1f1f] truncate">
                                                                {activeItem.nama_lengkap_alumni}
                                                            </p>
                                                            <p className="font-body text-xs text-slate-500 truncate mt-0.5">
                                                                {renderAlumniHeadline(activeItem)}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <span
                                                        style={{
                                                            color: '#E0E7FF',
                                                            width: '2.75rem',
                                                            height: '2.1rem',
                                                        }}
                                                        className="shrink-0 flex items-center justify-center"
                                                    >
                                                        <DecorativeQuoteIcon className="w-full h-full" />
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })()}
                                </div>

                                {/* Kontrol Panah Lingkaran Biru Lembut */}
                                {approvedQuotes.length > 1 && (
                                    <div className="flex items-center justify-center gap-4 pt-1">
                                        <button
                                            type="button"
                                            onClick={() => handleNudgeQuote(-1)}
                                            aria-label="Testimoni sebelumnya"
                                            className="w-10 h-10 rounded-full bg-[#EEF2FF] hover:bg-[#4F6DF5] text-[#4F6DF5] hover:text-white flex items-center justify-center transition cursor-pointer"
                                        >
                                            <IconArrowLeft size={17} stroke={2} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleNudgeQuote(1)}
                                            aria-label="Testimoni berikutnya"
                                            className="w-10 h-10 rounded-full bg-[#EEF2FF] hover:bg-[#4F6DF5] text-[#4F6DF5] hover:text-white flex items-center justify-center transition cursor-pointer"
                                        >
                                            <IconArrowRight size={17} stroke={2} />
                                        </button>
                                    </div>
                                )}
                            </ScrollReveal>
                        ) : (
                            <ScrollReveal variant="scale-up" delay={120}>
                                <div className="max-w-lg mx-auto rounded-2xl border border-slate-200/80 bg-[#F8FAFC] px-6 py-8 text-center">
                                    <p className="font-body text-xs sm:text-sm text-slate-500">
                                        Belum ada testimoni alumni yang ditampilkan. Alumni dapat menyertakan cerita pengalamannya saat mengisi Tracer Study di atas.
                                    </p>
                                </div>
                            </ScrollReveal>
                        )}
                    </div>
                </section>
            </div>
        </PublicLayout>
    );
}
