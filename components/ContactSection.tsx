'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check, ChevronDown, Mail, MapPin, Phone } from 'lucide-react';
import {
  COMPANY_INFO,
  CONTACT_SERVICE_OPTIONS,
  type ContactServiceOption,
} from './data';
import {
  validateContactForm,
  type ContactFormErrors,
  type ContactFormPayload,
} from '@/lib/homepage-logic';
import { ActionButton, SectionHeading } from './MotionPrimitives';
import styles from './ContactSection.module.css';

gsap.registerPlugin(ScrollTrigger);

const DynamicPhoneField = dynamic(() => import('./DynamicPhoneField'), {
  ssr: false,
  loading: () => <div className={styles.phoneSkeleton} aria-hidden="true" />,
});

/**
 * Isolated submission helper. Swap this single function body to connect
 * the form to your Next.js API route or CRM endpoint.
 */
export async function submitContactInquiry(
  payload: ContactFormPayload
): Promise<{ ok: true; referenceId: string }> {
  await new Promise((resolve) => setTimeout(resolve, 1100));
  const suffix = String(Date.now()).slice(-5);
  void payload;
  return { ok: true, referenceId: `DF-${suffix}` };
}

interface ContactSectionProps {
  selectedService: ContactServiceOption;
  prefillMessage: string;
  selectionToken: number;
}

