'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ChevronDown, Search, X } from 'lucide-react';
import { SERVICE_CATEGORIES, type ContactServiceOption } from './data';
import { filterServiceCategories } from '@/lib/homepage-logic';
import { ActionButton, SectionHeading, useFadeUpOnce } from './MotionPrimitives';
import styles from './Services.module.css';

gsap.registerPlugin(ScrollTrigger);

// Soft pastel tints layered over a solid white base
const PASTEL_TINTS: Record<string, { bg: string; border: string; accent: string }> = {
  startup: {
    bg: 'linear-gradient(135deg, rgba(255, 232, 243, 0.72) 0%, rgba(244, 233, 253, 0.74) 100%)',
    border: 'rgba(123, 0, 71, 0.16)',
    accent: '#7B0047',
  },
  trademark: {
    bg: 'linear-gradient(135deg, rgba(255, 226, 240, 0.76) 0%, rgba(255, 243, 249, 0.82) 100%)',
    border: 'rgba(180, 0, 104, 0.18)',
    accent: '#B40068',
  },
  registration: {
    bg: 'linear-gradient(135deg, rgba(244, 232, 255, 0.72) 0%, rgba(255, 234, 245, 0.74) 100%)',
    border: 'rgba(123, 0, 71, 0.16)',
    accent: '#9E005C',
  },
  gst: {
    bg: 'linear-gradient(135deg, rgba(235, 226, 255, 0.78) 0%, rgba(247, 241, 255, 0.82) 100%)',
    border: 'rgba(91, 44, 130, 0.18)',
    accent: '#5B2C82',
  },
  mca: {
    bg: 'linear-gradient(135deg, rgba(245, 230, 252, 0.76) 0%, rgba(255, 237, 247, 0.78) 100%)',
    border: 'rgba(108, 63, 168, 0.18)',
    accent: '#6C3FA8',
  },
  compliance: {
    bg: 'linear-gradient(135deg, rgba(255, 228, 236, 0.78) 0%, rgba(255, 244, 247, 0.84) 100%)',
    border: 'rgba(180, 0, 78, 0.17)',
    accent: '#A91D48',
  },
  'income-tax': {
    bg: 'linear-gradient(135deg, rgba(243, 224, 238, 0.76) 0%, rgba(238, 229, 252, 0.8) 100%)',
    border: 'rgba(84, 11, 46, 0.18)',
    accent: '#540B2E',
  },
};

function ServiceChipLink({
  icon,
  name,
  href,
  onClick,
}: {
  icon: string;
  name: string;
  href: string;
  onClick: () => void;
}) {
  return (
    <a
      href={href}
      className={styles.serviceChip}
      onClick={(e) => {
        e.preventDefault();
        onClick();
      }}
    >
      <Image
        src={icon}
        alt=""
        width={22}
        height={22}
        sizes="22px"
        className={styles.chipIcon}
        referrerPolicy="no-referrer"
      />
      <span className={styles.chipTextMask}>
        <span className={styles.chipTextStack}>
          <span className={styles.chipTextItem}>{name}</span>
          <span className={styles.chipTextItem} aria-hidden="true">
            {name}
          </span>
        </span>
      </span>
      <span className={styles.chipArrowMask} aria-hidden="true">
        <span className={styles.chipArrowStack}>
          <span className={styles.chipArrowItem}>
            <ArrowUpRight size={13} strokeWidth={2.2} />
          </span>
          <span className={styles.chipArrowItem}>
            <ArrowUpRight size={13} strokeWidth={2.2} />
          </span>
        </span>
      </span>
    </a>
  );
}

interface ServicesProps {
  onSelectService: (service: ContactServiceOption, note?: string) => void;
}

