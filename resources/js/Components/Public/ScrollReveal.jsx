import React, { useEffect, useRef, useState } from 'react';

const EASING = 'cubic-bezier(0.19, 1, 0.22, 1)';

function getInitialStyle(variant, distance) {
    switch (variant) {
        case 'clip-up':
            return {
                opacity: 0,
                transform: `translate3d(0, ${Math.max(distance, 20)}px, 0) skewY(0.6deg)`,
                clipPath: 'inset(0 0 88% 0)',
            };
        case 'curtain-up':
            return {
                opacity: 0,
                transform: 'translate3d(0, 18px, 0) scale(1.025)',
                clipPath: 'inset(88% 0 0 0)',
            };
        case 'curtain-expand':
            return {
                opacity: 0,
                transform: 'scale(0.97)',
                clipPath: 'inset(5% 3% 5% 3% round 24px)',
            };
        case 'tilt-up':
            return {
                opacity: 0,
                transform: `perspective(1000px) translate3d(0, ${Math.max(distance, 22)}px, 0) rotateX(5deg) scale(0.97)`,
            };
        case 'blur-up':
            return {
                opacity: 0,
                filter: 'blur(5px)',
                transform: `translate3d(0, ${distance}px, 0) scale(0.97)`,
            };
        case 'line-y':
            return {
                opacity: 0,
                transform: 'scaleY(0)',
                transformOrigin: 'top center',
            };
        case 'fade-left':
            return {
                opacity: 0,
                transform: `translate3d(${distance}px, 0, 0)`,
            };
        case 'fade-right':
            return {
                opacity: 0,
                transform: `translate3d(-${distance}px, 0, 0)`,
            };
        case 'scale-up':
            return {
                opacity: 0,
                transform: 'translate3d(0, 14px, 0) scale(0.95)',
            };
        case 'fade-in':
            return {
                opacity: 0,
                transform: 'translate3d(0, 0, 0)',
            };
        case 'fade-up':
        default:
            return {
                opacity: 0,
                transform: `translate3d(0, ${distance}px, 0)`,
            };
    }
}

function getVisibleStyle(variant) {
    const base = {
        opacity: 1,
        transform: 'translate3d(0, 0, 0) scale(1)',
    };

    if (variant === 'tilt-up') {
        base.transform = 'perspective(1000px) translate3d(0, 0, 0) rotateX(0deg) scale(1)';
    } else if (variant === 'line-y') {
        base.transform = 'scaleY(1)';
        base.transformOrigin = 'top center';
    } else if (variant === 'clip-up' || variant === 'curtain-up') {
        base.clipPath = 'inset(0 0 0% 0)';
    } else if (variant === 'curtain-expand') {
        base.clipPath = 'inset(0% 0% 0% 0% round 24px)';
    } else if (variant === 'blur-up') {
        base.filter = 'blur(0px)';
    }

    return base;
}

/**
 * Komponen animasi masuk berkarakter (GPU-composited: transform, opacity, clip-path)
 * untuk page-load choreography maupun scroll-triggered reveal di website publik.
 */
