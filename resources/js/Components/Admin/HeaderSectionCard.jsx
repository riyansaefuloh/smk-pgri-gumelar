import React, { useEffect, useMemo, useState } from 'react';
import { useForm } from '@inertiajs/react';
import {
    IconChevronDown,
    IconChevronUp,
    IconEye,
    IconSparkles,
} from '@tabler/icons-react';
import CmsButton from '@/Components/Admin/CmsButton';
import {
    buildRawTitleFromWords,
    parseTitleHighlights,
    renderHeroTitle,
    stripHighlightTags,
} from '@/Utils/textHighlight';

/**
 * Card Collapsible Header Halaman Publik dengan simpan mandiri per modul
 * Dilengkapi dengan Word-Chip Highlight interaktif & Live Preview.
 */
export default function HeaderSectionCard({
    title,
    description,
    header,
    submitUrl,
    judulPlaceholder = 'Masukkan judul header halaman...',
    subjudulPlaceholder = 'Masukkan teks pengantar singkat di bawah judul utama...',
    theme = 'hifi',
    showSubjudulInPreview = true,
    fullWidthFooter = false,
}) {
    const isLofi = theme === 'lofi';
    const hasInitialHeader = Boolean(header?.judul_header?.trim());
    const [open, setOpen] = useState(!hasInitialHeader);

    // Inisialisasi ekstraksi kata dan tag {}
    const initialParsed = useMemo(
        () => parseTitleHighlights(header?.judul_header || ''),
        [header?.judul_header]
    );

    const [cleanTitle, setCleanTitle] = useState(initialParsed.cleanText);
    const [wordsList, setWordsList] = useState(initialParsed.words);

    const form = useForm({
        judul_header: header?.judul_header || '',
        subjudul_header: header?.subjudul_header || '',
    });

    // Sinkronisasi bila props header di-update dari luar
    useEffect(() => {
        const parsed = parseTitleHighlights(header?.judul_header || '');
        setCleanTitle(parsed.cleanText);
        setWordsList(parsed.words);
    }, [header?.judul_header]);

    const isDirty = useMemo(
        () =>
            form.data.judul_header !== (header?.judul_header || '') ||
            form.data.subjudul_header !== (header?.subjudul_header || ''),
        [form.data, header]
    );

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
        const rawTitle = buildRawTitleFromWords(newWords);
        form.setData('judul_header', rawTitle || newText);
    };

    const handleToggleWord = (idx) => {
        const updated = wordsList.map((w, i) =>
            i === idx ? { ...w, isHighlighted: !w.isHighlighted } : w
        );
        setWordsList(updated);
        const rawTitle = buildRawTitleFromWords(updated);
        form.setData('judul_header', rawTitle || cleanTitle);
    };

    const handleResetHighlights = () => {
        const updated = wordsList.map((w) => ({ ...w, isHighlighted: false }));
        setWordsList(updated);
        form.setData('judul_header', cleanTitle);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        form.put(submitUrl, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const handleReset = () => {
        form.clearErrors();
        const parsed = parseTitleHighlights(header?.judul_header || '');
        setCleanTitle(parsed.cleanText);
        setWordsList(parsed.words);
        form.setData({
            judul_header: header?.judul_header || '',
            subjudul_header: header?.subjudul_header || '',
        });
    };

    const borderCard = isLofi ? 'border-neutral-300 rounded-lg' : 'border-stroke-card rounded-xl shadow-admin-card';
    const borderDiv = isLofi ? 'border-neutral-200' : 'border-stroke-card';
    const textPrimary = isLofi ? 'text-neutral-900' : 'text-content-primary';
    const textSecondary = isLofi ? 'text-neutral-500' : 'text-content-secondary';
    const textCounter = isLofi ? 'text-neutral-400' : 'text-content-tertiary';
    const inputCls = (hasErr) =>
        isLofi
            ? 'border-neutral-300 bg-white text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-800 focus:ring-2 focus:ring-neutral-200'
            : `bg-surface-primary text-content-primary placeholder:text-content-disabled shadow-xs ${hasErr
                ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
                : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
            }`;

    const hasAnyHighlight = wordsList.some((w) => w.isHighlighted);

    return (
        <section className={`bg-white border ${borderCard} overflow-hidden`}>
            <div className={`px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 ${open ? `border-b ${borderDiv}` : ''}`}>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className={`text-base font-bold ${textPrimary}`}>{title}</h2>
                        {!open && isDirty && (
                            <span
                                className={
                                    isLofi
                                        ? 'inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600'
                                        : 'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-warning-100 border border-warning-500/30 text-xs font-medium text-content-warning'
                                }
                            >
                                <span className={`w-1.5 h-1.5 rounded-full ${isLofi ? 'bg-neutral-900' : 'bg-warning-500'}`} />
                                <span>Belum disimpan</span>
                            </span>
                        )}
                    </div>
                    {!open ? (
                        <p className={`text-sm ${isLofi ? 'text-neutral-600' : 'text-content-secondary'} truncate mt-1`}>
                            <span className={`font-medium ${textPrimary}`}>
                                {renderHeroTitle(form.data.judul_header || 'Judul header belum diisi')}
                            </span>
                            {form.data.subjudul_header && (
                                <span className={textSecondary}> — {form.data.subjudul_header}</span>
                            )}
                        </p>
                    ) : (
                        <p className={`text-xs ${textSecondary} mt-0.5`}>{description}</p>
                    )}
                </div>

                <CmsButton
                    theme={theme}
                    hierarchy="secondary"
                    size="sm"
                    suffixIcon={open ? <IconChevronUp size={14} /> : <IconChevronDown size={14} />}
                    onClick={() => setOpen((prev) => !prev)}
                >
                    {open ? 'Tutup' : 'Ubah Header'}
                </CmsButton>
            </div>

            {open && (
                <form onSubmit={handleSubmit} noValidate className={fullWidthFooter ? '' : 'p-5 space-y-4'}>
                    <div className={fullWidthFooter ? 'p-5 space-y-4' : 'space-y-4'}>
                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label htmlFor="header_judul_input" className={`block text-sm font-medium ${textPrimary}`}>
                                    Judul Header <span className={isLofi ? 'text-neutral-500' : 'text-content-negative'}>*</span>
                                </label>
                                <span className={`text-xs ${textCounter}`}>
                                    {cleanTitle.length}/200
                                </span>
                            </div>
                            <input
                                id="header_judul_input"
                                type="text"
                                maxLength={200}
                                value={cleanTitle}
                                onChange={handleTitleChange}
                                placeholder={judulPlaceholder}
                                className={`w-full h-10 px-3 text-sm rounded-md border transition focus:outline-none ${inputCls(Boolean(form.errors.judul_header))}`}
                            />
                            {form.errors.judul_header && (
                                <p className={`mt-1 text-xs font-medium ${isLofi ? 'text-neutral-900 underline decoration-neutral-400' : 'text-content-negative'}`}>
                                    {form.errors.judul_header}
                                </p>
                            )}

                            {/* WORD-CHIP SELECTION UI INTERAKTIF */}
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
                                                className="text-[11px] font-medium text-content-tertiary hover:text-content-primary hover:underline"
                                            >
                                                Reset Hitam Semua
                                            </button>
                                        )}
                                    </div>

                                    {/* DAFTAR TOMBOL CHIPS KATA */}
                                    <div className="flex flex-wrap items-center gap-2">
                                        {wordsList.map((word, idx) => (
                                            <button
                                                key={idx}
                                                type="button"
                                                onClick={() => handleToggleWord(idx)}
                                                className={`px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 cursor-pointer ${word.isHighlighted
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

                                    {/* LIVE PREVIEW HERO DISPLAY DI ATAS KANVAS PUTIH BERSIH */}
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
                                        <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs">
                                            <div className="text-base sm:text-lg font-bold text-[#252525] font-heading leading-snug tracking-tight">
                                                {wordsList.length > 0
                                                    ? wordsList.map((w, idx) => (
                                                          <React.Fragment key={idx}>
                                                              {idx > 0 && ' '}
                                                              {w.isHighlighted ? (
                                                                  <span className="text-[#4F6BED]">{w.text}</span>
                                                              ) : (
                                                                  <span>{w.text}</span>
                                                              )}
                                                          </React.Fragment>
                                                      ))
                                                    : renderHeroTitle(form.data.judul_header || cleanTitle) || 'Judul Header Belum Diisi'}
                                            </div>
                                            {showSubjudulInPreview && form.data.subjudul_header && (
                                                <p className="text-xs text-[rgba(37,37,37,0.7)] mt-1.5 leading-relaxed font-body line-clamp-2">
                                                    {form.data.subjudul_header}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label htmlFor="header_subjudul_input" className={`block text-sm font-medium ${textPrimary}`}>
                                    Subjudul Header
                                </label>
                                <span className={`text-xs ${textCounter}`}>
                                    {form.data.subjudul_header.length} karakter
                                </span>
                            </div>
                            <textarea
                                id="header_subjudul_input"
                                rows={3}
                                maxLength={1000}
                                value={form.data.subjudul_header}
                                onChange={(e) => form.setData('subjudul_header', e.target.value)}
                                placeholder={subjudulPlaceholder}
                                className={`w-full p-3 text-sm rounded-md border transition focus:outline-none ${inputCls(Boolean(form.errors.subjudul_header))}`}
                            />
                            <p className={`mt-1 text-xs ${textSecondary}`}>
                                Panjang ideal 100–250 karakter agar teks pengantar tetap ringkas.
                            </p>
                            {form.errors.subjudul_header && (
                                <p className={`mt-1 text-xs font-medium ${isLofi ? 'text-neutral-900 underline decoration-neutral-400' : 'text-content-negative'}`}>
                                    {form.errors.subjudul_header}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className={`${fullWidthFooter ? 'px-5 py-3.5' : 'pt-3'} border-t ${borderDiv} flex flex-wrap items-center justify-between gap-2`}>
                        {isDirty && (
                            <span
                                className={
                                    isLofi
                                        ? 'inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600'
                                        : 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-warning-100 border border-warning-500/30 text-xs font-medium text-content-warning'
                                }
                            >
                                <span className={`w-1.5 h-1.5 rounded-full ${isLofi ? 'bg-neutral-900' : 'bg-warning-500'}`} />
                                <span>Perubahan belum disimpan</span>
                            </span>
                        )}
                        <div className="flex flex-wrap items-center gap-2 ml-auto">
                            {isDirty && (
                                <CmsButton
                                    theme={theme}
                                    hierarchy="tertiary"
                                    size="sm"
                                    onClick={handleReset}
                                    disabled={form.processing}
                                >
                                    Batalkan Perubahan
                                </CmsButton>
                            )}
                            <CmsButton
                                theme={theme}
                                type="submit"
                                hierarchy="primary"
                                size="md"
                                loading={form.processing}
                            >
                                {form.processing ? 'Menyimpan...' : 'Simpan Header'}
                            </CmsButton>
                        </div>
                    </div>
                </form>
            )}
        </section>
    );
}
