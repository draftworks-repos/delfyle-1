'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ChevronRight, Menu, MessageCircle, X } from 'lucide-react';
import { COMPANY_INFO } from './data';
import styles from './PreviewChrome.module.css';

const NAV_ITEMS = [
  { label: 'Startup', href: '#services' },
  { label: 'Trademark', href: '#services' },
  { label: 'Registrations', href: '#services' },
  { label: 'GST', href: '#services' },
  { label: 'MCA', href: '#services' },
  { label: 'Compliance', href: '#services' },
  { label: 'Income Tax', href: '#services' },
  { label: 'About us', href: '#why-delfyle' },
  { label: 'Gallery', href: '#team' },
];

/**
 * Preview-only chrome matching your live header, marquee ticker, scroll progress
 * bar, and vertical WhatsApp tab. Delete this file and its import in HomePage.tsx
 * when pasting sections into your production site.
 */
export default function PreviewChrome() {
  const headerRef = useRef<HTMLElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const tickerTrackRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [waOpen, setWaOpen] = useState(false);

  // Direct DOM scroll updates with cached maxScroll: zero layout reads or React state on scroll
  useEffect(() => {
    let rafId = 0;
    let maxScroll = 1;

    const measureMaxScroll = () => {
      maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
    };

    const updateScrollUI = () => {
      rafId = 0;
      const scrollTop = window.scrollY || 0;
      const progress = Math.max(0, Math.min(1, scrollTop / maxScroll));

      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      if (headerRef.current) {
        headerRef.current.classList.toggle(styles.headerScrolled, scrollTop > 44);
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollUI);
      }
    };

    const handleResize = () => {
      measureMaxScroll();
      scheduleUpdate();
    };

    const handleVisibility = () => {
      tickerTrackRef.current?.classList.toggle(styles.tickerPaused, document.hidden);
    };

    measureMaxScroll();
    updateScrollUI();
    handleVisibility();

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            measureMaxScroll();
            scheduleUpdate();
          })
        : null;
    ro?.observe(document.body);

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const tickerText = 'Regularise your company compliance with Delfyle experts today';

  return (
    <>
      <div className={styles.topWrap}>
        <div className={styles.tickerBar} role="region" aria-label="Announcement">
          <div ref={tickerTrackRef} className={styles.tickerTrack}>
            {Array.from({ length: 6 }).map((_, idx) => (
              <span key={idx} className={styles.tickerItem}>
                {tickerText}
                <span className={styles.tickerDot} aria-hidden="true">•</span>
              </span>
            ))}
          </div>
        </div>

        <div className={styles.progressTrack} aria-hidden="true">
          <div ref={progressFillRef} className={styles.progressFill} />
        </div>

        <header
          ref={headerRef}
          className={styles.header}
          aria-label="Preview navigation"
        >
          <a href="#top" className={styles.brandLink} aria-label="Delfyle home">
            <Image
              src="/delfyle-logo/delfyle-logo.png"
              alt="Delfyle"
              width={1280}
              height={249}
              priority
              sizes="168px"
              className={styles.logo}
              referrerPolicy="no-referrer"
            />
          </a>

          <nav className={styles.nav} aria-label="Primary">
            {NAV_ITEMS.map((item) => (
              <a key={item.label} href={item.href} className={styles.navLink}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className={styles.actions}>
            <a href="#contact" className={styles.contactLink}>
              Contact us
            </a>
            <a href="#contact" className={styles.signInBtn}>
              Sign In
              <ChevronRight size={14} strokeWidth={2.4} aria-hidden="true" />
            </a>
          </div>

          <button
            type="button"
            className={styles.mobileToggle}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </header>

        {menuOpen && (
          <div className={`${styles.mobileDrawer} ${styles.mobileDrawerOpen}`}>
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className={styles.mobileLink}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <a
              href="#contact"
              className={styles.mobileLink}
              onClick={() => setMenuOpen(false)}
            >
              Contact us
            </a>
          </div>
        )}
      </div>

      <button
        type="button"
        className={styles.enquireTab}
        onClick={() => setWaOpen((prev) => !prev)}
        aria-expanded={waOpen}
      >
        Enquire now
      </button>

      {waOpen && (
        <aside className={styles.whatsappCard} aria-label="WhatsApp quick enquiry">
          <div className={styles.waHeader}>
            <h3 className={styles.waTitle}>Chat on WhatsApp</h3>
            <button
              type="button"
              className={styles.waClose}
              onClick={() => setWaOpen(false)}
              aria-label="Close WhatsApp box"
            >
              <X size={15} />
            </button>
          </div>
          <p className={styles.waDesc}>
            Talk directly with our CA, CS and legal desk in Kolkata for registrations, GST, trademarks or filings.
          </p>
          <a
            href={COMPANY_INFO.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.waCta}
          >
            <MessageCircle size={16} />
            Start WhatsApp chat
          </a>
        </aside>
      )}
    </>
  );
}
