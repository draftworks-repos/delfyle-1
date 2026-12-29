'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COMPANY_INFO, DASHBOARD_ROWS, type DashboardRow } from './data';
import { filterDashboardRows } from '../lib/homepage-logic';
import { ActionButton } from './MotionPrimitives';
import styles from './Hero.module.css';

gsap.registerPlugin(ScrollTrigger);

const FILTER_TABS = [
  'All filings',
  'Startup',
  'Trademark',
  'Registration',
  'GST',
  'MCA',
  'Compliance',
  'Income Tax',
] as const;
type FilterTab = (typeof FILTER_TABS)[number];

const STATUS_SUMMARY: Array<{
  status: DashboardRow['status'];
  label: string;
  barClass: string;
}> = [
  { status: 'Certificate issued', label: 'Certificate issued', barClass: styles.barIssued },
  { status: 'Filed', label: 'Filed', barClass: styles.barFiled },
  { status: 'Documents needed', label: 'Documents needed', barClass: styles.barNeeded },
  { status: 'Scheduled', label: 'Scheduled', barClass: styles.barScheduled },
];

const STATUS_CLASS: Record<DashboardRow['status'], string> = {
  'Certificate issued': styles.status_issued,
  Filed: styles.status_filed,
  'Documents needed': styles.status_needed,
  Scheduled: styles.status_scheduled,
};

