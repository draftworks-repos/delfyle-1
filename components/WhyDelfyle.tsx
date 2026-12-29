'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Check, FileCheck2, FileText, Lock, MapPin } from 'lucide-react';
import { TEAM_MEMBERS, WHY_DELFYLE_POINTS } from './data';
import { SectionHeading, useFadeUpOnce } from './MotionPrimitives';
import styles from './WhyDelfyle.module.css';

// Polar coordinates placed on the two rings centered at (130, 90) in viewBox="0 0 260 180"
const INNER_RING_ANGLES = [20, 145, 255];
const OUTER_RING_ANGLES = [0, 58, 118, 185, 240, 305];

const RING_DOTS = [
  ...INNER_RING_ANGLES.map((deg, idx) => {
    const rad = (deg * Math.PI) / 180;
    return {
      id: `inner-${idx}`,
      cx: Number((130 + 44 * Math.cos(rad)).toFixed(2)),
      cy: Number((90 + 44 * Math.sin(rad)).toFixed(2)),
      r: 4.5,
      ring: 'inner' as const,
      color: '#b40068',
    };
  }),
  ...OUTER_RING_ANGLES.map((deg, idx) => {
    const rad = (deg * Math.PI) / 180;
    return {
      id: `outer-${idx}`,
      cx: Number((130 + 70 * Math.cos(rad)).toFixed(2)),
      cy: Number((90 + 70 * Math.sin(rad)).toFixed(2)),
      r: 4,
      ring: 'outer' as const,
      color: idx % 2 === 0 ? '#7b0047' : '#e30077',
    };
  }),
];

