import React, { useState, useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useSmoothScroll } from './SmoothScrollProvider';

interface NavbarProps {
  activeSection?: string;
  onNavigate?: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { id: 'home', label: 'Home', isDirectPdf: false },
  { id: 'about', label: 'About', isDirectPdf: false },
  { id: 'work', label: 'Work', isDirectPdf: false },
  { id: 'resume', label: 'Resume', isDirectPdf: true },
];

export const Navbar: React.FC<NavbarProps> = ({ activeSection = 'home', onNavigate }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [currentSection, setCurrentSection] = useState(activeSection);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const isScrolledRef = useRef(false);
  const { lenis } = useSmoothScroll();

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      const scrolled = y > 100;
      if (scrolled !== isScrolledRef.current) {
        isScrolledRef.current = scrolled;
        setIsScrolled(scrolled);
      }

      if (progressBarRef.current) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(Math.max(y / docHeight, 0), 1) : 0;
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Automatically sync active nav link with currently visible section
  useEffect(() => {
    const sectionIds = ['home', 'about', 'work', 'side-projects', 'explorations', 'certifications', 'career'];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            if (id === 'home') setCurrentSection('home');
            else if (id === 'about') setCurrentSection('about');
            else setCurrentSection('work');
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleLinkClick = (e: React.MouseEvent, sectionId: string) => {
    e.preventDefault();
    setCurrentSection(sectionId);

    if (onNavigate) {
      onNavigate(sectionId);
      return;
    }

    const target = document.getElementById(sectionId);
    if (target) {
      if (lenis) {
        lenis.scrollTo(target, { duration: 1.25 });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-center pt-4 md:pt-6 px-4 transition-all duration-300 pointer-events-none">
      {/* Ultra-thin top page scroll progress bar (DOM-ref driven, zero React re-renders) */}
      <div className="fixed top-0 left-0 right-0 h-[2px] bg-transparent pointer-events-none z-50">
        <div
          ref={progressBarRef}
          className="h-full accent-gradient origin-left will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      <nav
        className={`pointer-events-auto inline-flex items-center rounded-full backdrop-blur-md border border-white/10 bg-surface/85 px-2 py-2 transition-all duration-300 ${
          isScrolled ? 'shadow-lg shadow-black/50 border-white/20 bg-surface/95' : ''
        }`}
      >
        {/* 1. Logo */}
        <a
          href="#home"
          onClick={(e) => handleLinkClick(e, 'home')}
          data-magnetic
          className="group relative flex items-center justify-center rounded-full p-[1.5px] transition-transform duration-300 hover:scale-110"
          aria-label="Home"
        >
          <div className="absolute inset-0 rounded-full accent-gradient transition-all duration-500 group-hover:rotate-180" />
          <div className="relative w-9 h-9 rounded-full bg-bg flex items-center justify-center">
            <span className="text-[14px] font-heroSignature italic text-text-primary tracking-tight">
              LP
            </span>
          </div>
        </a>

        {/* 2. Divider (hidden on mobile) */}
        <div className="hidden sm:block w-px h-5 bg-stroke mx-1.5" />

        {/* 3. Nav Links */}
        <div className="flex items-center space-x-1">
          {NAV_ITEMS.map((item) => {
            const isActive = currentSection === item.id;
            return (
              <a
                key={item.id}
                href={item.isDirectPdf ? '/Curriculum Vitae M. Luthfi P.pdf' : `#${item.id}`}
                target={item.isDirectPdf ? '_blank' : undefined}
                rel={item.isDirectPdf ? 'noopener noreferrer' : undefined}
                onClick={(e) => {
                  if (!item.isDirectPdf) {
                    handleLinkClick(e, item.id);
                  }
                }}
                className={`text-xs sm:text-sm rounded-full px-3 sm:px-4 py-1.5 sm:py-2 transition-all duration-200 font-medium ${
                  isActive
                    ? 'text-text-primary bg-stroke/60 shadow-inner'
                    : 'text-muted hover:text-text-primary hover:bg-stroke/40'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </div>

        {/* 4. Divider */}
        <div className="w-px h-5 bg-stroke mx-1.5" />

        {/* 5. "Say hi" button with hover accent gradient border ring */}
        <a
          href="mailto:luthfipratama1012@gmail.com"
          data-cursor="EMAIL"
          data-magnetic
          className="group relative inline-flex items-center rounded-full p-[1px] text-xs sm:text-sm font-medium transition-transform duration-200 hover:scale-105"
        >
          {/* Animated gradient border behind on hover */}
          <span className="absolute -inset-[2px] rounded-full accent-gradient opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-[1px]" />
          <span className="absolute -inset-[1px] rounded-full accent-gradient opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Inner Content */}
          <span className="relative inline-flex items-center gap-1 rounded-full bg-surface px-3 sm:px-4 py-1.5 sm:py-2 text-text-primary transition-colors group-hover:bg-bg">
            Say hi
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </a>
      </nav>
    </header>
  );
};
