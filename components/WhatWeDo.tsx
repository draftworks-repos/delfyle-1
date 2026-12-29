'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COMPANY_INFO, WHAT_WE_DO_CARDS, type ContactServiceOption } from './data';
import { ActionButton, SectionHeading, useFadeUpOnce } from './MotionPrimitives';
import styles from './WhatWeDo.module.css';

gsap.registerPlugin(ScrollTrigger);

const LIQUID_COLORS = ['#7B0047', '#B40068', '#E30077'] as const;

interface WhatWeDoProps {
  onSelectService?: (service: ContactServiceOption, note?: string) => void;
}

export default function WhatWeDo({ onSelectService }: WhatWeDoProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const fadeRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const liquidRefs = useRef<(HTMLDivElement | null)[]>([]);
  const waveRefs = useRef<(SVGSVGElement | null)[]>([]);
  const whiteTextRefs = useRef<(HTMLDivElement | null)[]>([]);
  const actionWrapRefs = useRef<(HTMLDivElement | null)[]>([]);

  useFadeUpOnce(fadeRef);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 960px) and (prefers-reduced-motion: no-preference)', () => {
        cardRefs.current.forEach((card) => {
          if (card) delete card.dataset.mobileFilled;
        });

        const updateFill = (progress: number) => {
          const cardCount = WHAT_WE_DO_CARDS.length;
          const seg = 1 / cardCount;

          for (let i = 0; i < cardCount; i++) {
            const start = i * seg;
            const local = Math.max(0, Math.min(1, (progress - start) / seg));
            const eased = local * local * (3 - 2 * local);
            const pctFromTop = (1 - eased) * 100;

            const liquidEl = liquidRefs.current[i];
            const whiteTextEl = whiteTextRefs.current[i];
            const waveEl = waveRefs.current[i];
            const actionEl = actionWrapRefs.current[i];

            if (liquidEl) {
              const translateY = eased >= 0.999 ? -10 : pctFromTop;
              liquidEl.style.transform = `translate3d(0, ${translateY.toFixed(2)}%, 0)`;
            }

            if (whiteTextEl) {
              const clipTop = eased >= 0.999 ? 0 : pctFromTop;
              whiteTextEl.style.clipPath = `inset(${clipTop.toFixed(2)}% 0 0 0)`;
            }

            if (waveEl) {
              const waveShift = -25 * eased;
              waveEl.style.transform = `translate3d(${waveShift.toFixed(2)}%, 0, 0)`;
            }

            // Switch button visual palette directly via DOM attribute (no React state on scroll)
            if (actionEl) {
              actionEl.dataset.submerged = eased > 0.14 ? 'true' : 'false';
            }
          }
        };

        const st = ScrollTrigger.create({
          trigger: wrapper,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => updateFill(self.progress),
          onRefresh: (self) => updateFill(self.progress),
        });

        updateFill(st.progress);
      });

      mm.add('(max-width: 959px) and (prefers-reduced-motion: no-preference)', () => {
        liquidRefs.current.forEach((el) => {
          if (el) el.style.transform = '';
        });
        whiteTextRefs.current.forEach((el) => {
          if (el) el.style.clipPath = '';
        });
        waveRefs.current.forEach((el) => {
          if (el) el.style.transform = '';
        });

        if (typeof IntersectionObserver === 'undefined') {
          cardRefs.current.forEach((card, idx) => {
            if (card) card.dataset.mobileFilled = 'true';
            const actionEl = actionWrapRefs.current[idx];
            if (actionEl) actionEl.dataset.submerged = 'true';
          });
          return;
        }

        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              const card = entry.target as HTMLElement;
              card.dataset.mobileFilled = 'true';
              const idx = Number(card.dataset.cardIndex ?? '-1');
              const actionEl = idx >= 0 ? actionWrapRefs.current[idx] : null;
              if (actionEl) actionEl.dataset.submerged = 'true';
              observer.unobserve(card);
            });
          },
          { threshold: 0.28 }
        );

        cardRefs.current.forEach((card) => {
          if (card) observer.observe(card);
        });

        return () => observer.disconnect();
      });

      mm.add('(prefers-reduced-motion: reduce)', () => {
        cardRefs.current.forEach((card) => {
          if (card) delete card.dataset.mobileFilled;
        });
        liquidRefs.current.forEach((el) => {
          if (el) el.style.transform = 'translate3d(0, 102%, 0)';
        });
        whiteTextRefs.current.forEach((el) => {
          if (el) el.style.clipPath = 'inset(100% 0 0 0)';
        });
        actionWrapRefs.current.forEach((el) => {
          if (el) el.dataset.submerged = 'false';
        });
      });

      return () => mm.revert();
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  const handleTouch = (option: ContactServiceOption, title: string) => {
    if (onSelectService) {
      onSelectService(option, `Inquiry about ${title}`);
    }
    const target = document.getElementById('contact');
    if (target) {
      target.scrollIntoView({ block: 'start' });
    }
  };

  return (
    <section id="what-we-do" className={styles.section} aria-labelledby="wwd-heading">
      <div ref={wrapperRef} className={styles.scrollWrapper}>
        <div className={styles.stickyStage}>
          <div ref={fadeRef} className={styles.container}>
            <SectionHeading
              id="wwd-heading"
              text="Tax, legal and compliance services"
              subtitle="Income tax, GST, company registration and compliance, handled by Chartered Accountants, Company Secretaries and lawyers."
            />

            <div className={styles.grid}>
              {WHAT_WE_DO_CARDS.map((card, index) => {
                const fillColor = LIQUID_COLORS[index % LIQUID_COLORS.length];
                return (
                  <article
                    key={card.id}
                    ref={(el) => {
                      cardRefs.current[index] = el;
                    }}
                    data-card-index={index}
                    className={styles.card}
                  >
                    {/* Layer 1: Rising wavy liquid fill strictly behind content with pointer-events: none */}
                    <div
                      ref={(el) => {
                        liquidRefs.current[index] = el;
                      }}
                      className={styles.liquidWrap}
                      aria-hidden="true"
                    >
                      <svg
                        ref={(el) => {
                          waveRefs.current[index] = el;
                        }}
                        className={styles.waveSvg}
                        viewBox="0 0 800 44"
                        preserveAspectRatio="none"
                        fill={fillColor}
                      >
                        <path d="M0,22 C100,4 150,40 250,22 C350,4 400,40 500,22 C600,4 650,40 750,22 C775,17 790,19 800,22 L800,44 L0,44 Z" />
                      </svg>
                      <div
                        className={styles.liquidBody}
                        style={{ backgroundColor: fillColor }}
                      />
                    </div>

                    {/* Layer 2: Base dark content */}
                    <div className={styles.cardLayer}>
                      <div className={styles.cardHeader}>
                        <div className={styles.iconFrame}>
                          <Image
                            src={card.icon}
                            alt=""
                            width={42}
                            height={42}
                            sizes="42px"
                            className={styles.iconImg}
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <span className={styles.cardNum}>
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      </div>

                      <div className={styles.cardBody}>
                        <h3 className={styles.cardTitle}>{card.title}</h3>
                        <p className={styles.cardDesc}>{card.description}</p>
                      </div>

                      <div className={styles.actionsSpacer} aria-hidden="true" />
                    </div>

                    {/* Layer 3: Clipped white text revealed over the liquid (non-interactive) */}
                    <div
                      ref={(el) => {
                        whiteTextRefs.current[index] = el;
                      }}
                      className={`${styles.cardLayer} ${styles.cardLayerWhite}`}
                      aria-hidden="true"
                    >
                      <div className={styles.cardHeader}>
                        <div className={`${styles.iconFrame} ${styles.iconFrameWhite}`}>
                          <Image
                            src={card.icon}
                            alt=""
                            width={42}
                            height={42}
                            sizes="42px"
                            className={styles.iconImg}
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <span className={`${styles.cardNum} ${styles.cardNumWhite}`}>
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      </div>

                      <div className={styles.cardBody}>
                        <h3 className={`${styles.cardTitle} ${styles.textWhite}`}>
                          {card.title}
                        </h3>
                        <p className={`${styles.cardDesc} ${styles.textWhiteMuted}`}>
                          {card.description}
                        </p>
                      </div>

                      <div className={styles.actionsSpacer} aria-hidden="true" />
                    </div>

                    {/* Layer 4 (topmost): Real interactive buttons always hoverable before & after liquid fills */}
                    <div
                      ref={(el) => {
                        actionWrapRefs.current[index] = el;
                      }}
                      className={styles.cardActionsOverlay}
                      data-submerged="false"
                    >
                      <ActionButton
                        onClick={() => handleTouch(card.contactOption, card.title)}
                        variant="plum"
                        size="sm"
                        bordered={true}
                        className={styles.wwdPrimaryBtn}
                      >
                        Get in touch
                      </ActionButton>
                      <ActionButton
                        href={COMPANY_INFO.whatsappUrl}
                        external
                        variant="white"
                        size="sm"
                        bordered={false}
                        className={styles.wwdSecondaryBtn}
                      >
                        Chat with us
                      </ActionButton>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
