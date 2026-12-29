'use client';

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, Send } from 'lucide-react';
import type { LottieProps } from 'lottie-react';
import styles from './MotionPrimitives.module.css';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

// Load lottie-react v3 strictly client-side with next/dynamic
const DynamicLottie = dynamic<LottieProps<'div'>>(
  () => import('lottie-react').then((mod) => mod.Lottie),
  {
    ssr: false,
    loading: () => <div className={styles.lottieSkeleton} aria-hidden="true" />,
  }
);

/* -------------------------------------------------------------------------- */
/*                                LottiePlayer                                */
/* -------------------------------------------------------------------------- */
interface LottiePlayerProps {
  src: string;
  className?: string;
  loop?: boolean;
  autoplay?: boolean;
  ariaLabel?: string;
}

const jsonCache = new Map<string, object>();

export function LottiePlayer({
  src,
  className = '',
  loop = true,
  autoplay = true,
  ariaLabel,
}: LottiePlayerProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<object | null>(() => jsonCache.get(src) ?? null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let active = true;
    if (jsonCache.has(src)) return;
    fetch(src)
      .then((res) => res.json())
      .then((json: object) => {
        jsonCache.set(src, json);
        if (active) setData(json);
      })
      .catch(() => {
        /* Leave empty container silently */
      });
    return () => {
      active = false;
    };
  }, [src]);

  useEffect(() => {
    const node = hostRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    let isIntersecting = false;
    const syncVisibility = () => {
      setIsVisible(isIntersecting && !document.hidden);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isIntersecting = entry.isIntersecting;
        syncVisibility();
      },
      { threshold: 0 }
    );
    observer.observe(node);
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, []);

  if (!data) {
    return <div ref={hostRef} className={`${styles.lottieSkeleton} ${className}`} aria-hidden="true" />;
  }

  return (
    <div
      ref={hostRef}
      className={className}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={!ariaLabel}
    >
      {isVisible ? (
        <DynamicLottie
          src={data}
          loop={loop}
          autoplay={autoplay}
          style={{ width: '100%', height: '100%' }}
        />
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              useFadeUpOnce                                 */
/* -------------------------------------------------------------------------- */
export function useFadeUpOnce<T extends HTMLElement>(
  ref: RefObject<T | null>,
  opts?: { y?: number; duration?: number; threshold?: number }
) {
  const y = opts?.y ?? 26;
  const duration = opts?.duration ?? 0.72;
  const threshold = opts?.threshold ?? 0.08;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      return;
    }

    // Only hide if currently below the fold so above-the-fold sections render immediately
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
      return;
    }

    gsap.set(el, { opacity: 0, y });

    let played = false;
    const play = () => {
      if (played) return;
      played = true;
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          play();
          observer.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -4% 0px' }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      gsap.killTweensOf(el);
    };
  }, [ref, y, duration, threshold]);
}

/* -------------------------------------------------------------------------- */
/*                               SectionHeading                               */
/* -------------------------------------------------------------------------- */
interface SectionHeadingProps {
  id?: string;
  text: string;
  eyebrow?: string;
  subtitle?: string;
  align?: 'center' | 'left';
  tone?: 'brand' | 'light';
  className?: string;
}

