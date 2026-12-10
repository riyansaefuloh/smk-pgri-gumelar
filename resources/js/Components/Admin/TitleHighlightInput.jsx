import React, { useEffect, useMemo, useState } from 'react';
import { IconEye, IconSparkles } from '@tabler/icons-react';
import {
    buildRawTitleFromWords,
    parseTitleHighlights,
    stripHighlightTags,
} from '@/Utils/textHighlight';

/**
 * Input judul dengan pemilih chip kata interaktif untuk memberi aksen biru (#4F6BED)
 * serta pratinjau langsung, selaras dengan HeaderSectionCard.
 */
export default function TitleHighlightInput({
    id,
    label = 'Judul Halaman',
    required = true,
    value = '',
    onChange,
    error = '',
    placeholder = 'Masukkan judul...',
    maxLength = 200,
    darkPreview = false,
}) {
    const initialParsed = useMemo(() => parseTitleHighlights(value || ''), [value]);
    const [cleanTitle, setCleanTitle] = useState(initialParsed.cleanText);
    const [wordsList, setWordsList] = useState(initialParsed.words);

    useEffect(() => {
        const parsed = parseTitleHighlights(value || '');
        setCleanTitle(parsed.cleanText);
        setWordsList(parsed.words);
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
        const rawTitle = buildRawTitleFromWords(newWords);
        onChange?.(rawTitle || stripHighlightTags(newText));
    };

    const handleToggleWord = (idx) => {
        const updated = wordsList.map((w, i) =>
            i === idx ? { ...w, isHighlighted: !w.isHighlighted } : w
        );
        setWordsList(updated);
        const rawTitle = buildRawTitleFromWords(updated);
        onChange?.(rawTitle || cleanTitle);
    };

    const handleResetHighlights = () => {
        const updated = wordsList.map((w) => ({ ...w, isHighlighted: false }));
        setWordsList(updated);
        onChange?.(cleanTitle);
    };

    const hasAnyHighlight = wordsList.some((w) => w.isHighlighted);

    return (
        <div>
            <div className="flex items-center justify-between mb-1.5">
                <label htmlFor={id} className="block text-sm font-medium text-content-primary">
                    {label} {required && <span className="text-content-negative">*</span>}
                </label>
                <span className="text-xs text-content-tertiary">
                    {cleanTitle.length}/{maxLength}
                </span>
            </div>

            <input
                id={id}
                type="text"
                maxLength={maxLength}
                value={cleanTitle}
                onChange={handleTitleChange}
                placeholder={placeholder}
                className={`w-full h-10 px-3 text-sm rounded-md border bg-surface-primary text-content-primary placeholder:text-content-disabled shadow-xs transition focus:outline-none ${
                    error
                        ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
                        : 'border-stroke-input focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15'
                }`}
            />

            {error && <p className="mt-1 text-xs font-medium text-content-negative">{error}</p>}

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
                                        <span className={w.isHighlighted ? 'text-[#4F6BED]' : ''}>
                                            {w.text}
                                        </span>
                                        {idx < wordsList.length - 1 ? ' ' : ''}
                                    </React.Fragment>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