export default function ScrollReveal({
    children,
    as: Component = 'div',
    variant = 'fade-up',
    delay = 0,
    duration = 820,
    distance = 18,
    immediate = false,
    hold = false,
    threshold = 0.01,
    className = '',
    style = {},
    ...rest
}) {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (hold) {
            setVisible(false);
            return undefined;
        }

        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (prefersReduced) {
            setVisible(true);
            return undefined;
        }

        let raf1 = null;
        let raf2 = null;

        if (immediate) {
            raf1 = requestAnimationFrame(() => {
                raf2 = requestAnimationFrame(() => setVisible(true));
            });
        }

        const el = ref.current;
        if (!el) {
            setVisible(true);
            return undefined;
        }

        const updateVisibility = () => {
            const rect = el.getBoundingClientRect();
            const vh = window.innerHeight || document.documentElement.clientHeight;

            // Hysteresis: muncul saat masuk viewport, reset hanya jika sudah benar-benar keluar layar
            if (rect.top <= vh - 16 && rect.bottom >= 16) {
                setVisible(true);
            } else if (rect.bottom < -40 || rect.top > vh + 40) {
                setVisible(false);
            }
        };

        if (!immediate) {
            updateVisibility();
        }

        let observer;
        if (typeof IntersectionObserver !== 'undefined') {
            observer = new IntersectionObserver(
                () => {
                    updateVisibility();
                },
                {
                    threshold: [0, 0.05],
                    rootMargin: '40px 0px 40px 0px',
                }
            );
            observer.observe(el);
        }

        let scrollRaf = null;
        const onScroll = () => {
            if (scrollRaf !== null) return;
            scrollRaf = requestAnimationFrame(() => {
                scrollRaf = null;
                updateVisibility();
            });
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });

        return () => {
            if (raf1 !== null) cancelAnimationFrame(raf1);
            if (raf2 !== null) cancelAnimationFrame(raf2);
            if (scrollRaf !== null) cancelAnimationFrame(scrollRaf);
            if (observer) observer.disconnect();
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [immediate, hold]);

    const stateStyle = visible ? getVisibleStyle(variant) : getInitialStyle(variant, distance);

    const animatedStyle = {
        ...stateStyle,
        transitionProperty: 'opacity, transform, clip-path, filter',
        transitionDuration: `${visible ? duration : 360}ms`,
        transitionTimingFunction: EASING,
        transitionDelay: `${visible ? delay : 0}ms`,
        ...style,
    };

    return (
        <Component ref={ref} className={className} style={animatedStyle} {...rest}>
            {children}
        </Component>
    );
}

/**
 * Garis progres scroll tipis di tepi atas layar (100% GPU scaleX).
 */
export function ScrollProgressBar() {
    const barRef = useRef(null);

    useEffect(() => {
        let rafId = null;

        const update = () => {
            rafId = null;
            const el = barRef.current;
            if (!el) return;
            const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
            const docHeight =
                document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;
            el.style.transform = `scaleX(${progress})`;
        };

        const onScroll = () => {
            if (rafId === null) {
                rafId = requestAnimationFrame(update);
            }
        };

        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });

        return () => {
            if (rafId !== null) cancelAnimationFrame(rafId);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, []);

    return (
        <div
            aria-hidden="true"
            className="fixed top-0 left-0 right-0 h-[2.5px] z-50 pointer-events-none bg-transparent"
        >
            <div
                ref={barRef}
                className="h-full w-full origin-left bg-gradient-to-r from-[#4F6DF5] via-[#6B8AFF] to-[#4F6DF5]"
                style={{ transform: 'scaleX(0)' }}
            />
        </div>
    );
}

/**
 * Scroll-linked parallax wrapper (100% GPU translate3d, menghormati reduced-motion).
 */