export function SectionHeading({
  id,
  text,
  eyebrow,
  subtitle,
  align = 'center',
  tone = 'brand',
  className = '',
}: SectionHeadingProps) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '[data-sh-heading]',
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: wrapRef.current,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });
      return () => mm.revert();
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={wrapRef}
      className={`${styles.headingWrap} ${
        align === 'left' ? styles.alignLeft : styles.alignCenter
      } ${className}`}
    >
      {eyebrow && (
        <p className={`${styles.eyebrow} ${tone === 'light' ? styles.eyebrowLight : ''}`}>
          {eyebrow}
        </p>
      )}
      <h2
        id={id}
        data-sh-heading
        className={`${styles.heading} ${tone === 'light' ? styles.headingLight : styles.headingBrand}`}
      >
        {text}
      </h2>
      {subtitle && (
        <p className={`${styles.subtitle} ${tone === 'light' ? styles.subtitleLight : ''}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                ActionButton                                */
/* -------------------------------------------------------------------------- */
export interface ActionButtonProps {
  children: ReactNode;
  href?: string;
  external?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  variant?: 'plum' | 'white' | 'outlineLight';
  size?: 'md' | 'sm';
  bordered?: boolean;
  icon?: 'arrow' | 'send';
  loading?: boolean;
  className?: string;
  ariaLabel?: string;
  tabIndex?: number;
}

const VARIANT_COLORS: Record<
  NonNullable<ActionButtonProps['variant']>,
  {
    baseBg: string;
    baseBorder: string;
    baseText: string;
    fillColor: string;
    hoverText: string;
    arrowBaseColor: string;
    arrowHoverColor: string;
  }
> = {
  plum: {
    baseBg: '#7b0047',
    baseBorder: '#7b0047',
    baseText: '#ffffff',
    fillColor: '#ffffff',
    hoverText: '#7b0047',
    arrowBaseColor: '#7b0047',
    arrowHoverColor: '#7b0047',
  },
  white: {
    baseBg: '#ffffff',
    baseBorder: 'rgba(123, 0, 71, 0.24)',
    baseText: '#7b0047',
    fillColor: '#7b0047',
    hoverText: '#ffffff',
    arrowBaseColor: '#ffffff',
    arrowHoverColor: '#ffffff',
  },
  outlineLight: {
    baseBg: 'transparent',
    baseBorder: 'rgba(255, 255, 255, 0.58)',
    baseText: '#ffffff',
    fillColor: '#ffffff',
    hoverText: '#7b0047',
    arrowBaseColor: '#7b0047',
    arrowHoverColor: '#7b0047',
  },
};

/**
 * Magnetic button with zero-flicker still wrapper & single reversible GSAP timeline:
 * - bordered=true: arrow circle expands (0.6s, power3.inOut) to fill the button;
 *   label stays still; once full, background and border switch to fill color (no white edge).
 * - bordered=false: no border, no growing fill; label and arrow roll up with copies from below.
 */
export function ActionButton({
  children,
  href,
  external = false,
  onClick,
  type = 'button',
  disabled = false,
  variant = 'plum',
  size = 'md',
  bordered = true,
  icon = 'arrow',
  loading = false,
  className = '',
  ariaLabel,
  tabIndex,
}: ActionButtonProps) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const controlRef = useRef<HTMLElement | null>(null);
  const expandCircleRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const arrowWrapRef = useRef<HTMLSpanElement>(null);

  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const xToRef = useRef<gsap.QuickToFunc | null>(null);
  const yToRef = useRef<gsap.QuickToFunc | null>(null);
  const canHoverRef = useRef(false);
  const wrapRectRef = useRef<DOMRect | null>(null);

  useEffect(() => {
    const control = controlRef.current;
    if (!control) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fineHover =
      !prefersReduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    canHoverRef.current = fineHover;

    if (!fineHover) {
      return;
    }

    xToRef.current = gsap.quickTo(control, 'x', { duration: 0.35, ease: 'power3.out' });
    yToRef.current = gsap.quickTo(control, 'y', { duration: 0.35, ease: 'power3.out' });

    const colors = VARIANT_COLORS[variant];
    let cachedFillScale = 10;

    const measureFillScale = () => {
      const circle = expandCircleRef.current;
      if (!circle) return;
      const w = control.offsetWidth || 180;
      const h = control.offsetHeight || 46;
      const d = circle.offsetWidth || 32;
      cachedFillScale = Math.max(10, (Math.hypot(w, h) / d) * 2.25);
    };

    const tl = gsap.timeline({ paused: true });

    if (bordered) {
      const circle = expandCircleRef.current;
      const labelEl = labelRef.current;
      const arrowEl = arrowWrapRef.current;

      if (circle) {
        measureFillScale();

        tl.fromTo(
          circle,
          { scale: 1 },
          {
            scale: () => cachedFillScale,
            duration: 0.6,
            ease: 'power3.inOut',
          },
          0
        );
      }

      if (labelEl) {
        tl.to(
          labelEl,
          {
            color: colors.hoverText,
            duration: 0.34,
            ease: 'power2.inOut',
          },
          0.14
        );
      }

      if (arrowEl) {
        tl.to(
          arrowEl,
          {
            color: colors.arrowHoverColor,
            duration: 0.34,
            ease: 'power2.inOut',
          },
          0.14
        );
      }

      // Keep border color constant on separate ::after layer; fill background smoothly once circle covers button
      tl.to(
        control,
        {
          backgroundColor: colors.fillColor,
          duration: 0.12,
          ease: 'power2.out',
        },
        0.48
      );
    }

    tlRef.current = tl;

    const handleResize = () => {
      wrapRectRef.current = null;
      if (bordered) measureFillScale();
    };
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      window.removeEventListener('resize', handleResize);
      tl.kill();
      tlRef.current = null;
      xToRef.current = null;
      yToRef.current = null;
      wrapRectRef.current = null;
      gsap.set(control, { clearProps: 'x,y,backgroundColor' });
    };
  }, [variant, bordered, size]);

  const handlePointerEnter = () => {
    if (disabled || !canHoverRef.current) return;
    if (wrapRef.current) {
      wrapRectRef.current = wrapRef.current.getBoundingClientRect();
    }
    tlRef.current?.play();
  };

  const handlePointerLeave = () => {
    if (!canHoverRef.current) return;
    wrapRectRef.current = null;
    tlRef.current?.reverse();
    xToRef.current?.(0);
    yToRef.current?.(0);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLSpanElement>) => {
    if (disabled || !canHoverRef.current) return;
    const rect = wrapRectRef.current;
    if (!rect) return;
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    const dx = Math.max(-8, Math.min(8, relX * 0.16));
    const dy = Math.max(-5, Math.min(5, relY * 0.2));
    xToRef.current?.(dx);
    yToRef.current?.(dy);
  };

  const sharedClass = `${styles.actionBtn} ${styles[`variant_${variant}`]} ${
    styles[`size_${size}`]
  } ${bordered ? styles.isBordered : styles.isBorderless} ${className}`;

  const iconSize = size === 'sm' ? 14 : 16;
  const StyleBIcon = icon === 'send' ? Send : ArrowUpRight;

  const content = bordered ? (
    <>
      <span ref={expandCircleRef} className={styles.btnCircleExpand} aria-hidden="true" />
      <span ref={labelRef} className={styles.btnLabel}>
        {children}
      </span>
      <span ref={arrowWrapRef} className={styles.btnArrowCircle} aria-hidden="true">
        <ArrowRight size={iconSize} strokeWidth={2.2} />
      </span>
    </>
  ) : loading ? (
    <>
      <span className={styles.btnLoaderSlot} aria-hidden="true">
        <LottiePlayer src="/animation/white-loader.json" className={styles.btnLoaderLottie} />
      </span>
      <span className={styles.btnLabel}>{children}</span>
    </>
  ) : (
    <>
      <span className={styles.btnRollMask}>
        <span className={styles.btnRollStack}>
          <span className={styles.btnRollItem}>{children}</span>
          <span className={styles.btnRollItem} aria-hidden="true">
            {children}
          </span>
        </span>
      </span>
      <span className={styles.btnDiagMask} aria-hidden="true">
        <span className={styles.btnDiagOut}>
          <StyleBIcon size={iconSize} strokeWidth={2.1} />
        </span>
        <span className={styles.btnDiagIn}>
          <StyleBIcon size={iconSize} strokeWidth={2.1} />
        </span>
      </span>
    </>
  );

  return (
    <span
      ref={wrapRef}
      className={styles.btnWrap}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerMove={handlePointerMove}
    >
      {href ? (
        <a
          ref={(el) => {
            controlRef.current = el;
          }}
          href={href}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
          className={sharedClass}
          aria-label={ariaLabel}
          tabIndex={tabIndex}
          onClick={onClick}
        >
          {content}
        </a>
      ) : (
        <button
          ref={(el) => {
            controlRef.current = el;
          }}
          type={type}
          disabled={disabled}
          className={sharedClass}
          aria-label={ariaLabel}
          tabIndex={tabIndex}
          onClick={onClick}
        >
          {content}
        </button>
      )}
    </span>
  );
}

// Keep alias export so any existing imports continue resolving cleanly
export const MagneticButton = ActionButton;