export default function ContactSection({
  selectedService,
  prefillMessage,
  selectionToken,
}: ContactSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState<ContactServiceOption>(selectedService);
  const [message, setMessage] = useState(prefillMessage);
  const [appliedToken, setAppliedToken] = useState(selectionToken);

  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitState, setSubmitState] = useState<'idle' | 'submitting' | 'sent'>('idle');
  const [submitError, setSubmitError] = useState('');
  const [showPortalNote, setShowPortalNote] = useState(false);

  if (selectionToken !== appliedToken) {
    setAppliedToken(selectionToken);
    setService(selectedService);
    setMessage(prefillMessage);
    setSubmitState('idle');
    setSubmitError('');
  }

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 961px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '[data-contact-left]',
          { x: -64, y: 20, opacity: 0 },
          {
            x: 0,
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: gridRef.current,
              start: 'top 82%',
              once: true,
            },
          }
        );

        gsap.fromTo(
          '[data-contact-right]',
          { x: 64, y: 36, opacity: 0 },
          {
            x: 0,
            y: 0,
            opacity: 1,
            duration: 0.85,
            delay: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: gridRef.current,
              start: 'top 82%',
              once: true,
            },
          }
        );
      });

      return () => mm.revert();
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload: ContactFormPayload = {
      firstName,
      lastName,
      phone,
      email,
      service,
      message,
    };

    const validation = validateContactForm(payload);
    setErrors(validation);
    setSubmitError('');

    if (Object.keys(validation).length > 0) {
      return;
    }

    setSubmitState('submitting');
    try {
      await submitContactInquiry(payload);
      setSubmitState('sent');
    } catch {
      setSubmitState('idle');
      setSubmitError('Something went wrong. Please try again or reach us on WhatsApp.');
    }
  };

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setPhone('');
    setEmail('');
    setMessage('');
    setErrors({});
    setSubmitError('');
    setSubmitState('idle');
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      className={styles.section}
      aria-labelledby="contact-heading"
    >
      <div className={styles.container}>
        <SectionHeading
          id="contact-heading"
          text="Start your service"
        />

        <div ref={gridRef} className={styles.grid}>
          <div data-contact-left className={styles.formCardOuter}>
            <div className={styles.formCard}>
              {submitState === 'sent' ? (
                <div className={styles.thankYou} role="status" aria-live="polite">
                  <div className={styles.thankIcon} aria-hidden="true">
                    <Check size={30} strokeWidth={2.5} />
                  </div>
                  <h3 className={styles.thankTitle}>Thank you</h3>
                  <p className={styles.thankText}>
                    We have received your request for <strong>{service}</strong>. Our team will get back to you shortly with the checklist and details.
                  </p>
                  <ActionButton onClick={resetForm} variant="plum" size="sm">
                    Send another request
                  </ActionButton>
                </div>
              ) : (
                <>
                  <div className={styles.formHeader}>
                    <h3 className={styles.formTitle}>Start your service</h3>
                    <p className={styles.formSubtitle}>
                      Tell us what you need help with and how to reach you.
                    </p>
                  </div>

                  <form className={styles.form} onSubmit={handleSubmit} noValidate>
                    <div className={styles.rowTwo}>
                      <div className={styles.field}>
                        <label htmlFor="cf-first-name" className={styles.label}>
                          First name
                        </label>
                        <input
                          id="cf-first-name"
                          type="text"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="First name"
                          className={`${styles.input} ${errors.firstName ? styles.inputError : ''}`}
                          autoComplete="given-name"
                        />
                        {errors.firstName && (
                          <span className={styles.errorText}>{errors.firstName}</span>
                        )}
                      </div>

                      <div className={styles.field}>
                        <label htmlFor="cf-last-name" className={styles.label}>
                          Last name
                        </label>
                        <input
                          id="cf-last-name"
                          type="text"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          placeholder="Last name"
                          className={`${styles.input} ${errors.lastName ? styles.inputError : ''}`}
                          autoComplete="family-name"
                        />
                        {errors.lastName && (
                          <span className={styles.errorText}>{errors.lastName}</span>
                        )}
                      </div>
                    </div>

                    <div className={styles.rowTwo}>
                      <div className={`${styles.field} ${styles.phoneFieldWrap}`}>
                        <label htmlFor="cf-phone" className={styles.label}>
                          Phone number
                        </label>
                        <div
                          className={`${styles.phoneLibWrap} ${errors.phone ? styles.phoneRowError : ''}`}
                        >
                          <DynamicPhoneField
                            value={phone}
                            onChange={setPhone}
                          />
                        </div>
                        {errors.phone && (
                          <span className={styles.errorText}>{errors.phone}</span>
                        )}
                      </div>

                      <div className={styles.field}>
                        <label htmlFor="cf-email" className={styles.label}>
                          Email address
                        </label>
                        <input
                          id="cf-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@company.com"
                          className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                          autoComplete="email"
                        />
                        {errors.email && (
                          <span className={styles.errorText}>{errors.email}</span>
                        )}
                      </div>
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="cf-service" className={styles.label}>
                        Service needed
                      </label>
                      <div className={styles.selectWrap}>
                        <select
                          id="cf-service"
                          value={service}
                          onChange={(e) =>
                            setService(e.target.value as ContactServiceOption)
                          }
                          className={`${styles.select} ${errors.service ? styles.inputError : ''}`}
                        >
                          {CONTACT_SERVICE_OPTIONS.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={18}
                          className={styles.selectChevron}
                          aria-hidden="true"
                        />
                      </div>
                      {errors.service && (
                        <span className={styles.errorText}>{errors.service}</span>
                      )}
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="cf-message" className={styles.label}>
                        Message (optional)
                      </label>
                      <textarea
                        id="cf-message"
                        rows={3}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share a few words about your business or filing"
                        className={styles.textarea}
                      />
                    </div>

                    {submitError && <p className={styles.submitError}>{submitError}</p>}

                    <div className={styles.submitRow}>
                      <p className={styles.submitNote}>
                        {submitState === 'submitting'
                          ? 'Sending your inquiry...'
                          : 'Click the send button to reach our team.'}
                      </p>

                      <ActionButton
                        type="submit"
                        variant="plum"
                        bordered={false}
                        icon="send"
                        disabled={submitState === 'submitting'}
                        loading={submitState === 'submitting'}
                        ariaLabel={submitState === 'submitting' ? 'Sending inquiry' : 'Send inquiry'}
                      >
                        Send inquiry
                      </ActionButton>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>

          <div data-contact-right className={styles.infoCardOuter}>
            <div className={styles.infoCard}>
              <h3 className={styles.infoTitle}>Ready to connect?</h3>
              <p className={styles.infoDesc}>
                Speak directly with our CA, CS and legal desk in Kolkata for registrations, returns and ongoing compliance.
              </p>

              <div className={styles.registerRow}>
                <ActionButton
                  onClick={() => setShowPortalNote((prev) => !prev)}
                  variant="white"
                  size="sm"
                  bordered={true}
                  className={styles.registerBtn}
                >
                  Register now
                </ActionButton>
              </div>

              {showPortalNote && (
                <div className={styles.portalNote} role="status">
                  Client onboarding is handled directly by our team. Send the form or message us to begin.
                  <a
                    href={COMPANY_INFO.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.portalLink}
                  >
                    Open WhatsApp chat
                  </a>
                </div>
              )}

              <div className={styles.contactList}>
                <div className={styles.contactItem}>
                  <span className={styles.contactIcon} aria-hidden="true">
                    <Phone size={18} strokeWidth={2} />
                  </span>
                  <div>
                    <p className={styles.contactLabel}>Phone</p>
                    <div className={styles.contactLinksStack}>
                      {COMPANY_INFO.phones.map((item) => (
                        <a key={item.href} href={item.href} className={styles.contactLink}>
                          {item.display}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                <div className={styles.contactItem}>
                  <span className={styles.contactIcon} aria-hidden="true">
                    <Mail size={18} strokeWidth={2} />
                  </span>
                  <div>
                    <p className={styles.contactLabel}>Email</p>
                    <div className={styles.contactLinksStack}>
                      <a
                        href={`mailto:${COMPANY_INFO.email}`}
                        className={styles.contactLink}
                      >
                        {COMPANY_INFO.email}
                      </a>
                    </div>
                  </div>
                </div>

                <div className={styles.contactItem}>
                  <span className={styles.contactIcon} aria-hidden="true">
                    <MapPin size={18} strokeWidth={2} />
                  </span>
                  <div>
                    <p className={styles.contactLabel}>Office</p>
                    <p className={styles.contactValue}>{COMPANY_INFO.address}</p>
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
