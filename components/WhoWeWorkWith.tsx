'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { STAGE_CARDS, type ContactServiceOption } from './data';
import { computeCenteredTrackPosition } from '@/lib/homepage-logic';
import { ActionButton, SectionHeading, useFadeUpOnce } from './MotionPrimitives';
import styles from './WhoWeWorkWith.module.css';

gsap.registerPlugin(ScrollTrigger);

const SOFT_TINTS: Record<string, string> = {
  startups: '#fdf0f6',
  smes: '#f6effc',
  corporates: '#f2f0fc',
  ngos: '#fff1f4',
  government: '#f5eef5',
};

const CURVE_PATH =
  'M-20 60 C260 60 300 560 600 560 S940 300 1220 300';

interface WhoWeWorkWithProps {
  onSelectService: (service: ContactServiceOption, note?: string) => void;
}

export default function WhoWeWorkWith({ onSelectService }: WhoWeWorkWithProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const curveSvgRef = useRef<SVGSVGElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  useFadeUpOnce(headerRef);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 1200px) and (prefers-reduced-motion: no-preference)', () => {
        const track = trackRef.current;
        const viewport = viewportRef.current;
        const wrapper = wrapperRef.current;
        const curveSvg = curveSvgRef.current;
        if (!track || !viewport || !wrapper) return;

        let lastActive = -1;
        let cachedCenters: number[] = [];
        let cachedViewportWidth = 0;

        const measure = () => {
          const cards = cardRefs.current.filter((c): c is HTMLElement => c !== null);
          cachedCenters = cards.map((card) => card.offsetLeft + card.offsetWidth / 2);
          cachedViewportWidth = viewport.clientWidth;
        };

        const updatePosition = (progress: number) => {
          const clamped = Math.max(0, Math.min(1, progress));
          const { x, activeIndex } = computeCenteredTrackPosition(
            cachedViewportWidth,
            cachedCenters,
            clamped
          );
          track.style.transform = `translate3d(${Math.round(x)}px, 0, 0)`;

          if (curveSvg) {
            const rightInset = ((1 - clamped) * 100).toFixed(2);
            curveSvg.style.clipPath = `inset(0 ${rightInset}% 0 0)`;
          }

          // Direct DOM attribute/class toggle: zero React state updates on scroll
          if (activeIndex !== lastActive) {
            lastActive = activeIndex;
            cardRefs.current.forEach((card, idx) => {
              if (!card) return;
              const centered = idx === activeIndex;
              card.dataset.centered = centered ? 'true' : 'false';
              card.classList.toggle(styles.cardCentered, centered);
            });
          }
        };

        measure();
        updatePosition(0);

        ScrollTrigger.create({
          trigger: wrapper,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => updatePosition(self.progress),
          onRefresh: (self) => {
            measure();
            updatePosition(self.progress);
          },
        });
      });

      return () => mm.revert();
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  const handleAsk = (option: ContactServiceOption, label: string) => {
    onSelectService(option, `Inquiry about ${label}`);
    const target = document.getElementById('contact');
    if (target) target.scrollIntoView({ block: 'start' });
  };

  return (
    <section
      id="who-we-work-with"
      className={styles.section}
      aria-labelledby="stages-heading"
    >
      <div ref={wrapperRef} className={styles.tallWrapper}>
        <div className={styles.stickyInner}>
          {/* Dashed plum-to-pink curve revealed by scrubbing clip-path on the SVG */}
          <svg
            ref={curveSvgRef}
            className={styles.curveSvg}
            viewBox="0 0 1200 600"
            preserveAspectRatio="none"
            style={{ clipPath: 'inset(0 100% 0 0)' }}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="stages-curve-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#7B0047" />
                <stop offset="50%" stopColor="#B40068" />
                <stop offset="100%" stopColor="#E30077" />
              </linearGradient>
            </defs>
            <path
              d={CURVE_PATH}
              fill="none"
              stroke="url(#stages-curve-grad)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="10 10"
              vectorEffect="non-scaling-stroke"
              opacity="0.52"
            />
          </svg>

          <div ref={headerRef} className={styles.headerWrap}>
            <SectionHeading
              id="stages-heading"
              text="Built for every stage"
              subtitle="Registrations, filings and compliance for startups, SMEs, corporates, NGOs and government bodies."
            />
          </div>

          <div ref={viewportRef} className={styles.viewport}>
            <div ref={trackRef} className={styles.track}>
              {STAGE_CARDS.map((card, index) => {
                const isCentered = index === 0;
                return (
                  <article
                    key={card.id}
                    ref={(el) => {
                      cardRefs.current[index] = el;
                    }}
                    data-stage-card
                    data-centered={isCentered ? 'true' : 'false'}
                    className={`${styles.card} ${isCentered ? styles.cardCentered : ''}`}
                  >
                    <div
                      className={styles.cardTop}
                      style={{ backgroundColor: SOFT_TINTS[card.id] ?? '#fdf0f6' }}
                    >
                      <div>
                        <span className={styles.stageNum}>
                          {String(index + 1).padStart(2, '0')} / {STAGE_CARDS.length}
                        </span>
                      </div>
                      <div className={styles.iconWrap}>
                        <Image
                          src={card.icon}
                          alt=""
                          width={38}
                          height={38}
                          sizes="38px"
                          className={styles.iconImg}
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    </div>

                    <div className={styles.cardBody}>
                      <h3 className={styles.cardTitle}>{card.title}</h3>
                      <p className={styles.cardDesc}>{card.description}</p>
                      <ul className={styles.serviceList}>
                        {card.services.map((service) => (
                          <li key={service}>
                            <a
                              href="#"
                              className={styles.serviceLink}
                              onClick={(e) => {
                                e.preventDefault();
                                handleAsk(card.contactOption, service);
                              }}
                            >
                              <span className={styles.chipTextMask}>
                                <span className={styles.chipTextStack}>
                                  <span className={styles.chipTextItem}>{service}</span>
                                  <span className={styles.chipTextItem} aria-hidden="true">
                                    {service}
                                  </span>
                                </span>
                              </span>
                              <span className={styles.chipIconMask} aria-hidden="true">
                                <span className={styles.chipIconOut}>
                                  <ArrowUpRight size={15} strokeWidth={2.1} />
                                </span>
                                <span className={styles.chipIconIn}>
                                  <ArrowUpRight size={15} strokeWidth={2.1} />
                                </span>
                              </span>
                            </a>
                          </li>
                        ))}
                      </ul>

                      <div>
                        <ActionButton
                          onClick={() => handleAsk(card.contactOption, card.title)}
                          variant="plum"
                          size="sm"
                          bordered={true}
                        >
                          Discuss your stage
                        </ActionButton>
                      </div>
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
