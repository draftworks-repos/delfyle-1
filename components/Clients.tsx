'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { CLIENT_LOGOS } from './data';
import { SectionHeading, useFadeUpOnce } from './MotionPrimitives';
import styles from './Clients.module.css';

export default function Clients() {
  const sectionRef = useRef<HTMLElement>(null);
  const topTrackRef = useRef<HTMLDivElement>(null);
  const botTrackRef = useRef<HTMLDivElement>(null);

  useFadeUpOnce(sectionRef);

  const rowA = CLIENT_LOGOS.slice(0, 15);
  const rowB = CLIENT_LOGOS.slice(15, 30);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let tweenA: gsap.core.Tween | null = null;
    let tweenB: gsap.core.Tween | null = null;
    let isIntersecting = false;
    let isInView = false;
    let decayRaf = 0;
    let lastScrollY = window.scrollY;
    let lastTime = performance.now();
    let currentBoost = 1;
    let lastBoostTime = 0;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        tweenA = topTrackRef.current
          ? gsap.to(topTrackRef.current, {
              xPercent: -50,
              duration: 34,
              ease: 'none',
              repeat: -1,
              paused: true,
            })
          : null;

        tweenB = botTrackRef.current
          ? gsap.fromTo(
              botTrackRef.current,
              { xPercent: -50 },
              {
                xPercent: 0,
                duration: 38,
                ease: 'none',
                repeat: -1,
                paused: true,
              }
            )
          : null;

        const applyScale = (scale: number) => {
          tweenA?.timeScale(scale);
          tweenB?.timeScale(scale);
        };

        const tickDecay = () => {
          decayRaf = 0;
          if (!isInView) {
            currentBoost = 1;
            applyScale(1);
            return;
          }

          const idleMs = performance.now() - lastBoostTime;
          if (idleMs > 70) {
            currentBoost = 1 + (currentBoost - 1) * 0.86;
            if (currentBoost < 1.03) {
              currentBoost = 1;
              applyScale(1);
              return;
            }
            applyScale(currentBoost);
          }

          decayRaf = window.requestAnimationFrame(tickDecay);
        };

        const onScroll = () => {
          const now = performance.now();
          const nextY = window.scrollY;
          const dt = Math.max(8, now - lastTime);
          const speed = Math.abs(nextY - lastScrollY) / dt; // px/ms
          lastScrollY = nextY;
          lastTime = now;

          if (!isInView) return;

          // React immediately with zero tween lag on both scroll up and scroll down
          const targetBoost = Math.min(6.5, 1 + speed * 2.2);
          if (targetBoost >= currentBoost) {
            currentBoost = targetBoost;
            lastBoostTime = now;
            applyScale(currentBoost);
          }

          if (!decayRaf) {
            decayRaf = window.requestAnimationFrame(tickDecay);
          }
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
          window.removeEventListener('scroll', onScroll);
          if (decayRaf) window.cancelAnimationFrame(decayRaf);
        };
      });

      return () => mm.revert();
    }, sectionRef);

    const syncPlayback = () => {
      isInView = isIntersecting && !document.hidden;
      if (isInView) {
        tweenA?.play();
        tweenB?.play();
      } else {
        tweenA?.pause();
        tweenB?.pause();
        tweenA?.timeScale(1);
        tweenB?.timeScale(1);
        currentBoost = 1;
      }
    };

    // Pause marquee tweens when section is off screen or tab is hidden
    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              isIntersecting = entry.isIntersecting;
              syncPlayback();
            },
            { threshold: 0 }
          )
        : null;

    if (observer) {
      observer.observe(section);
    } else {
      isIntersecting = true;
      syncPlayback();
    }

    document.addEventListener('visibilitychange', syncPlayback);

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      if (decayRaf) window.cancelAnimationFrame(decayRaf);
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="clients"
      className={styles.section}
      aria-labelledby="clients-heading"
    >
      <div className={styles.headerWrap}>
        <SectionHeading id="clients-heading" text="Trusted by 1,500+ businesses" />
      </div>

      <div className={styles.marqueeStack}>
        <div className={styles.rowViewport}>
          <div ref={topTrackRef} className={styles.rowTrack}>
            {[...rowA, ...rowA].map((logo, idx) => (
              <div
                key={`a-${logo.id}-${idx}`}
                className={styles.logoTile}
                aria-hidden={idx >= rowA.length}
              >
                <Image
                  src={logo.src}
                  alt={logo.alt}
                  fill
                  sizes="(max-width: 640px) 104px, 126px"
                  className={styles.logoImg}
                  referrerPolicy="no-referrer"
                />
              </div>
            ))}
          </div>
        </div>

        <div className={styles.rowViewport}>
          <div ref={botTrackRef} className={styles.rowTrack}>
            {[...rowB, ...rowB].map((logo, idx) => (
              <div
                key={`b-${logo.id}-${idx}`}
                className={styles.logoTile}
                aria-hidden={idx >= rowB.length}
              >
                <Image
                  src={logo.src}
                  alt={logo.alt}
                  fill
                  sizes="(max-width: 640px) 104px, 126px"
                  className={styles.logoImg}
                  referrerPolicy="no-referrer"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