export function ParallaxBox({ children, speed = 0.14, className = '', style = {} }) {
    const wrapperRef = useRef(null);
    const targetRef = useRef(null);

    useEffect(() => {
        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced) return undefined;

        let rafId = null;

        const update = () => {
            rafId = null;
            const wrapper = wrapperRef.current;
            const target = targetRef.current;
            if (!wrapper || !target) return;

            const rect = wrapper.getBoundingClientRect();
            const vh = window.innerHeight || document.documentElement.clientHeight;
            if (rect.bottom < -120 || rect.top > vh + 120) return;

            const centerOffset = rect.top + rect.height / 2 - vh / 2;
            const translateY = Math.max(-48, Math.min(48, -centerOffset * speed));
            target.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(1.08)`;
        };

        const onScroll = () => {
            if (rafId === null) {
                rafId = requestAnimationFrame(update);
            }
        };

        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });

        return () => {
            if (rafId !== null) cancelAnimationFrame(rafId);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [speed]);

    return (
        <div ref={wrapperRef} className={className} style={style}>
            <div
                ref={targetRef}
                className="w-full h-full will-change-transform"
                style={{ transform: 'translate3d(0, 0, 0) scale(1.08)' }}
            >
                {children}
            </div>
        </div>
    );
}

/**
 * Kartu interaktif 3D tilt yang mengikuti posisi kursor dengan lembut di desktop.
 */
export function TiltCard({ children, maxTilt = 4.5, className = '' }) {
    const cardRef = useRef(null);
    const glareRef = useRef(null);

    const handleMouseMove = (e) => {
        const el = cardRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotateY = (x - 0.5) * (maxTilt * 2);
        const rotateX = (0.5 - y) * (maxTilt * 2);

        el.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translate3d(0, -3px, 0)`;
        el.style.transition = 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)';

        if (glareRef.current) {
            glareRef.current.style.opacity = '1';
            glareRef.current.style.background = `radial-gradient(circle at ${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 60%)`;
        }
    };

    const handleMouseLeave = () => {
        const el = cardRef.current;
        if (el) {
            el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
            el.style.transition = 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)';
        }
        if (glareRef.current) {
            glareRef.current.style.opacity = '0';
        }
    };

    return (
        <div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className={`relative transform-gpu ${className}`}
        >
            {children}
            <div
                ref={glareRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-300 z-20"
            />
        </div>
    );
}

/**
 * Tombol/CTA wrapper dengan efek magnetik halus mengikuti kursor.
 */
export function MagneticWrap({ children, strength = 0.22, className = 'inline-block' }) {
    const ref = useRef(null);

    const handleMouseMove = (e) => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
        el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
        el.style.transition = 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1)';
    };

    const handleMouseLeave = () => {
        const el = ref.current;
        if (!el) return;
        el.style.transform = 'translate3d(0, 0, 0)';
        el.style.transition = 'transform 500ms cubic-bezier(0.34, 1.56, 0.64, 1)';
    };

    return (
        <div
            ref={ref}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className={className}
        >
            {children}
        </div>
    );
}

/**
 * Animasi Split-Word Masked Reveal: memecah teks & span highlight menjadi kata-kata
 * yang naik satu per satu dari balik mask overflow-hidden.
 */