const HEADING_LEAD = ['Your', 'CA,', 'CS', 'and', 'legal', 'team,'];
const HEADING_HIGHLIGHT = ['all', 'in', 'one', 'place'];

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const stageTriggerRef = useRef<HTMLDivElement>(null);
  const dashTiltRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<FilterTab>('All filings');
  const [activeStatus, setActiveStatus] = useState<DashboardRow['status'] | 'All'>('All');
  const [badgeExpanded, setBadgeExpanded] = useState(false);

  const categoryRows = useMemo(
    () => filterDashboardRows(DASHBOARD_ROWS, activeTab, 'All'),
    [activeTab]
  );

  const visibleRows = useMemo(
    () => filterDashboardRows(DASHBOARD_ROWS, activeTab, activeStatus).slice(0, 5),
    [activeTab, activeStatus]
  );

  const statusCounts = useMemo(() => {
    const counts: Record<DashboardRow['status'], number> = {
      'Certificate issued': 0,
      Filed: 0,
      'Documents needed': 0,
      Scheduled: 0,
    };
    for (const row of DASHBOARD_ROWS) {
      counts[row.status] += 1;
    }
    return counts;
  }, []);

  // Expand hero badge 1s after hero appears so "businesses served" slides in
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setBadgeExpanded(true);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, []);

  // Play hero background video only while section is on screen (and tab visible)
  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section || typeof IntersectionObserver === 'undefined') return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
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

  // Entrance sequence: badge drops in, heading reveals word by word from blur,
  // text & buttons rise, then dashboard slides up.
  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.fromTo(
          '[data-hero-badge]',
          { y: -20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, clearProps: 'transform,opacity' },
          0.05
        )
          .fromTo(
            '[data-hero-word]',
            { y: 18, opacity: 0, filter: 'blur(10px)' },
            {
              y: 0,
              opacity: 1,
              filter: 'blur(0px)',
              duration: 0.6,
              stagger: 0.055,
              clearProps: 'filter,transform,opacity',
            },
            0.16
          )
          .fromTo(
            '[data-hero-rise]',
            { y: 18, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              stagger: 0.09,
              clearProps: 'transform,opacity',
            },
            0.52
          );
      });

      return () => mm.revert();
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Scroll straightening: trigger on untransformed outer wrapper; completely flat when its top reaches viewport center
  useEffect(() => {
    const trigger = stageTriggerRef.current;
    const tiltTarget = dashTiltRef.current;
    if (!trigger || !tiltTarget) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        const applyTilt = (progress: number) => {
          if (progress >= 0.999) {
            tiltTarget.style.transform = 'none';
            return;
          }
          const clamped = Math.max(0, Math.min(1, progress));
          const rotateX = 16 * (1 - clamped);
          const scale = 0.96 + 0.04 * clamped;
          tiltTarget.style.transform = `perspective(1400px) rotateX(${rotateX.toFixed(3)}deg) scale(${scale.toFixed(4)})`;
        };

        const st = ScrollTrigger.create({
          trigger,
          start: 0,
          end: () => {
            const topDoc = trigger.getBoundingClientRect().top + window.scrollY;
            return Math.max(180, topDoc - window.innerHeight * 0.5);
          },
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => applyTilt(self.progress),
          onRefresh: (self) => applyTilt(self.progress),
        });

        applyTilt(st.progress);
      });

      mm.add('(max-width: 767px), (prefers-reduced-motion: reduce)', () => {
        tiltTarget.style.transform = 'none';
      });

      return () => mm.revert();
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const scrollToServices = () => {
    const target = document.getElementById('services');
    if (target) target.scrollIntoView({ block: 'start' });
  };

  const handleStatusToggle = (status: DashboardRow['status']) => {
    setActiveStatus((prev) => (prev === status ? 'All' : status));
  };

  return (
    <section ref={sectionRef} id="top" className={styles.heroSection}>
      <div className={styles.panelWrap}>
        {/* Rounded overflow-hidden video box sitting cleanly behind the hero & upper half of dashboard */}
        <div className={styles.videoBox} aria-hidden="true">
          <video
            ref={videoRef}
            src="/Backgrounds/hero-bg.mp4"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className={styles.bgVideo}
          />
          <div className={styles.bgVeil} />
        </div>

        <div className={styles.inner}>
          <div className={styles.copyWrap}>
            <p
              data-hero-badge
              data-expanded={badgeExpanded ? 'true' : 'false'}
              className={`${styles.pill} ${badgeExpanded ? styles.pillExpanded : ''}`}
            >
              <span className={styles.pillCount}>1,500+</span>
              <span className={styles.pillReveal}>
                <span className={styles.pillRevealInner}>businesses served</span>
              </span>
            </p>

            <h1 className={styles.title}>
              {HEADING_LEAD.map((word, idx) => (
                <span key={`lead-${idx}`} data-hero-word className={styles.wordUnit}>
                  {word}{' '}
                </span>
              ))}
              <span className={styles.highlight}>
                {HEADING_HIGHLIGHT.map((word, idx) => (
                  <span key={`hi-${idx}`} data-hero-word className={styles.wordUnit}>
                    {word}
                    {idx < HEADING_HIGHLIGHT.length - 1 ? ' ' : ''}
                  </span>
                ))}
              </span>
            </h1>

            <p data-hero-rise className={styles.subtitle}>
              Company registration, trademarks, GST, income tax and MCA filings for startups, SMEs and institutions, handled by one team.
            </p>

            <div data-hero-rise className={styles.ctaRow}>
              <ActionButton
                href={COMPANY_INFO.whatsappUrl}
                external
                variant="plum"
                bordered={true}
              >
                Talk to an expert
              </ActionButton>
              <ActionButton
                onClick={scrollToServices}
                variant="white"
                bordered={false}
              >
                Find your service
              </ActionButton>
            </div>
          </div>

          {/* Untransformed outer wrapper triggers ScrollTrigger; inner ref tilts; innermost handles entrance slide */}
          <div ref={stageTriggerRef} className={styles.stageWrap}>
            <div ref={dashTiltRef} className={styles.dashOuter}>
              <div data-hero-dash-enter>
                {/* Desktop v1 Dashboard */}
                <div className={`${styles.dashboard} ${styles.dashboardDesktop}`}>
                  <aside className={styles.sidebar} aria-label="Sample filing categories">
                    <Image
                      src="/delfyle-logo/delfyle-logo.png"
                      alt="Delfyle"
                      width={1280}
                      height={249}
                      sizes="124px"
                      className={styles.sideLogo}
                      referrerPolicy="no-referrer"
                    />
                    <p className={styles.sideLabel}>Categories</p>
                    <nav className={styles.sideNav}>
                      {FILTER_TABS.map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          className={`${styles.sideBtn} ${
                            activeTab === tab ? styles.sideBtnActive : ''
                          }`}
                          aria-pressed={activeTab === tab}
                          onClick={() => setActiveTab(tab)}
                        >
                          {tab}
                        </button>
                      ))}
                    </nav>
                  </aside>

                  <div className={styles.dashMain}>
                    <div className={styles.dashTop}>
                      <div className={styles.dashHeadingRow}>
                        <h2 className={styles.dashTitle}>Your services</h2>
                        <span className={styles.sampleTag}>Sample view</span>
                      </div>
                      <p className={styles.dashMeta}>Kolkata, India · Since 2020</p>
                    </div>

                    {/* Four clickable status blocks with progress bars */}
                    <div className={styles.statusGrid} role="group" aria-label="Filter by status">
                      {STATUS_SUMMARY.map(({ status, label, barClass }) => {
                        const count = statusCounts[status];
                        const ratio = Math.round((count / DASHBOARD_ROWS.length) * 100);
                        const isSelected = activeStatus === status;
                        return (
                          <button
                            key={status}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => handleStatusToggle(status)}
                            className={`${styles.statusBlock} ${
                              isSelected ? styles.statusBlockActive : ''
                            }`}
                          >
                            <span className={styles.statusBlockLabel}>{label}</span>
                            <span className={styles.statusBlockCount}>{count}</span>
                            <span className={styles.statusBlockTrack} aria-hidden="true">
                              <span
                                className={`${styles.statusBlockFill} ${barClass}`}
                                style={{ width: `${ratio}%` }}
                              />
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className={styles.tableWrap}>
                      <table className={styles.table}>
                        <thead>
                          <tr>
                            <th scope="col">Service</th>
                            <th scope="col">Category</th>
                            <th scope="col">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {visibleRows.length === 0 ? (
                            <tr className={styles.tableRow}>
                              <td colSpan={3} className={styles.emptyCell}>
                                No {activeTab} filings in “{activeStatus}”.{' '}
                                <button
                                  type="button"
                                  className={styles.resetFilterBtn}
                                  onClick={() => setActiveStatus('All')}
                                >
                                  Show all ({categoryRows.length})
                                </button>
                              </td>
                            </tr>
                          ) : (
                            visibleRows.map((row) => (
                              <tr key={row.service} className={styles.tableRow}>
                                <td>
                                  <div className={styles.serviceCell}>
                                    <span className={styles.rowIconWrap}>
                                      <Image
                                        src={row.icon}
                                        alt=""
                                        width={24}
                                        height={24}
                                        sizes="24px"
                                        className={styles.rowIcon}
                                        referrerPolicy="no-referrer"
                                      />
                                    </span>
                                    <span>
                                      <span className={styles.serviceName}>{row.service}</span>
                                      <span className={styles.serviceNote}>{row.note}</span>
                                    </span>
                                  </div>
                                </td>
                                <td>
                                  <span className={styles.categoryLabel}>{row.category}</span>
                                </td>
                                <td>
                                  <span
                                    className={`${styles.statusChip} ${STATUS_CLASS[row.status]}`}
                                  >
                                    {row.status}
                                  </span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Separate compact mobile dashboard (< 768px): title + 4 status rows, no sidebar/table/scrollbar */}
                <div className={styles.dashboardMobile}>
                  <div className={styles.mobileDashHeader}>
                    <h2 className={styles.mobileDashTitle}>Your services</h2>
                    <span className={styles.sampleTag}>Sample view</span>
                  </div>
                  <div className={styles.mobileStatusList}>
                    {STATUS_SUMMARY.map(({ status, label, barClass }) => {
                      const count = statusCounts[status];
                      const ratio = Math.round((count / DASHBOARD_ROWS.length) * 100);
                      return (
                        <div key={status} className={styles.mobileStatusRow}>
                          <div className={styles.mobileStatusMeta}>
                            <span className={styles.mobileStatusLabel}>{label}</span>
                            <span className={styles.mobileStatusCount}>{count}</span>
                          </div>
                          <div className={styles.statusBlockTrack} aria-hidden="true">
                            <div
                              className={`${styles.statusBlockFill} ${barClass}`}
                              style={{ width: `${ratio}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
