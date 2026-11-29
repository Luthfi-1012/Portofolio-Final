import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSmoothScroll } from './SmoothScrollProvider';

gsap.registerPlugin(ScrollTrigger);

const ROLES = ["Developer", "PM", "Web3", "Leader"];
const HERO_VIDEO_URL = "/cosmic-vortex.mp4";

interface HeroProps {
  isRevealed?: boolean;
}

export const Hero: React.FC<HeroProps> = ({ isRevealed = true }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const [roleIndex, setRoleIndex] = useState<number>(0);
  const { lenis } = useSmoothScroll();

  // Play local MP4 video only while Hero is in viewport to save GPU/decoder load
  useEffect(() => {
    const video = videoRef.current;
    const section = heroRef.current;
    if (!video || !section) return;

    video.muted = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Cycle role every 2.2 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % ROLES.length);
    }, 2200);

    return () => clearInterval(interval);
  }, []);

  // 1. Choreographed Entrance Timeline — triggers right when LoadingScreen curtain splits
  useEffect(() => {
    if (!isRevealed) return;
    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (isReducedMotion) {
        gsap.set(['.name-reveal', '.blur-in'], { opacity: 1, y: 0, filter: 'none' });
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.fromTo(
        '.hero-bg-media',
        { scale: 1.08, opacity: 0.5 },
        { scale: 1, opacity: 1, duration: 1.4, ease: 'power2.out' },
        0
      );

      tl.fromTo(
        '.name-reveal',
        { opacity: 0, y: 42, filter: 'blur(8px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.15 },
        0.15
      );

      tl.fromTo(
        '.blur-in',
        { opacity: 0, y: 20, filter: 'blur(6px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, stagger: 0.1 },
        0.35
      );
    }, heroRef);

    return () => ctx.revert();
  }, [isRevealed]);

  // 2. Subtle Scroll Exit Parallax
  useEffect(() => {
    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isReducedMotion || !heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to('.hero-content-wrapper', {
        yPercent: -18,
        opacity: 0.35,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });

      gsap.to('.hero-bg-media', {
        scale: 1.06,
        yPercent: 6,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const handleSeeWorks = (e: React.MouseEvent) => {
    e.preventDefault();
    const target = document.getElementById('work');
    if (target) {
      if (lenis) {
        lenis.scrollTo(target, { duration: 1.3 });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative w-full min-h-screen flex flex-col justify-center items-center overflow-hidden bg-transparent text-center px-6"
    >
      {/* Background Ambient Glow + Local Video */}
      <div className="hero-bg-media absolute inset-0 overflow-hidden pointer-events-none z-0 will-change-transform">
        {/* Subtle radial ambient atmosphere */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-[#89AACC]/10 blur-3xl rounded-full" />

        <video
          ref={videoRef}
          src={HERO_VIDEO_URL}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="absolute inset-0 w-full h-full object-cover object-top opacity-80 mix-blend-screen"
        />
        
        {/* Dark overlay & bottom fade gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/15 to-[#0a0a0f]" />
        <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-[#0a0a0f] via-[#0a0a0f]/80 to-transparent" />
      </div>

      {/* Hero Content (centered, z-10) */}
      <div className="hero-content-wrapper relative z-10 max-w-4xl mx-auto flex flex-col items-center pt-24 md:pt-32 pb-16 will-change-transform">

        {/* Editorial Eyebrow */}
        <span className="blur-in opacity-0 text-[11px] font-mono text-muted/90 uppercase tracking-[0.35em] mb-6">
          COLLECTION &apos;26
        </span>
        
        {/* Name (Signature Instrument Serif Italic) */}
        <h1 className="name-reveal opacity-0 text-6xl md:text-8xl lg:text-9xl font-heroSignature italic leading-[0.9] tracking-tight text-text-primary mb-6 select-none">
          Luthfi Pratama
        </h1>

        {/* Role line */}
        <div className="blur-in opacity-0 text-lg md:text-2xl text-text-primary/90 font-light mb-6">
          <span>A </span>
          <span
            key={roleIndex}
            className="font-heroSignature italic text-2xl md:text-3xl text-text-primary animate-role-fade-in inline-block px-0.5"
          >
            {ROLES[roleIndex]}
          </span>
          <span> based in Jakarta.</span>
        </div>

        {/* Description */}
        <p className="blur-in opacity-0 text-sm md:text-base text-muted max-w-md mb-12 font-normal leading-relaxed">
          Building robust web applications and leading teams to deliver impactful software solutions.
        </p>

        {/* CTA Buttons */}
        <div className="blur-in opacity-0 flex flex-col sm:flex-row items-center gap-4 sm:gap-5">
          
          {/* Button 1: "See Works" */}
          <a
            href="#work"
            onClick={handleSeeWorks}
            data-cursor="WORK"
            data-magnetic
            className="group relative inline-flex items-center justify-center rounded-full p-[1.5px] transition-transform duration-300 hover:scale-105"
          >
            <span className="absolute inset-0 rounded-full accent-gradient opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <span className="relative rounded-full bg-text-primary text-bg font-medium text-sm px-7 py-3.5 transition-colors duration-300 group-hover:bg-bg group-hover:text-text-primary">
              See Works
            </span>
          </a>

          {/* Button 2: "Reach out..." */}
          <a
            href="mailto:luthfipratama1012@gmail.com"
            data-cursor="EMAIL"
            data-magnetic
            className="group relative inline-flex items-center justify-center rounded-full p-[1.5px] transition-transform duration-300 hover:scale-105"
          >
            <span className="absolute inset-0 rounded-full accent-gradient opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <span className="relative rounded-full border-2 border-stroke bg-bg text-text-primary font-medium text-sm px-7 py-3.5 transition-colors duration-300 group-hover:border-transparent">
              Reach out...
            </span>
          </a>

        </div>

      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-3">
        <span className="text-[10px] sm:text-xs text-muted uppercase tracking-[0.2em] font-medium">
          SCROLL
        </span>
        <div className="w-px h-10 bg-stroke/60 relative overflow-hidden">
          <div className="w-full h-1/2 accent-gradient animate-scroll-down" />
        </div>
      </div>
    </section>
  );
};
