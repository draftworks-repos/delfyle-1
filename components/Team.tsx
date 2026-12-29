'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GALLERY_PHOTOS, TEAM_MEMBERS } from './data';
import { SectionHeading } from './MotionPrimitives';
import styles from './Team.module.css';

gsap.registerPlugin(ScrollTrigger);

export default function Team() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const stripTrackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = stripRef.current;
    const track = stripTrackRef.current;
    if (!node || !track || typeof IntersectionObserver === 'undefined') return;

    let isInView = false;
    const syncPlayback = () => {
      track.classList.toggle(styles.stripPaused, !isInView || document.hidden);
    };

    syncPlayback();
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInView = entry.isIntersecting;
        syncPlayback();
      },
      { threshold: 0 }
    );
    observer.observe(node);
    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
    };
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 1200px) and (prefers-reduced-motion: no-preference)', () => {
        const cards = gsap.utils.toArray<HTMLElement>('[data-team-card]');
        const centerIndex = (cards.length - 1) / 2;

        gsap.set(cards, {
          zIndex: (i: number) => cards.length - Math.abs(i - centerIndex),
        });

        gsap.fromTo(
          cards,
          {
            x: (i: number) => (centerIndex - i) * 155,
            y: (i: number) => Math.abs(i - centerIndex) * 16,
            rotation: (i: number) => (i - centerIndex) * 6.5,
            scale: (i: number) => 1 - Math.abs(i - centerIndex) * 0.04,
          },
          {
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: gridRef.current,
              start: 'top 86%',
              end: 'top 30%',
              scrub: 0.65,
            },
          }
        );
      });

      return () => mm.revert();
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const stripPhotos = [...GALLERY_PHOTOS, ...GALLERY_PHOTOS];

  return (
    <section
      ref={sectionRef}
      id="team"
      className={styles.section}
      aria-labelledby="team-heading"
    >
      <div className={styles.container}>
        <SectionHeading
          id="team-heading"
          text="Real people handle your filings"
          subtitle="Meet the tax, compliance and legal people in Kolkata who work on your filings."
        />

        <div ref={gridRef} className={styles.grid}>
          {TEAM_MEMBERS.map((member) => (
            <div key={member.name} data-team-card className={styles.cardOuter}>
              <article className={styles.card}>
                <div className={styles.photoStage}>
                  <Image
                    src={member.photo}
                    alt={`${member.name}, ${member.role}`}
                    fill
                    sizes="(max-width: 767px) 280px, (max-width: 1199px) 30vw, 240px"
                    className={styles.photo}
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className={styles.meta}>
                  <h3 className={styles.name}>{member.name}</h3>
                  <p className={styles.role}>{member.role}</p>
                  <p className={styles.specialty}>{member.specialty}</p>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>

      <div ref={stripRef} className={styles.galleryBlock} aria-label="Life at Delfyle">
        <div className={styles.galleryHeader}>
          <h3 className={styles.galleryTitle}>Beyond the desk</h3>
          <p className={styles.galleryCaption}>Annual trips and business forums across India</p>
        </div>

        <div className={styles.stripViewport}>
          <div ref={stripTrackRef} className={`${styles.stripTrack} ${styles.stripPaused}`}>
            {stripPhotos.map((photo, index) => (
              <figure key={`${photo.src}-${index}`} className={styles.photoCard}>
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={0}
                  height={0}
                  sizes="500px"
                  className={styles.galleryImg}
                  referrerPolicy="no-referrer"
                />
                <figcaption className={styles.photoLabel}>{photo.group}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
