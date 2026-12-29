'use client';

import Image from 'next/image';
import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { CLIENT_REVIEWS } from './data';
import { SectionHeading, useFadeUpOnce } from './MotionPrimitives';
import styles from './Reviews.module.css';

const DECK_ANGLES = [0, -6.5, 5.5, -4, 4.5, -7, 3.5, -2.5];

export default function Reviews() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReduced = useReducedMotion();
  const total = CLIENT_REVIEWS.length;

  useFadeUpOnce(containerRef);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const activeReview = CLIENT_REVIEWS[activeIndex];
  const paragraphs = activeReview.text.split(/\n+/);

  return (
    <section
      id="reviews"
      className={styles.section}
      aria-labelledby="reviews-heading"
    >
      <div ref={containerRef} className={styles.container}>
        <SectionHeading
          id="reviews-heading"
          eyebrow="Google reviews"
          text="What clients say"
        />

        <div className={styles.stage}>
          <div className={styles.deckWrap}>
            <div className={styles.deck} role="region" aria-label="Reviewer photos">
              {CLIENT_REVIEWS.map((review, index) => {
                const offset = (index - activeIndex + total) % total;
                const isFront = offset === 0;
                const visibleDepth = Math.min(offset, 4);
                const rotate = isFront ? 0 : DECK_ANGLES[offset % DECK_ANGLES.length];
                const scale = isFront ? 1 : 1 - visibleDepth * 0.045;
                const translateX = isFront ? 0 : visibleDepth * 10 * (offset % 2 === 0 ? 1 : -1);
                const translateY = isFront ? 0 : visibleDepth * 8;
                const zIndex = total - offset;
                const opacity = offset > 4 ? 0 : 1 - visibleDepth * 0.1;

                return (
                  <motion.div
                    key={review.name}
                    className={styles.deckCard}
                    style={{ zIndex }}
                    animate={{
                      rotate,
                      scale,
                      x: translateX,
                      y: translateY,
                      opacity,
                    }}
                    transition={
                      prefersReduced
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 250, damping: 24, mass: 0.9 }
                    }
                  >
                    <button
                      type="button"
                      className={styles.deckCardBtn}
                      onClick={isFront ? goNext : () => setActiveIndex(index)}
                      aria-label={
                        isFront
                          ? `Show next review after ${review.name}`
                          : `Show review from ${review.name}`
                      }
                    >
                      <Image
                        src={review.photo}
                        alt={review.name}
                        fill
                        sizes="(max-width: 600px) 236px, 310px"
                        className={styles.deckImg}
                        referrerPolicy="no-referrer"
                      />
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </div>

          <div className={styles.panel} aria-live="polite">
            <div className={styles.panelTop}>
              <div className={styles.reviewerBlock}>
                <AnimatePresence mode="wait">
                  <motion.h3
                    key={activeReview.name}
                    className={styles.reviewerName}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, filter: 'blur(10px)' }}
                    animate={{ opacity: 1, filter: 'blur(0px)' }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, filter: 'blur(10px)' }}
                    transition={{ duration: 0.4 }}
                  >
                    {activeReview.name}
                  </motion.h3>
                </AnimatePresence>

                <div className={styles.starsRow} aria-label={`${activeReview.rating} out of 5 stars`}>
                  {Array.from({ length: activeReview.rating }).map((_, idx) => (
                    <Star key={idx} size={16} fill="currentColor" strokeWidth={1.6} aria-hidden="true" />
                  ))}
                </div>
              </div>

              <div className={styles.googleBadge}>
                <Image
                  src="/icon/google-icon.png"
                  alt=""
                  width={598}
                  height={417}
                  sizes="18px"
                  className={styles.googleIcon}
                  referrerPolicy="no-referrer"
                />
                <span>Google review</span>
              </div>
            </div>

            <div className={styles.quoteWrap}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeIndex}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, filter: 'blur(10px)' }}
                  animate={{ opacity: 1, filter: 'blur(0px)' }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, filter: 'blur(10px)' }}
                  transition={{ duration: 0.4 }}
                >
                  {paragraphs.map((para, pIdx) => (
                    <p
                      key={pIdx}
                      className={styles.quotePara}
                      style={pIdx > 0 ? { marginTop: 12 } : undefined}
                    >
                      {para}
                    </p>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className={styles.controlsBar}>
              <div className={styles.avatarStrip} role="tablist" aria-label="Jump to review">
                {CLIENT_REVIEWS.map((review, idx) => (
                  <button
                    key={review.name}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeIndex}
                    aria-label={`Read review from ${review.name}`}
                    className={`${styles.avatarBtn} ${idx === activeIndex ? styles.avatarActive : ''}`}
                    onClick={() => setActiveIndex(idx)}
                  >
                    <span className={styles.avatarFrame}>
                      <Image
                        src={review.photo}
                        alt=""
                        fill
                        sizes="(max-width: 600px) 34px, 40px"
                        className={styles.avatarImg}
                        referrerPolicy="no-referrer"
                      />
                    </span>
                  </button>
                ))}
              </div>

              <div className={styles.navGroup}>
                <button
                  type="button"
                  className={styles.arrowBtn}
                  onClick={goPrev}
                  aria-label="Previous review"
                >
                  <ChevronLeft size={19} strokeWidth={2.2} />
                </button>
                <span className={styles.counter}>
                  {activeIndex + 1} / {total}
                </span>
                <button
                  type="button"
                  className={styles.arrowBtn}
                  onClick={goNext}
                  aria-label="Next review"
                >
                  <ChevronRight size={19} strokeWidth={2.2} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
