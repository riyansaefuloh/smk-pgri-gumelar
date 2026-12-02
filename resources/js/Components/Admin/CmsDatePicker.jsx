import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconCalendar, IconChevronLeft, IconChevronRight } from '@tabler/icons-react';

const BULAN_ID = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
];

const HARI_ID = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function parseIsoDate(value) {
    if (!value) return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value).slice(0, 10));
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const dt = new Date(year, month, day);
    if (dt.getFullYear() !== year || dt.getMonth() !== month || dt.getDate() !== day) {
        return null;
    }
    return dt;
}

function toIsoString(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function formatDisplayDate(value) {
    const dt = parseIsoDate(value);
    if (!dt) return '';
    return dt.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

/**
 * DatePicker bergaya modern CMS (menggantikan native <input type="date">).
 * Menggunakan Portal agar popup kalender tidak terpotong oleh overflow drawer/card.
 */
export default function CmsDatePicker({
    id,
    value = '',
    onChange,
    placeholder = 'Pilih tanggal...',
    ariaLabel,
    disabled = false,
    hasError = false,
    className = '',
}) {
    const [open, setOpen] = useState(false);
    const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });

    const selectedDate = useMemo(() => parseIsoDate(value), [value]);
    const todayIso = useMemo(() => toIsoString(new Date()), []);

    const [viewYear, setViewYear] = useState(() => (selectedDate || new Date()).getFullYear());
    const [viewMonth, setViewMonth] = useState(() => (selectedDate || new Date()).getMonth());

    const triggerRef = useRef(null);
    const menuRef = useRef(null);

    useEffect(() => {
        if (open) {
            const base = selectedDate || new Date();
            setViewYear(base.getFullYear());
            setViewMonth(base.getMonth());
        }
    }, [open, selectedDate]);

    const updatePosition = () => {
        if (!triggerRef.current) return;
        const rect = triggerRef.current.getBoundingClientRect();
        const popoverWidth = 288;
        const popoverHeight = 330;

        let left = rect.left;
        if (left + popoverWidth > window.innerWidth - 12) {
            left = Math.max(12, rect.right - popoverWidth);
        }

        const spaceBelow = window.innerHeight - rect.bottom;
        const top =
            spaceBelow < popoverHeight && rect.top > popoverHeight
                ? rect.top - popoverHeight - 6
                : rect.bottom + 6;

        setMenuPos({ top, left });
    };

    useLayoutEffect(() => {
        if (!open) return undefined;
        updatePosition();
        window.addEventListener('resize', updatePosition);
        window.addEventListener('scroll', updatePosition, true);
        return () => {
            window.removeEventListener('resize', updatePosition);
            window.removeEventListener('scroll', updatePosition, true);
        };
    }, [open]);

    useEffect(() => {
        if (!open) return undefined;
        const handleClickOutside = (e) => {
            if (
                triggerRef.current &&
                !triggerRef.current.contains(e.target) &&
                (!menuRef.current || !menuRef.current.contains(e.target))
            ) {
                setOpen(false);
            }
        };
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [open]);

    const calendarDays = useMemo(() => {
        const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
        // Konversi Minggu=0..Sabtu=6 menjadi Senin=0..Minggu=6
        const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
        const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
        const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

        const cells = [];

        for (let i = startOffset - 1; i >= 0; i--) {
            const dt = new Date(viewYear, viewMonth - 1, daysInPrevMonth - i);
            cells.push({
                iso: toIsoString(dt),
                day: dt.getDate(),
                inCurrentMonth: false,
            });
        }

        for (let d = 1; d <= daysInMonth; d++) {
            const dt = new Date(viewYear, viewMonth, d);
            cells.push({
                iso: toIsoString(dt),
                day: d,
                inCurrentMonth: true,
            });
        }

        const remaining = (7 - (cells.length % 7)) % 7;
        for (let d = 1; d <= remaining; d++) {
            const dt = new Date(viewYear, viewMonth + 1, d);
            cells.push({
                iso: toIsoString(dt),
                day: d,
                inCurrentMonth: false,
            });
        }

        return cells;
    }, [viewYear, viewMonth]);

    const handlePrevMonth = () => {
        if (viewMonth === 0) {
            setViewMonth(11);
            setViewYear((y) => y - 1);
        } else {
            setViewMonth((m) => m - 1);
        }
    };

    const handleNextMonth = () => {
        if (viewMonth === 11) {
            setViewMonth(0);
            setViewYear((y) => y + 1);
        } else {
            setViewMonth((m) => m + 1);
        }
    };

    const displayLabel = formatDisplayDate(value);

    const borderCls = hasError
        ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
        : open
            ? 'border-brand-500 ring-2 ring-brand-500/15'
            : 'border-stroke-input hover:border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15';

    return (
        <div className={`relative ${className}`}>
            <button
                ref={triggerRef}
                id={id}
                type="button"
                disabled={disabled}
                aria-label={ariaLabel}
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={() => !disabled && setOpen((prev) => !prev)}
                className={`w-full h-10 px-3 text-sm rounded-md border bg-surface-primary shadow-xs transition flex items-center justify-between gap-2 text-left focus:outline-none disabled:bg-surface-secondary disabled:text-content-disabled disabled:cursor-not-allowed ${borderCls}`}
            >
                <span
                    className={`truncate ${
                        displayLabel ? 'text-content-primary font-medium' : 'text-content-disabled'
                    }`}
                >
                    {displayLabel || placeholder}
                </span>
                <IconCalendar
                    size={16}
                    className={`shrink-0 transition-colors ${
                        open ? 'text-brand-500' : 'text-content-tertiary'
                    }`}
                />
            </button>

            {open &&
                !disabled &&
                createPortal(
                    <div
                        ref={menuRef}
                        role="dialog"
                        aria-label="Pilih tanggal"
                        style={{
                            position: 'fixed',
                            top: `${menuPos.top}px`,
                            left: `${menuPos.left}px`,
                        }}
                        className="z-[110] w-72 rounded-xl border border-stroke-card bg-surface-primary shadow-xl p-3.5 space-y-3"
                    >
                        {/* Header Bulan & Tahun */}
                        <div className="flex items-center justify-between gap-2">
                            <button
                                type="button"
                                onClick={handlePrevMonth}
                                aria-label="Bulan sebelumnya"
                                className="w-8 h-8 rounded-lg border border-stroke-card bg-surface-primary hover:bg-surface-secondary text-content-secondary hover:text-content-primary flex items-center justify-center transition cursor-pointer"
                            >
                                <IconChevronLeft size={16} />
                            </button>

                            <span className="text-sm font-bold text-content-primary">
                                {BULAN_ID[viewMonth]} {viewYear}
                            </span>

                            <button
                                type="button"
                                onClick={handleNextMonth}
                                aria-label="Bulan berikutnya"
                                className="w-8 h-8 rounded-lg border border-stroke-card bg-surface-primary hover:bg-surface-secondary text-content-secondary hover:text-content-primary flex items-center justify-center transition cursor-pointer"
                            >
                                <IconChevronRight size={16} />
                            </button>
                        </div>

                        {/* Label Hari */}
                        <div className="grid grid-cols-7 gap-1 text-center">
                            {HARI_ID.map((hari) => (
                                <div
                                    key={hari}
                                    className="py-1 text-[11px] font-semibold text-content-tertiary uppercase"
                                >
                                    {hari}
                                </div>
                            ))}
                        </div>

                        {/* Grid Tanggal */}
                        <div className="grid grid-cols-7 gap-1 text-center">
                            {calendarDays.map((cell) => {
                                const isSelected = cell.iso === String(value ?? '').slice(0, 10);
                                const isToday = cell.iso === todayIso;
                                return (
                                    <button
                                        key={cell.iso}
                                        type="button"
                                        onClick={() => {
                                            onChange?.(cell.iso);
                                            setOpen(false);
                                        }}
                                        className={`h-8 rounded-lg text-xs transition flex items-center justify-center cursor-pointer ${
                                            isSelected
                                                ? 'bg-brand-500 text-white font-bold shadow-xs'
                                                : isToday
                                                    ? 'border border-brand-500/40 bg-brand-500/10 text-brand-600 font-semibold hover:bg-brand-500/20'
                                                    : cell.inCurrentMonth
                                                        ? 'text-content-primary hover:bg-surface-secondary font-medium'
                                                        : 'text-content-disabled hover:bg-surface-secondary/60 font-normal'
                                        }`}
                                    >
                                        {cell.day}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Footer Aksi Cepat */}
                        <div className="pt-2 border-t border-stroke-card flex items-center justify-between gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    onChange?.(todayIso);
                                    setOpen(false);
                                }}
                                className="text-xs font-semibold text-brand-600 hover:text-brand-700 hover:underline cursor-pointer"
                            >
                                Hari Ini
                            </button>

                            {value && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        onChange?.('');
                                        setOpen(false);
                                    }}
                                    className="text-xs font-medium text-content-tertiary hover:text-content-negative hover:underline cursor-pointer"
                                >
                                    Hapus
                                </button>
                            )}
                        </div>
                    </div>,
                    document.body
                )}
        </div>
    );
}
