import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export const CustomCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const [label, setLabel] = useState<string>('');
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [isPointerHover, setIsPointerHover] = useState<boolean>(false);

  useEffect(() => {
    // Only enable on desktop fine-pointer devices without reduced motion
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || isReducedMotion) return;

    const dot = dotRef.current;
    const pill = pillRef.current;
    if (!dot || !pill) return;

    const xDot = gsap.quickTo(dot, 'x', { duration: 0.14, ease: 'power3.out' });
    const yDot = gsap.quickTo(dot, 'y', { duration: 0.14, ease: 'power3.out' });
    const xPill = gsap.quickTo(pill, 'x', { duration: 0.32, ease: 'power3.out' });
    const yPill = gsap.quickTo(pill, 'y', { duration: 0.32, ease: 'power3.out' });

    let activeMagneticEl: HTMLElement | null = null;
    let visibleFlag = false;
    let pointerFlag = false;
    let labelFlag = '';

    const resetMagnetic = (el: HTMLElement | null) => {
      if (!el) return;
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.45,
        ease: 'elastic.out(1, 0.5)',
        overwrite: 'auto',
      });
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!visibleFlag) {
        visibleFlag = true;
        setIsVisible(true);
      }
      xDot(e.clientX);
      yDot(e.clientY);
      xPill(e.clientX);
      yPill(e.clientY);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      // 1. Contextual cursor label ([data-cursor])
      const cursorHost = target.closest<HTMLElement>('[data-cursor]');
      const nextLabel = cursorHost?.getAttribute('data-cursor') || '';
      if (nextLabel !== labelFlag) {
        labelFlag = nextLabel;
        setLabel(nextLabel);
      }

      // 2. Interactive pointer state
      const interactive = Boolean(target.closest('a, button, [role="button"], [data-cursor]'));
      if (interactive !== pointerFlag) {
        pointerFlag = interactive;
        setIsPointerHover(interactive);
      }

      // 3. Subtle magnetic pull on [data-magnetic] CTAs
      const magEl = target.closest<HTMLElement>('[data-magnetic]');
      if (magEl !== activeMagneticEl) {
        resetMagnetic(activeMagneticEl);
        activeMagneticEl = magEl;
      }

      if (magEl) {
        const rect = magEl.getBoundingClientRect();
        const relX = e.clientX - (rect.left + rect.width / 2);
        const relY = e.clientY - (rect.top + rect.height / 2);
        const strength = 0.22;
        gsap.to(magEl, {
          x: Math.max(-14, Math.min(14, relX * strength)),
          y: Math.max(-10, Math.min(10, relY * strength)),
          duration: 0.28,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
    };

    const handleMouseLeave = () => {
      visibleFlag = false;
      pointerFlag = false;
      labelFlag = '';
      setIsVisible(false);
      setLabel('');
      setIsPointerHover(false);
      resetMagnetic(activeMagneticEl);
      activeMagneticEl = null;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      resetMagnetic(activeMagneticEl);
    };
  }, []);

  return (
    <>
      {/* Precision Inner Dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className={`fixed top-0 left-0 z-[9998] pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#89AACC] transition-opacity duration-200 hidden lg:block ${
          isVisible && !label ? 'opacity-90' : 'opacity-0'
        }`}
        style={{
          width: isPointerHover ? 6 : 5,
          height: isPointerHover ? 6 : 5,
          boxShadow: '0 0 10px rgba(137, 170, 204, 0.7)',
        }}
      />

      {/* Trailing Ring / Contextual Pill */}
      <div
        ref={pillRef}
        aria-hidden="true"
        className={`fixed top-0 left-0 z-[9998] pointer-events-none -translate-x-1/2 -translate-y-1/2 hidden lg:flex items-center justify-center rounded-full border transition-[width,height,background-color,border-color,opacity] duration-300 ease-out ${
          isVisible ? 'opacity-100' : 'opacity-0'
        } ${
          label
            ? 'h-9 px-4 bg-[#0a0a0f]/85 border-[#89AACC]/50 backdrop-blur-md shadow-[0_0_24px_rgba(137,170,204,0.22)]'
            : isPointerHover
              ? 'w-11 h-11 bg-[#89AACC]/10 border-[#89AACC]/45'
              : 'w-7 h-7 bg-transparent border-white/25'
        }`}
      >
        {label && (
          <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-white font-semibold whitespace-nowrap">
            {label}
          </span>
        )}
      </div>
    </>
  );
};
