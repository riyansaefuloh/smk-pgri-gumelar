import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconCheck, IconChevronDown } from '@tabler/icons-react';

/**
 * Dropdown Select bergaya modern CMS (menggantikan native <select>).
 * Menggunakan Portal agar menu dropdown tidak terpotong oleh overflow-hidden pada card atau drawer.
 */
export default function CmsSelect({
    id,
    value = '',
    onChange,
    options = [],
    placeholder = 'Pilih...',
    ariaLabel,
    disabled = false,
    hasError = false,
    prefixIcon = null,
    menuAlign = 'left',
    size = 'md',
    className = '',
}) {
    const [open, setOpen] = useState(false);
    const [menuPos, setMenuPos] = useState({ top: 0, bottom: 0, openUp: false, left: 0, right: 0, width: 0 });
    const triggerRef = useRef(null);
    const menuRef = useRef(null);

    const normalizedOptions = useMemo(
        () =>
            options.map((opt) =>
                typeof opt === 'object' && opt !== null
                    ? { value: String(opt.value ?? ''), label: String(opt.label ?? opt.value ?? '') }
                    : { value: String(opt), label: String(opt) }
            ),
        [options]
    );

    const selectedOption = useMemo(
        () => normalizedOptions.find((opt) => opt.value === String(value ?? '')),
        [normalizedOptions, value]
    );

    const updatePosition = () => {
        if (!triggerRef.current) return;
        const rect = triggerRef.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        const openUp = spaceBelow < 180 && rect.top > spaceBelow;
        setMenuPos({
            top: rect.bottom + 6,
            bottom: window.innerHeight - rect.top + 6,
            openUp,
            left: rect.left,
            right: window.innerWidth - rect.right,
            width: rect.width,
        });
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
        if (!open) {
            return undefined;
        }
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

    const borderCls = hasError
        ? 'border-negative-600 focus:border-negative-600 focus:ring-2 focus:ring-negative-500/15'
        : open
            ? 'border-brand-500 ring-2 ring-brand-500/15'
            : 'border-stroke-input hover:border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15';

    const sizeCls = size === 'sm' ? 'h-8 px-2.5 text-sm' : 'h-10 px-3 text-sm';

    return (
        <div className={`relative ${className}`}>
            <button
                ref={triggerRef}
                id={id}
                type="button"
                disabled={disabled}
                aria-label={ariaLabel}
                aria-haspopup="listbox"
                aria-expanded={open}
                onClick={() => !disabled && setOpen((prev) => !prev)}
                className={`w-full ${sizeCls} rounded-md border bg-surface-primary shadow-xs transition flex items-center justify-between gap-2 text-left focus:outline-none disabled:bg-surface-secondary disabled:text-content-disabled disabled:cursor-not-allowed ${borderCls}`}
            >
                <span className="flex items-center gap-2 min-w-0 flex-1">
                    {prefixIcon && (
                        <span className="text-content-tertiary shrink-0 flex items-center">
                            {prefixIcon}
                        </span>
                    )}
                    <span
                        className={`truncate ${
                            selectedOption ? 'text-content-primary font-medium' : 'text-content-disabled'
                        }`}
                    >
                        {selectedOption ? selectedOption.label : placeholder}
                    </span>
                </span>
                <IconChevronDown
                    size={16}
                    className={`text-content-tertiary shrink-0 transition-transform duration-150 ${
                        open ? 'rotate-180 text-brand-500' : ''
                    }`}
                />
            </button>

            {open &&
                !disabled &&
                createPortal(
                    <div
                        ref={menuRef}
                        role="listbox"
                        style={{
                            position: 'fixed',
                            ...(menuPos.openUp
                                ? { bottom: `${menuPos.bottom}px` }
                                : { top: `${menuPos.top}px` }),
                            ...(menuAlign === 'right'
                                ? { right: `${menuPos.right}px` }
                                : { left: `${menuPos.left}px` }),
                            minWidth: `${menuPos.width}px`,
                        }}
                        className="z-[100] w-max max-w-[min(22rem,90vw)] max-h-60 overflow-y-auto rounded-xl border border-stroke-card bg-surface-primary shadow-xl p-1.5 space-y-0.5"
                    >
                        {normalizedOptions.length === 0 ? (
                            <div className="px-3 py-2 text-xs text-content-tertiary">
                                Tidak ada pilihan tersedia.
                            </div>
                        ) : (
                            normalizedOptions.map((opt) => {
                                const isSelected = opt.value === String(value ?? '');
                                return (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        role="option"
                                        aria-selected={isSelected}
                                        onClick={() => {
                                            onChange?.(opt.value);
                                            setOpen(false);
                                        }}
                                        className={`w-full px-3 py-2 rounded-lg text-sm flex items-center justify-between gap-3 text-left transition cursor-pointer ${
                                            isSelected
                                                ? 'bg-brand-500/10 text-brand-600 font-semibold'
                                                : 'text-content-primary hover:bg-surface-secondary font-normal'
                                        }`}
                                    >
                                        <span className="truncate">{opt.label}</span>
                                        {isSelected && (
                                            <IconCheck size={15} className="text-brand-600 shrink-0" />
                                        )}
                                    </button>
                                );
                            })
                        )}
                    </div>,
                    document.body
                )}
        </div>
    );
}