export default function WhyDelfyle() {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const bentoRef = useRef<HTMLDivElement>(null);
  const [activeMemberIndex, setActiveMemberIndex] = useState<number | null>(null);

  useFadeUpOnce(containerRef);

  useEffect(() => {
    const node = sectionRef.current;
    const bento = bentoRef.current;
    if (!node || !bento) return;

    if (
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let isInView = false;
    const syncPlayback = () => {
      const running = isInView && !document.hidden;
      bento.classList.toggle(styles.inView, running);
      bento.classList.toggle(styles.paused, !running);
      bento.dataset.whyBento = running ? 'running' : 'paused';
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

  const [endToEnd, expertTeam, panIndia, confidential, paperless] = WHY_DELFYLE_POINTS;
  const activeMember = activeMemberIndex !== null ? TEAM_MEMBERS[activeMemberIndex] : null;

  return (
    <section
      ref={sectionRef}
      id="why-delfyle"
      className={styles.section}
      aria-labelledby="why-heading"
    >
      <div ref={containerRef} className={styles.container}>
        <SectionHeading
          id="why-heading"
          text="One dependable team behind every filing"
          subtitle="Chartered Accountants, Company Secretaries and lawyers look after your registrations and filings together."
        />

        <div
          ref={bentoRef}
          className={`${styles.bento} ${styles.paused}`}
          data-why-bento="paused"
        >
          {/* 1. End-to-end (synced endless loop) */}
          <article className={`${styles.card} ${styles.cardEndToEnd} ${styles.tintRose}`}>
            <div className={styles.visualEndToEnd} aria-hidden="true">
              <div className={styles.journeyTrack}>
                <div className={styles.journeyLineBase} />
                <div className={styles.journeyLineFill} />

                <div className={`${styles.journeyStep} ${styles.journeyStep1}`}>
                  <span className={styles.journeyDot}>
                    <Check size={13} strokeWidth={2.6} />
                  </span>
                  <span className={styles.journeyLabel}>Registration</span>
                </div>

                <div className={`${styles.journeyStep} ${styles.journeyStep2}`}>
                  <span className={styles.journeyDot}>
                    <Check size={13} strokeWidth={2.6} />
                  </span>
                  <span className={styles.journeyLabel}>Licences &amp; GST</span>
                </div>

                <div className={`${styles.journeyStep} ${styles.journeyStep3}`}>
                  <span className={styles.journeyDot}>
                    <Check size={13} strokeWidth={2.6} />
                  </span>
                  <span className={styles.journeyLabel}>Yearly filing</span>
                </div>
              </div>
            </div>

            <div className={styles.cardCopy}>
              <h3 className={styles.cardTitle}>{endToEnd.title}</h3>
              <p className={styles.cardDesc}>{endToEnd.subtitle}</p>
            </div>
          </article>

          {/* 2. Expert team (NO loop; hover/focus a photo to enlarge and show name + role) */}
          <article className={`${styles.card} ${styles.cardExpert} ${styles.tintLilac}`}>
            <div className={styles.visualTeam}>
              <div className={styles.avatarCluster} role="list" aria-label="Team members">
                {TEAM_MEMBERS.map((member, index) => {
                  const isActive = activeMemberIndex === index;
                  return (
                    <button
                      key={member.name}
                      type="button"
                      className={`${styles.miniAvatar} ${isActive ? styles.miniAvatarActive : ''}`}
                      style={{ zIndex: isActive ? 10 : index + 1 }}
                      aria-label={`${member.name}, ${member.role}`}
                      onMouseEnter={() => setActiveMemberIndex(index)}
                      onMouseLeave={() => setActiveMemberIndex(null)}
                      onFocus={() => setActiveMemberIndex(index)}
                      onBlur={() => setActiveMemberIndex(null)}
                    >
                      <Image
                        src={member.photo}
                        alt=""
                        fill
                        sizes="78px"
                        className={styles.miniAvatarImg}
                        referrerPolicy="no-referrer"
                      />
                    </button>
                  );
                })}
              </div>

              <div className={styles.memberCaptionSlot} aria-live="polite">
                {activeMember ? (
                  <p className={styles.memberCaption}>
                    <strong className={styles.memberCaptionName}>{activeMember.name}</strong>
                    <span className={styles.memberCaptionRole}>{activeMember.role}</span>
                  </p>
                ) : (
                  <div className={styles.roleStrip}>
                    <span>CA</span>
                    <span className={styles.roleSep} />
                    <span>CS</span>
                    <span className={styles.roleSep} />
                    <span>Legal</span>
                  </div>
                )}
              </div>
            </div>

            <div className={styles.cardCopy}>
              <h3 className={styles.cardTitle}>{expertTeam.title}</h3>
              <p className={styles.cardDesc}>{expertTeam.subtitle}</p>
            </div>
          </article>

          {/* 3. Pan-India (single unclipped SVG viewBox 0 0 260 180 with CW/CCW spinning rings + polar dots) */}
          <article className={`${styles.card} ${styles.cardThird} ${styles.tintBlush}`}>
            <div className={styles.visualMap} aria-hidden="true">
              <svg
                className={styles.mapSvg}
                viewBox="0 0 260 180"
                width="260"
                height="180"
                role="presentation"
              >
                <g className={styles.ringGroupInner}>
                  <circle
                    cx="130"
                    cy="90"
                    r="44"
                    fill="none"
                    stroke="rgba(123, 0, 71, 0.24)"
                    strokeWidth="1.25"
                    strokeDasharray="4 4"
                  />
                  {RING_DOTS.filter((d) => d.ring === 'inner').map((dot) => (
                    <circle key={dot.id} cx={dot.cx} cy={dot.cy} r={dot.r} fill={dot.color} />
                  ))}
                </g>

                <g className={styles.ringGroupOuter}>
                  <circle
                    cx="130"
                    cy="90"
                    r="70"
                    fill="none"
                    stroke="rgba(180, 0, 104, 0.2)"
                    strokeWidth="1.25"
                    strokeDasharray="5 5"
                  />
                  {RING_DOTS.filter((d) => d.ring === 'outer').map((dot) => (
                    <circle key={dot.id} cx={dot.cx} cy={dot.cy} r={dot.r} fill={dot.color} />
                  ))}
                </g>
              </svg>

              <div className={styles.hubPin}>
                <MapPin size={13} strokeWidth={2.3} />
                <span>Kolkata</span>
              </div>
            </div>

            <div className={styles.cardCopy}>
              <h3 className={styles.cardTitle}>{panIndia.title}</h3>
              <p className={styles.cardDesc}>{panIndia.subtitle}</p>
            </div>
          </article>

          {/* 4. Confidential (endless loop: lock closes, tick appears, lock opens) */}
          <article className={`${styles.card} ${styles.cardThird} ${styles.tintViolet}`}>
            <div className={styles.visualLock} aria-hidden="true">
              <div className={styles.docBase}>
                <span className={styles.docHeaderLine} />
                <span className={styles.docLine} />
                <span className={`${styles.docLine} ${styles.docLineShort}`} />
                <span className={styles.docLine} />
              </div>
              <div className={styles.lockClasp}>
                <span className={styles.lockShackle} />
                <span className={styles.lockBody}>
                  <span className={styles.lockIconSwap}>
                    <Lock size={16} strokeWidth={2.2} />
                  </span>
                  <span className={styles.tickIconSwap}>
                    <Check size={17} strokeWidth={2.6} />
                  </span>
                </span>
              </div>
            </div>

            <div className={styles.cardCopy}>
              <h3 className={styles.cardTitle}>{confidential.title}</h3>
              <p className={styles.cardDesc}>{confidential.subtitle}</p>
            </div>
          </article>

          {/* 5. Paperless (endless loop: paper travels along line and becomes PDF) */}
          <article className={`${styles.card} ${styles.cardThird} ${styles.tintPetal}`}>
            <div className={styles.visualPaperless} aria-hidden="true">
              <div className={styles.paperLane}>
                <div className={styles.laneBase} />
                <div className={styles.laneFill} />

                <div className={styles.paperMover}>
                  <FileText size={16} strokeWidth={1.9} />
                </div>

                <div className={styles.paperOrigin}>
                  <FileText size={18} strokeWidth={1.8} />
                  <span className={styles.sheetLine} />
                  <span className={`${styles.sheetLine} ${styles.sheetLineShort}`} />
                </div>

                <div className={styles.digitalFile}>
                  <div className={styles.digitalTop}>
                    <FileCheck2 size={18} strokeWidth={2} />
                    <span className={styles.digitalExt}>PDF</span>
                  </div>
                  <div className={styles.digitalMeta}>
                    <span className={styles.digitalBar} />
                    <span className={`${styles.digitalBar} ${styles.digitalBarShort}`} />
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.cardCopy}>
              <h3 className={styles.cardTitle}>{paperless.title}</h3>
              <p className={styles.cardDesc}>{paperless.subtitle}</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
