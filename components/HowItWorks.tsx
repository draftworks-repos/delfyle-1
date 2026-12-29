'use client';

import { useEffect, useRef, useState } from 'react';
import { BadgeCheck, Check, FileUp, MessageSquare } from 'lucide-react';
import { PROCESS_STEPS } from './data';
import { SectionHeading, useFadeUpOnce } from './MotionPrimitives';
import styles from './HowItWorks.module.css';

const STEP_DURATION_MS = 1500;
const PAUSE_DURATION_MS = 2200;

export default function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useFadeUpOnce(containerRef);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const raf = window.requestAnimationFrame(() => setActiveStep(PROCESS_STEPS.length));
      return () => window.cancelAnimationFrame(raf);
    }

    if (typeof IntersectionObserver === 'undefined') {
      const raf = window.requestAnimationFrame(() => setIsVisible(true));
      return () => window.cancelAnimationFrame(raf);
    }

    let isIntersecting = false;
    const syncVisibility = () => {
      setIsVisible(isIntersecting && !document.hidden);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isIntersecting = entry.isIntersecting;
        syncVisibility();
      },
      { threshold: 0 }
    );

    observer.observe(node);
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let timer: number;
    const isLast = activeStep >= PROCESS_STEPS.length;

    if (isLast) {
      timer = window.setTimeout(() => {
        setActiveStep(0);
      }, PAUSE_DURATION_MS);
    } else {
      timer = window.setTimeout(() => {
        setActiveStep((prev) => prev + 1);
      }, activeStep === 0 ? 350 : STEP_DURATION_MS);
    }

    return () => window.clearTimeout(timer);
  }, [activeStep, isVisible]);

  const progressScale =
    activeStep <= 1
      ? 0
      : Math.min(activeStep - 1, PROCESS_STEPS.length - 1) / (PROCESS_STEPS.length - 1);

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className={styles.section}
      aria-labelledby="how-heading"
    >
      <div ref={containerRef} className={styles.container}>
        <SectionHeading
          id="how-heading"
          text="What happens after you contact us"
        />

        <div className={styles.timelineWrap}>
          <div className={styles.connectorTrack} aria-hidden="true">
            <div
              className={styles.connectorFill}
              style={{ transform: `scaleX(${progressScale.toFixed(4)})` }}
            />
          </div>

          <ol className={styles.list}>
            {PROCESS_STEPS.map((step, index) => {
              const isDone = activeStep >= index + 1;
              return (
                <li key={step.number} className={styles.stepItem}>
                  <div
                    className={`${styles.node} ${isDone ? styles.nodeDone : ''}`}
                    aria-hidden="true"
                  >
                    {isDone ? (
                      <Check size={20} strokeWidth={2.6} />
                    ) : (
                      <span>{step.number}</span>
                    )}
                  </div>

                  <article
                    data-step-active={isDone ? 'true' : 'false'}
                    className={`${styles.card} ${isDone ? styles.cardDone : ''}`}
                  >
                    <div className={styles.miniStage} aria-hidden="true">
                      {index === 0 && (
                        <div className={styles.chatMock}>
                          <span className={styles.chatAvatar}>
                            <MessageSquare size={14} strokeWidth={2.2} />
                          </span>
                          <div className={styles.chatBubble}>
                            <span className={styles.chatTextLine} />
                            <span className={`${styles.chatTextLine} ${styles.chatTextShort}`} />
                          </div>
                        </div>
                      )}

                      {index === 1 && (
                        <div className={styles.checklistMock}>
                          <div className={`${styles.checkRow} ${styles.checkRow1}`}>
                            <span className={styles.checkCircle}>
                              <Check size={10} strokeWidth={3} />
                            </span>
                            <span className={styles.checkLine} />
                          </div>
                          <div className={`${styles.checkRow} ${styles.checkRow2}`}>
                            <span className={styles.checkCircle}>
                              <Check size={10} strokeWidth={3} />
                            </span>
                            <span className={`${styles.checkLine} ${styles.checkLineMed}`} />
                          </div>
                          <div className={`${styles.checkRow} ${styles.checkRow3}`}>
                            <span className={styles.checkCircle}>
                              <Check size={10} strokeWidth={3} />
                            </span>
                            <span className={`${styles.checkLine} ${styles.checkLineShort}`} />
                          </div>
                        </div>
                      )}

                      {index === 2 && (
                        <div className={styles.uploadMock}>
                          <div className={styles.uploadIconRow}>
                            <span className={styles.uploadChip}>
                              <FileUp size={15} strokeWidth={2.1} />
                            </span>
                            <div className={styles.uploadLines}>
                              <span className={styles.uploadName} />
                              <div className={styles.uploadTrack}>
                                <span className={styles.uploadFill} />
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {index === 3 && (
                        <div className={styles.stampMock}>
                          <div className={styles.stampSheet}>
                            <span className={styles.stampLine} />
                            <span className={`${styles.stampLine} ${styles.stampLineShort}`} />
                          </div>
                          <span className={styles.completedStamp}>
                            <BadgeCheck size={13} strokeWidth={2.4} />
                            <span>Completed</span>
                          </span>
                        </div>
                      )}
                    </div>

                    <div className={styles.cardCopy}>
                      <h3 className={styles.stepTitle}>{step.title}</h3>
                      <p className={styles.stepDesc}>{step.description}</p>
                    </div>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