export default function Services({ onSelectService }: ServicesProps) {
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const headerInnerRef = useRef<HTMLDivElement>(null);
  const accordionMountedRef = useRef(false);
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string>(SERVICE_CATEGORIES[0].id);
  const [uniformHeight, setUniformHeight] = useState<number>(420);

  useFadeUpOnce(headerInnerRef);

  useEffect(() => {
    if (!accordionMountedRef.current) {
      accordionMountedRef.current = true;
      return;
    }
    const raf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [openId]);

  const isSearching = query.trim().length > 0;
  const { categories, totalMatches } = useMemo(
    () => filterServiceCategories(SERVICE_CATEGORIES, query),
    [query]
  );

  // Measure the natural height of the tallest desktop card so every card matches it
  useEffect(() => {
    if (isSearching) return;

    const measure = () => {
      if (window.innerWidth <= 1040) return;
      const floor = window.innerHeight <= 700 ? 316 : 410;
      let max = floor;
      cardRefs.current.forEach((el) => {
        if (!el) return;
        const prevHeight = el.style.height;
        el.style.height = 'auto';
        const h = Math.ceil(el.scrollHeight);
        el.style.height = prevHeight;
        if (h > max) max = h;
      });
      setUniformHeight((prev) => (Math.abs(prev - max) > 2 ? max : prev));
    };

    const raf = window.requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
    };
  }, [isSearching]);

  const askAbout = (option: ContactServiceOption, title: string) => {
    onSelectService(option, `Inquiry about ${title} services`);
    const target = document.getElementById('contact');
    if (target) target.scrollIntoView({ block: 'start' });
  };

  return (
    <section id="services" className={styles.section} aria-labelledby="services-heading">
      <div className={`${styles.pinnedRegion} ${isSearching ? styles.notSticky : ''}`}>
        <div className={`${styles.headerWrap} ${isSearching ? styles.headerStatic : ''}`}>
          <div ref={headerInnerRef} className={styles.headerInner}>
            <SectionHeading id="services-heading" text="Find the service you need" />

            <div className={styles.searchBar}>
              <label htmlFor="service-search" className={styles.srOnly}>
                Search all services
              </label>
              <Search size={17} className={styles.searchIcon} aria-hidden="true" />
              <input
                id="service-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search private limited, trademark, GST, ITR-6..."
                className={styles.searchInput}
                autoComplete="off"
              />
              {isSearching && (
                <button
                  type="button"
                  className={styles.clearBtn}
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <p className={styles.matchMeta}>
              {totalMatches} {totalMatches === 1 ? 'service' : 'services'} across {categories.length}{' '}
              {categories.length === 1 ? 'category' : 'categories'}
            </p>
          </div>
        </div>

        {isSearching ? (
          <div className={styles.searchResultsWrap}>
            {categories.length === 0 ? (
              <div className={styles.emptyState}>
                No matching services found for &ldquo;{query}&rdquo;. Try another keyword or clear your search.
              </div>
            ) : (
              categories.map((cat) => {
                const tint = PASTEL_TINTS[cat.id] ?? PASTEL_TINTS.startup;
                return (
                  <article
                    key={cat.id}
                    className={styles.resultCard}
                    style={{ borderColor: tint.border }}
                  >
                    <div
                      className={styles.pastelFill}
                      style={{ background: tint.bg }}
                      aria-hidden="true"
                    />
                    <div className={styles.cardInnerContent}>
                      <div className={styles.resultHead}>
                        <div>
                          <p className={styles.cardCount} style={{ color: tint.accent }}>
                            {cat.services.length} matching services
                          </p>
                          <h3 className={styles.cardTitle}>{cat.title}</h3>
                        </div>
                        <ActionButton
                          onClick={() => askAbout(cat.contactOption, cat.title)}
                          variant="plum"
                          size="sm"
                          bordered={true}
                        >
                          Ask about this
                        </ActionButton>
                      </div>
                      <ul className={styles.chipGrid3}>
                        {cat.services.map((service) => (
                          <li key={service.name}>
                            <ServiceChipLink
                              icon={service.icon}
                              name={service.name}
                              href={service.href}
                              onClick={() => askAbout(cat.contactOption, service.name)}
                            />
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        ) : (
          <>
            {/* Desktop pure CSS sticky stack: heading + search pin above, cards stick in middle of screen */}
            <div className={styles.stackList}>
              {SERVICE_CATEGORIES.map((cat, idx) => {
                const tint = PASTEL_TINTS[cat.id] ?? PASTEL_TINTS.startup;
                const isSmaller = cat.services.length < 18;
                const displayNum = String(idx + 1).padStart(2, '0');
                return (
                  <div
                    key={cat.id}
                    className={styles.stickySlot}
                    style={{
                      zIndex: idx + 1,
                      height: `${uniformHeight}px`,
                    }}
                  >
                    <article
                      ref={(el) => {
                        cardRefs.current[idx] = el;
                      }}
                      className={styles.stackCard}
                      style={{
                        borderColor: tint.border,
                        height: `${uniformHeight}px`,
                        transform: `translateY(${idx * 7}px)`,
                      }}
                    >
                      <div
                        className={styles.pastelFill}
                        style={{ background: tint.bg }}
                        aria-hidden="true"
                      />

                      <div className={styles.cardGrid}>
                        <div className={styles.cardLeft}>
                          <div>
                            <p className={styles.cardCount} style={{ color: tint.accent }}>
                              {displayNum} / 07 · {cat.services.length} services
                            </p>
                            <h3 className={styles.cardTitle}>{cat.title}</h3>
                            <p className={styles.cardSummary}>{cat.summary}</p>
                          </div>

                          <div className={styles.bigIconWrap}>
                            <Image
                              src={cat.heroIcon}
                              alt=""
                              width={44}
                              height={44}
                              sizes="44px"
                              className={styles.bigIcon}
                              referrerPolicy="no-referrer"
                            />
                          </div>

                          <div>
                            <ActionButton
                              onClick={() => askAbout(cat.contactOption, cat.title)}
                              variant="plum"
                              size="sm"
                              bordered={true}
                            >
                              Ask about this
                            </ActionButton>
                          </div>
                        </div>

                        <div className={styles.cardRight}>
                          <ul
                            className={`${styles.chipGrid} ${
                              cat.services.length > 15 ? styles.chipGridDense : ''
                            }`}
                          >
                            {cat.services.map((service) => (
                              <li key={service.name}>
                                <ServiceChipLink
                                  icon={service.icon}
                                  name={service.name}
                                  href={service.href}
                                  onClick={() => askAbout(cat.contactOption, service.name)}
                                />
                              </li>
                            ))}
                          </ul>

                          {isSmaller && (
                            <span className={styles.faintNumber} aria-hidden="true">
                              {displayNum}
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>

            {/* Mobile Accordion */}
            <div className={styles.mobileAccordion}>
              {SERVICE_CATEGORIES.map((cat) => {
                const isOpen = openId === cat.id;
                const tint = PASTEL_TINTS[cat.id] ?? PASTEL_TINTS.startup;
                return (
                  <article
                    key={cat.id}
                    className={styles.accCard}
                    style={{ borderColor: tint.border }}
                  >
                    <div
                      className={styles.pastelFill}
                      style={{ background: tint.bg }}
                      aria-hidden="true"
                    />
                    <div className={styles.cardInnerContent}>
                      <button
                        type="button"
                        className={styles.accTrigger}
                        aria-expanded={isOpen}
                        onClick={() => setOpenId(isOpen ? '' : cat.id)}
                      >
                        <span className={styles.accMeta}>
                          <span className={styles.accIconWrap}>
                            <Image
                              src={cat.heroIcon}
                              alt=""
                              width={28}
                              height={28}
                              sizes="28px"
                              className={styles.accIcon}
                              referrerPolicy="no-referrer"
                            />
                          </span>
                          <span>
                            <span className={styles.accTitle}>{cat.title}</span>
                            <span className={styles.accCount} style={{ color: tint.accent }}>
                              {cat.services.length} services
                            </span>
                          </span>
                        </span>
                        <ChevronDown
                          size={20}
                          className={`${styles.accChevron} ${isOpen ? styles.accChevronOpen : ''}`}
                        />
                      </button>

                      {isOpen && (
                        <div className={styles.accBody}>
                          <ul className={styles.accList}>
                            {cat.services.map((service) => (
                              <li key={service.name}>
                                <ServiceChipLink
                                  icon={service.icon}
                                  name={service.name}
                                  href={service.href}
                                  onClick={() => askAbout(cat.contactOption, service.name)}
                                />
                              </li>
                            ))}
                          </ul>
                          <div>
                            <ActionButton
                              onClick={() => askAbout(cat.contactOption, cat.title)}
                              variant="plum"
                              size="sm"
                              bordered={true}
                            >
                              Ask about this
                            </ActionButton>
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
