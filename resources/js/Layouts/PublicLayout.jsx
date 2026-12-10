import React, { useEffect, useRef, useState } from 'react';
import { Head } from '@inertiajs/react';
import { IconArrowsMoveVertical } from '@tabler/icons-react';
import Navbar from '@/Components/Navbar';
import Footer from '@/Components/Footer';
import { ScrollProgressBar } from '@/Components/Public/ScrollReveal';

export default function PublicLayout({
    children,
    title = 'SMK PGRI Gumelar',
    transparentNavbar = false,
    hideNavbar = false,
}) {
    const [isScrolling, setIsScrolling] = useState(false);
    const isScrollingRef = useRef(false);
    const isDraggingRef = useRef(false);
    const indicatorRef = useRef(null);
    const scrollTimeoutRef = useRef(null);

    useEffect(() => {
        document.documentElement.classList.add('public-hide-scrollbar');

        const updateIndicatorPosition = () => {
            if (!indicatorRef.current) return;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
            indicatorRef.current.style.top = `${10 + progress * 80}%`;
        };

        const scheduleHide = () => {
            if (scrollTimeoutRef.current) {
                clearTimeout(scrollTimeoutRef.current);
            }
            scrollTimeoutRef.current = setTimeout(() => {
                if (!isDraggingRef.current) {
                    isScrollingRef.current = false;
                    setIsScrolling(false);
                }
            }, 600);
        };

        const handleScroll = () => {
            updateIndicatorPosition();

            if (!isScrollingRef.current) {
                isScrollingRef.current = true;
                setIsScrolling(true);
            }
            scheduleHide();
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => {
            document.documentElement.classList.remove('public-hide-scrollbar');
            window.removeEventListener('scroll', handleScroll);
            if (scrollTimeoutRef.current) {
                clearTimeout(scrollTimeoutRef.current);
            }
        };
    }, []);

    const handleIndicatorPointerDown = (e) => {
        e.preventDefault();
        isDraggingRef.current = true;
        isScrollingRef.current = true;
        setIsScrolling(true);
        if (scrollTimeoutRef.current) {
            clearTimeout(scrollTimeoutRef.current);
        }

        const scrollByClientY = (clientY) => {
            const minTop = window.innerHeight * 0.1;
            const maxTop = window.innerHeight * 0.9;
            const ratio = Math.min(1, Math.max(0, (clientY - minTop) / (maxTop - minTop)));
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            window.scrollTo({ top: ratio * docHeight, behavior: 'auto' });
        };

        scrollByClientY(e.clientY);

        const handlePointerMove = (moveEvt) => {
            scrollByClientY(moveEvt.clientY);
        };

        const handlePointerUp = () => {
            isDraggingRef.current = false;
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerup', handlePointerUp);
            scrollTimeoutRef.current = setTimeout(() => {
                isScrollingRef.current = false;
                setIsScrolling(false);
            }, 600);
        };

        window.addEventListener('pointermove', handlePointerMove);
        window.addEventListener('pointerup', handlePointerUp);
    };

    return (
        <div className="min-h-screen flex flex-col overflow-x-clip bg-pub-surface text-content-primary antialiased font-body selection:bg-pub-primary selection:text-white">
            <ScrollProgressBar />
            <Head>
                <title>{title ? `${title} - SMK PGRI Gumelar` : 'SMK PGRI Gumelar'}</title>
                <meta
                    name="description"
                    content="Website resmi SMK PGRI Gumelar Banyumas. Pusat informasi SPMB/PPDB, program keahlian, Teaching Factory, bursa kerja, dan tracer study."
                />
            </Head>

            {/* Header & Navigasi */}
            {!hideNavbar && <Navbar transparent={transparentNavbar} />}

            {/* Konten Dinamis Halaman Publik */}
            <main className="flex-grow">
                {children}
            </main>

            {/* Footer Sekolah */}
            <Footer />

            {/* Ikon Kecil Indikator Scroll Nempel di Tepi Kanan (instan 60fps, bisa digeser, hilang saat berhenti) */}
            <div
                ref={indicatorRef}
                aria-hidden="true"
                onPointerDown={handleIndicatorPointerDown}
                style={{ top: '10%' }}
                className={`fixed right-0 z-40 -translate-y-1/2 touch-none select-none cursor-grab active:cursor-grabbing transition-[opacity,transform] duration-150 ease-out ${
                    isScrolling ? 'opacity-100 translate-x-0 pointer-events-auto' : 'opacity-0 translate-x-full pointer-events-none'
                }`}
            >
                <div className="w-5 h-8 rounded-l-full bg-slate-900/70 backdrop-blur-md text-white border border-r-0 border-white/25 shadow-md flex items-center justify-center pl-0.5">
                    <IconArrowsMoveVertical size={13} stroke={2.2} />
                </div>
            </div>
        </div>
    );
}
