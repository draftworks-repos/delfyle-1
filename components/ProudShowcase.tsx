'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROUD_STATS } from './data';
import { SectionHeading, useFadeUpOnce } from './MotionPrimitives';
import styles from './ProudShowcase.module.css';

gsap.registerPlugin(ScrollTrigger);

export default function ProudShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const [counts, setCounts] = useState<number[]>(() => PROUD_STATS.map(() => 0));
  const countedRef = useRef(false);

  useFadeUpOnce(containerRef);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        if (frameRef.current) {
          gsap.fromTo(
            frameRef.current,
            { clipPath: 'inset(12% 14% 12% 14% round 36px)' },
            {
              clipPath: 'inset(0% 0% 0% 0% round 24px)',
              ease: 'none',
              scrollTrigger: {
                trigger: frameRef.current,
                start: 'top bottom',
                end: 'top center',
                scrub: true,
              },
            }
          );
        }
      });

      mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
        if (frameRef.current && stageRef.current) {
          gsap.fromTo(
            frameRef.current,
            { clipPath: 'inset(12% 14% 12% 14% round 36px)' },
            {
              clipPath: 'inset(0% 0% 0% 0% round 24px)',
              ease: 'none',
              scrollTrigger: {
                trigger: stageRef.current,
                start: 'top bottom',
                end: 'center center',
                scrub: true,
                invalidateOnRefresh: true,
              },
            }
          );
        }
      });

      mm.add('(prefers-reduced-motion: reduce)', () => {
        const raf = window.requestAnimationFrame(() => {
          setCounts(PROUD_STATS.map((s) => s.value));
        });
        return () => window.cancelAnimationFrame(raf);
      });

      return () => mm.revert();
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    let timer: number | null = null;
    const scheduleRefresh = () => {
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        timer = null;
        ScrollTrigger.refresh();
      }, 120);
    };

    const handleWindowLoad = () => scheduleRefresh();
    window.addEventListener('load', handleWindowLoad);

    const imgs = Array.from(document.querySelectorAll('img'));
    const pendingImgs: HTMLImageElement[] = [];
    imgs.forEach((img) => {
      if (!img.complete) {
        pendingImgs.push(img);
        img.addEventListener('load', scheduleRefresh, { once: true });
        img.addEventListener('error', scheduleRefresh, { once: true });
      }
    });

    const video = videoRef.current;
    if (video) {
      if (video.readyState >= 1) {
        scheduleRefresh();
      } else {
        video.addEventListener('loadedmetadata', scheduleRefresh, { once: true });
      }
    }

    if (pendingImgs.length === 0 && document.readyState === 'complete') {
      scheduleRefresh();
    }

    return () => {
      if (timer !== null) window.clearTimeout(timer);
      window.removeEventListener('load', handleWindowLoad);
      pendingImgs.forEach((img) => {
        img.removeEventListener('load', scheduleRefresh);
        img.removeEventListener('error', scheduleRefresh);
      });
      if (video) {
        video.removeEventListener('loadedmetadata', scheduleRefresh);
      }
    };
  }, []);

  // Play Proud showcase video only while its section is on screen (and tab visible)
  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section || typeof IntersectionObserver === 'undefined') return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.pause();
      return;
    }

    let isInView = false;
    const syncPlayback = () => {
      if (isInView && !document.hidden) {
        video.play().catch(() => {
          /* Ignore autoplay restrictions */
        });
      } else {
        video.pause();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInView = entry.isIntersecting;
        syncPlayback();
      },
      { threshold: 0 }
    );

    observer.observe(section);
    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
    };
  }, []);

  useEffect(() => {
    const statsEl = statsRef.current;
    if (!statsEl) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const startCountUp = () => {
      if (countedRef.current) return;
      countedRef.current = true;
      PROUD_STATS.forEach((stat, index) => {
        const obj = { val: index === 3 ? 2010 : 0 };
        gsap.to(obj, {
          val: stat.value,
          duration: 1.5,
          ease: 'power3.out',
          onUpdate: () => {
            setCounts((prev) => {
              const next = [...prev];
              next[index] = Math.round(obj.val);
              return next;
            });
          },
        });
      });
    };

    if (typeof IntersectionObserver === 'undefined') {
      startCountUp();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          startCountUp();
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(statsEl);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="proud"
      className={styles.section}
      aria-labelledby="proud-heading"
    >
      <div ref={containerRef} className={styles.container}>
        <SectionHeading
          id="proud-heading"
          text="Proud to have worked with"
          subtitle="Startups, small businesses and established companies across India trust us with their registrations and filings."
        />

        <div ref={stageRef} className={styles.videoStage}>
          <div ref={frameRef} className={styles.videoFrame}>
            <video
              ref={videoRef}
              src="/animation/CompanyLogos.mp4"
              muted
              loop
              playsInline
              preload="metadata"
              className={styles.video}
              aria-label="Companies Delfyle has worked with"
            />
          </div>
        </div>

        <div ref={statsRef} className={styles.statsBar}>
          {PROUD_STATS.map((stat, index) => {
            const displayNumber =
              index === 3
                ? counts[index]
                : counts[index].toLocaleString('en-IN');
            return (
              <div key={stat.label} className={styles.statItem}>
                <p className={styles.statValue}>
                  {stat.prefix ?? ''}
                  {displayNumber}
                  {stat.suffix}
                </p>
                <p className={styles.statLabel}>{stat.label}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