export function SplitTextReveal({
    children,
    immediate = false,
    hold = false,
    baseDelay = 60,
    stagger = 45,
    duration = 850,
    className = '',
}) {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (hold) {
            setVisible(false);
            return undefined;
        }

        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced) {
            setVisible(true);
            return undefined;
        }

        let raf1 = null;
        let raf2 = null;

        if (immediate) {
            raf1 = requestAnimationFrame(() => {
                raf2 = requestAnimationFrame(() => setVisible(true));
            });
        }

        const el = ref.current;
        if (!el) {
            setVisible(true);
            return undefined;
        }

        const updateVisibility = () => {
            const rect = el.getBoundingClientRect();
            const vh = window.innerHeight || document.documentElement.clientHeight;
            if (rect.top <= vh - 16 && rect.bottom >= 16) {
                setVisible(true);
            } else if (rect.bottom < -40 || rect.top > vh + 40) {
                setVisible(false);
            }
        };

        if (!immediate) {
            updateVisibility();
        }

        let observer;
        if (typeof IntersectionObserver !== 'undefined') {
            observer = new IntersectionObserver(
                () => {
                    updateVisibility();
                },
                { threshold: [0, 0.05], rootMargin: '40px 0px 40px 0px' }
            );
            observer.observe(el);
        }

        let scrollRaf = null;
        const onScroll = () => {
            if (scrollRaf !== null) return;
            scrollRaf = requestAnimationFrame(() => {
                scrollRaf = null;
                updateVisibility();
            });
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });

        return () => {
            if (raf1 !== null) cancelAnimationFrame(raf1);
            if (raf2 !== null) cancelAnimationFrame(raf2);
            if (scrollRaf !== null) cancelAnimationFrame(scrollRaf);
            if (observer) observer.disconnect();
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [immediate, hold]);

    let wordCounter = 0;

    const renderNodes = (node, keyPrefix = 'w') => {
        if (node === null || node === undefined || typeof node === 'boolean') return null;

        if (typeof node === 'string' || typeof node === 'number') {
            const tokens = String(node).split(/(\s+)/);
            return tokens.map((token, idx) => {
                if (!token) return null;
                if (/^\s+$/.test(token)) {
                    return <React.Fragment key={`${keyPrefix}-s-${idx}`}>{token}</React.Fragment>;
                }
                const delay = baseDelay + wordCounter * stagger;
                wordCounter += 1;
                return (
                    <span
                        key={`${keyPrefix}-w-${idx}`}
                        className="inline-block overflow-hidden align-baseline py-[0.16em] -my-[0.16em]"
                    >
                        <span
                            className="inline-block will-change-transform"
                            style={{
                                opacity: visible ? 1 : 0,
                                transform: visible
                                    ? 'translate3d(0, 0%, 0)'
                                    : 'translate3d(0, 90%, 0)',
                                transitionProperty: 'opacity, transform',
                                transitionDuration: `${visible ? duration : 340}ms`,
                                transitionTimingFunction: EASING,
                                transitionDelay: `${visible ? delay : 0}ms`,
                            }}
                        >
                            {token}
                        </span>
                    </span>
                );
            });
        }

        if (Array.isArray(node)) {
            return node.map((child, i) => (
                <React.Fragment key={`${keyPrefix}-a-${i}`}>
                    {renderNodes(child, `${keyPrefix}-${i}`)}
                </React.Fragment>
            ));
        }

        if (React.isValidElement(node)) {
            if (node.type === 'br') return node;
            return React.cloneElement(
                node,
                { ...node.props },
                renderNodes(node.props.children, `${keyPrefix}-el`)
            );
        }

        return node;
    };

    return (
        <span ref={ref} className={`block ${className}`}>
            {renderNodes(children)}
        </span>
    );
}

/**
 * Parallax kolom/kartu kontinu saat halaman di-scroll (100% GPU translate3d).
 */
export function ScrollParallaxColumn({ children, speed = 24, className = '' }) {
    const ref = useRef(null);

    useEffect(() => {
        const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced || speed === 0) return undefined;

        let rafId = null;

        const update = () => {
            rafId = null;
            const el = ref.current;
            if (!el) return;
            const rect = el.getBoundingClientRect();
            const vh = window.innerHeight || document.documentElement.clientHeight;
            if (rect.bottom < -120 || rect.top > vh + 120) return;

            // Normalisasi -1..1 terhadap pusat viewport
            const norm = ((rect.top + rect.height / 2) - vh / 2) / vh;
            const offset = Math.max(-40, Math.min(40, norm * speed));
            el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
        };

        const onScroll = () => {
            if (rafId === null) rafId = requestAnimationFrame(update);
        };

        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });

        return () => {
            if (rafId !== null) cancelAnimationFrame(rafId);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [speed]);

    return (
        <div ref={ref} className={`will-change-transform ${className}`}>
            {children}
        </div>
    );
}

/**
 * Kartu dengan spotlight radial lembut mengikuti kursor saat hover.
 */
export function SpotlightCard({ children, className = '', color = 'rgba(79, 109, 245, 0.08)' }) {
    const spotRef = useRef(null);

    const handleMouseMove = (e) => {
        const spot = spotRef.current;
        if (!spot) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        spot.style.opacity = '1';
        spot.style.background = `radial-gradient(420px circle at ${x}px ${y}px, ${color}, transparent 65%)`;
    };

    const handleMouseLeave = () => {
        if (spotRef.current) {
            spotRef.current.style.opacity = '0';
        }
    };

    return (
        <div
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className={`relative ${className}`}
        >
            <div
                ref={spotRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 rounded-2xl opacity-0 transition-opacity duration-300"
            />
            {children}
        </div>
    );
}
