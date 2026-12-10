import React, { useEffect, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    IconArrowRight,
    IconChevronDown,
    IconMenu2,
    IconSchool,
    IconX,
} from '@tabler/icons-react';

export default function Navbar({
    transparent = false,
    preview = false,
    previewPath = null,
    previewMobile = false,
}) {
    const previewDesktop = preview && !previewMobile;
    const { url } = usePage();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [openDropdown, setOpenDropdown] = useState(null);
    const [openDesktopDropdown, setOpenDesktopDropdown] = useState(null);
    const [scrolled, setScrolled] = useState(false);
    const [logoFailed, setLogoFailed] = useState(false);

    const desktopNavRef = useRef(null);
    const closeTimerRef = useRef(null);

    const currentUrl = previewPath ?? url;

    useEffect(() => {
        if (preview) {
            setScrolled(false);
            return undefined;
        }
        const handleScroll = () => setScrolled(window.scrollY > 24);
        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [preview]);

    // Tutup dropdown otomatis saat berpindah halaman Inertia
    useEffect(() => {
        setOpenDesktopDropdown(null);
        setMobileMenuOpen(false);
    }, [currentUrl]);

    // Tutup dropdown desktop saat klik di luar atau menekan Escape
    useEffect(() => {
        if (!openDesktopDropdown) return undefined;

        const handleClickOutside = (event) => {
            if (desktopNavRef.current && !desktopNavRef.current.contains(event.target)) {
                setOpenDesktopDropdown(null);
            }
        };
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setOpenDesktopDropdown(null);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [openDesktopDropdown]);

    useEffect(() => {
        return () => {
            if (closeTimerRef.current) {
                clearTimeout(closeTimerRef.current);
            }
        };
    }, []);

    const handleDesktopMouseEnter = (label) => {
        if (preview) return;
        if (closeTimerRef.current) {
            clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
        }
        setOpenDesktopDropdown(label);
    };

    const handleDesktopMouseLeave = () => {
        if (preview) return;
        if (closeTimerRef.current) {
            clearTimeout(closeTimerRef.current);
        }
        // Grace period 130ms agar gerakan kursor diagonal menuju sub-menu tetap mulus
        closeTimerRef.current = setTimeout(() => {
            setOpenDesktopDropdown(null);
        }, 130);
    };

    const handleDesktopToggle = (label) => {
        if (preview) return;
        if (closeTimerRef.current) {
            clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
        }
        setOpenDesktopDropdown((prev) => (prev === label ? null : label));
    };

    const isTransparent = transparent && !scrolled && !mobileMenuOpen;

    const toggleDropdown = (name) => {
        setOpenDropdown(openDropdown === name ? null : name);
    };

    const isCurrent = (path) => {
        if (path === '/') {
            return currentUrl === '/' || currentUrl.startsWith('/?');
        }
        return (
            currentUrl === path ||
            currentUrl.startsWith(`${path}/`) ||
            currentUrl.startsWith(`${path}?`)
        );
    };

    const navItems = [
        { label: 'Beranda', href: '/' },
        {
            label: 'Profil',
            dropdown: [
                { label: 'Tentang Sekolah', href: '/profil/tentang' },
                { label: 'Sejarah Sekolah', href: '/profil/sejarah' },
                { label: 'Struktur Organisasi', href: '/profil/struktur' },
                { label: 'Guru & Tenaga Pengajar', href: '/profil/guru' },
                { label: 'Sarana & Prasarana', href: '/profil/sarpras' },
            ],
        },
        { label: 'SPMB', href: '/spmb' },
        {
            label: 'Akademik',
            dropdown: [
                { label: 'Program Keahlian', href: '/jurusan' },
                { label: 'Mata Pelajaran Pilihan', href: '/mapel-pilihan' },
                { label: 'Ekstrakurikuler & Kokurikuler', href: '/ekstrakurikuler' },
                { label: 'Berita & Pengumuman', href: '/berita' },
                { label: 'Kalender Akademik', href: '/kalender' },
                { label: 'Pusat Unduhan', href: '/unduhan' },
            ],
        },
        {
            label: 'TEFA & Karya',
            dropdown: [
                { label: 'Teaching Factory (TEFA)', href: '/tefa' },
                { label: 'Karya Siswa', href: '/karya' },
            ],
        },
        {
            label: 'Karier & Alumni',
            dropdown: [
                { label: 'Bursa Kerja Khusus (BKK)', href: '/bkk' },
                { label: 'Tracer Study', href: '/tracer-study' },
            ],
        },
    ];

    return (
        <header
            className={`w-full z-30 transition-all duration-200 ${
                preview
                    ? transparent
                        ? 'absolute top-0 inset-x-0'
                        : 'relative'
                    : transparent
                        ? 'fixed top-0 inset-x-0 z-50'
                        : 'sticky top-0 z-50'
            } ${
                isTransparent
                    ? 'bg-transparent text-white'
                    : 'bg-white/95 backdrop-blur-md border-b border-stroke-card text-content-primary shadow-xs'
            }`}
        >
            <div className={`max-w-screen-2xl mx-auto px-4 ${previewMobile ? '' : 'sm:px-6 lg:px-10'}`}>
                <div className={`flex justify-between items-center gap-2 ${previewMobile ? 'h-16' : 'h-20'}`}>
                    {/* Brand Logo & Nama Sekolah */}
                    <Link
                        href="/"
                        className={`flex items-center group min-w-0 ${
                            previewMobile ? 'gap-2 flex-1' : 'gap-2.5 sm:gap-3 lg:shrink-0'
                        }`}
                    >
                        <div className={`${previewMobile ? 'w-9 h-9' : 'w-10 h-10'} rounded-xl flex items-center justify-center overflow-hidden shrink-0 transition-transform duration-200 group-hover:scale-[1.04]`}>
                            {!logoFailed ? (
                                <img
                                    src="/images/logo-pgri.png"
                                    alt="Logo SMK PGRI Gumelar"
                                    className="w-full h-full object-contain"
                                    onError={() => setLogoFailed(true)}
                                />
                            ) : (
                                <div className={`${previewMobile ? 'w-9 h-9' : 'w-10 h-10'} rounded-xl bg-pub-primary text-white flex items-center justify-center`}>
                                    <IconSchool size={previewMobile ? 20 : 22} stroke={1.8} />
                                </div>
                            )}
                        </div>
                        <div className="flex flex-col min-w-0">
                            <span
                                className={`font-heading font-bold text-sm leading-tight tracking-tight truncate transition-colors ${
                                    previewMobile ? '' : 'xl:text-lg sm:whitespace-nowrap'
                                } ${
                                    isTransparent
                                        ? 'text-white group-hover:text-white/95'
                                        : 'text-content-primary group-hover:text-pub-primary'
                                }`}
                            >
                                SMK PGRI Gumelar
                            </span>
                            <span
                                className={`font-heading text-[10px] font-normal leading-tight truncate transition-colors ${
                                    previewMobile ? '' : 'sm:text-[11px] xl:text-xs sm:whitespace-nowrap'
                                } ${
                                    isTransparent ? 'text-white/80' : 'text-content-secondary'
                                }`}
                            >
                                YPLP DM PGRI JT Cabang Banyumas
                            </span>
                        </div>
                    </Link>

                    {/* Navigasi Desktop */}
                    <nav
                        ref={desktopNavRef}
                        className={`${previewDesktop ? 'flex' : previewMobile ? 'hidden' : 'hidden lg:flex'} items-center gap-0.5 xl:gap-1 font-heading shrink-0`}
                    >
                        {navItems.map((item, idx) => {
                            if (!item.dropdown) {
                                const active = isCurrent(item.href);
                                return (
                                    <Link
                                        key={idx}
                                        href={item.href}
                                        className={`px-3 xl:px-3.5 py-2 text-xs xl:text-sm rounded-lg whitespace-nowrap transition-all duration-150 ${
                                            isTransparent
                                                ? active
                                                    ? 'text-white font-semibold drop-shadow-[0_0_10px_rgba(255,255,255,0.6)]'
                                                    : 'text-white/90 hover:text-white font-medium'
                                                : active
                                                    ? 'text-pub-primary font-semibold'
                                                    : 'text-content-secondary hover:text-pub-primary font-medium'
                                        }`}
                                    >
                                        {item.label}
                                    </Link>
                                );
                            }

                            const isDropdownActive = item.dropdown.some((sub) => isCurrent(sub.href));
                            const isOpen = openDesktopDropdown === item.label;

                            return (
                                <div
                                    key={idx}
                                    className="relative"
                                    onMouseEnter={() => handleDesktopMouseEnter(item.label)}
                                    onMouseLeave={handleDesktopMouseLeave}
                                >
                                    <button
                                        type="button"
                                        aria-haspopup="true"
                                        aria-expanded={isOpen}
                                        onClick={() => handleDesktopToggle(item.label)}
                                        className={`flex items-center gap-1 px-3 xl:px-3.5 py-2 text-xs xl:text-sm rounded-lg whitespace-nowrap transition-all duration-150 cursor-pointer ${
                                            isTransparent
                                                ? isDropdownActive || isOpen
                                                    ? 'text-white font-semibold'
                                                    : 'text-white/90 hover:text-white font-medium'
                                                : isDropdownActive || isOpen
                                                    ? 'text-pub-primary font-semibold'
                                                    : 'text-content-secondary hover:text-pub-primary font-medium'
                                        }`}
                                    >
                                        <span>{item.label}</span>
                                        <IconChevronDown
                                            size={14}
                                            className={`transition-transform duration-200 shrink-0 ${
                                                isOpen ? 'rotate-180' : ''
                                            } ${
                                                isTransparent
                                                    ? isOpen || isDropdownActive
                                                        ? 'text-white'
                                                        : 'text-white/80'
                                                    : isOpen || isDropdownActive
                                                        ? 'text-pub-primary'
                                                        : 'text-content-tertiary'
                                            }`}
                                        />
                                    </button>

                                    {/* Dropdown Menu Desktop - Hybrid hover + click + auto-close on navigate */}
                                    <div
                                        className={`absolute top-full pt-2 w-64 z-50 transition-all duration-150 ${
                                            idx >= 3 ? 'right-0' : 'left-0'
                                        } ${
                                            isOpen
                                                ? 'opacity-100 visible translate-y-0 pointer-events-auto'
                                                : 'opacity-0 invisible translate-y-1.5 pointer-events-none'
                                        }`}
                                    >
                                        <div className="bg-surface-primary rounded-2xl shadow-xl border border-stroke-card p-2 space-y-1">
                                            {item.dropdown.map((sub, sIdx) => {
                                                const subActive = isCurrent(sub.href);
                                                return (
                                                    <Link
                                                        key={sIdx}
                                                        href={sub.href}
                                                        onClick={() => setOpenDesktopDropdown(null)}
                                                        className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm transition-all duration-150 ${
                                                            subActive
                                                                ? 'bg-pub-soft text-pub-primary font-semibold'
                                                                : 'text-content-primary font-medium hover:bg-pub-muted hover:text-pub-primary hover:pl-4'
                                                        }`}
                                                    >
                                                        <span>{sub.label}</span>
                                                        {subActive && (
                                                            <span className="w-1.5 h-1.5 rounded-full bg-pub-primary shrink-0" />
                                                        )}
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </nav>

                    {/* Tombol CTA Pill Desktop */}
                    <div className={`${previewDesktop ? 'flex' : previewMobile ? 'hidden' : 'hidden lg:flex'} items-center gap-3 shrink-0`}>
                        <Link
                            href="/spmb/daftar"
                            className="group inline-flex items-center gap-2 pl-4 pr-1.5 py-1 xl:gap-2.5 xl:pl-5 xl:pr-2 xl:py-1.5 rounded-full bg-[#4F6BED] hover:bg-[#3D56C9] text-white font-heading text-xs xl:text-sm font-semibold shadow-md shadow-[#4F6BED]/25 hover:shadow-lg hover:shadow-[#4F6BED]/35 active:scale-[0.98] transition-all duration-200 shrink-0 whitespace-nowrap"
                        >
                            <span>Daftar</span>
                            <span className="w-6 h-6 xl:w-7 xl:h-7 rounded-full bg-white text-[#4F6BED] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:translate-x-0.5">
                                <IconArrowRight size={14} stroke={2.4} />
                            </span>
                        </Link>
                    </div>

                    {/* Hamburger Button Mobile */}
                    <div className={`${previewDesktop ? 'hidden' : previewMobile ? 'flex' : 'flex lg:hidden'} items-center ${previewMobile ? 'gap-1.5' : 'gap-1.5 sm:gap-2'} shrink-0`}>
                        <Link
                            href="/spmb/daftar"
                            className={`inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full bg-[#4F6DF5] hover:bg-[#3D56C9] text-white font-heading text-xs font-medium shadow-xs transition-colors whitespace-nowrap ${
                                previewMobile ? '' : 'sm:pl-3.5'
                            }`}
                        >
                            <span>Daftar</span>
                            <span className="w-5 h-5 rounded-full bg-white text-[#4F6DF5] flex items-center justify-center shrink-0">
                                <IconArrowRight size={12} stroke={2.4} />
                            </span>
                        </Link>
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className={`p-2 rounded-xl transition cursor-pointer ${
                                isTransparent
                                    ? 'text-white hover:bg-white/15'
                                    : 'text-content-primary hover:text-pub-primary hover:bg-pub-muted'
                            }`}
                            aria-label="Toggle Menu"
                        >
                            {mobileMenuOpen ? <IconX size={24} /> : <IconMenu2 size={24} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Menu Navigasi Mobile */}
            {mobileMenuOpen && (
                <div className="lg:hidden border-t border-stroke-card bg-surface-primary text-content-primary px-4 pt-3 pb-6 max-h-[calc(100vh-5rem)] overflow-y-auto font-heading">
                    <div className="space-y-1">
                        {navItems.map((item, idx) => {
                            if (!item.dropdown) {
                                return (
                                    <Link
                                        key={idx}
                                        href={item.href}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={`block px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                                            isCurrent(item.href)
                                                ? 'bg-pub-soft text-pub-primary'
                                                : 'text-content-primary hover:bg-pub-muted'
                                        }`}
                                    >
                                        {item.label}
                                    </Link>
                                );
                            }

                            const isOpen = openDropdown === item.label;

                            return (
                                <div key={idx} className="border-b border-stroke-card py-1">
                                    <button
                                        type="button"
                                        onClick={() => toggleDropdown(item.label)}
                                        className="w-full flex items-center justify-between px-3 py-2 text-sm font-semibold text-content-primary cursor-pointer"
                                    >
                                        <span>{item.label}</span>
                                        <IconChevronDown
                                            size={18}
                                            className={`transition-transform ${isOpen ? 'rotate-180 text-pub-primary' : 'text-content-tertiary'}`}
                                        />
                                    </button>

                                    {isOpen && (
                                        <div className="pl-4 pr-2 py-1 space-y-1 bg-pub-muted rounded-xl mt-1">
                                            {item.dropdown.map((sub, sIdx) => (
                                                <Link
                                                    key={sIdx}
                                                    href={sub.href}
                                                    onClick={() => setMobileMenuOpen(false)}
                                                    className={`block px-3 py-2 rounded-lg text-xs transition-colors ${
                                                        isCurrent(sub.href)
                                                            ? 'text-pub-primary font-semibold bg-surface-primary shadow-xs'
                                                            : 'text-content-secondary font-medium hover:text-pub-primary'
                                                    }`}
                                                >
                                                    {sub.label}
                                                </Link>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-5 pt-4 border-t border-stroke-card flex flex-col gap-2">
                        <Link
                            href="/spmb/daftar"
                            onClick={() => setMobileMenuOpen(false)}
                            className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-pub-primary hover:bg-pub-hover text-white font-medium rounded-full shadow-md text-sm transition-colors"
                        >
                            <span>Daftar SPMB Online</span>
                            <IconArrowRight size={16} />
                        </Link>
                    </div>
                </div>
            )}
        </header>
    );
}
