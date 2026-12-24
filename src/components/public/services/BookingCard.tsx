"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { CalendarCheck, ExternalLink } from "lucide-react";
import { CHOOSE_SERVICE_EVENT } from "./AskAboutLink";
import useConsultationRequest, { isGoogleBookingUrl, localToday, type ServiceType } from "./useConsultationRequest";
import styles from "./ServicesPage.module.css";

export default function BookingCard({ googleBookingUrl, title, note }: { googleBookingUrl?: string; title: ReactNode; note: ReactNode }) {
  const { type, setType, submitted, setSubmitted, busy, error, submit } = useConsultationRequest("companionship");
  const successRef = useRef<HTMLDivElement>(null);
  const hasCalendar = isGoogleBookingUrl(googleBookingUrl);

  useEffect(() => { if (submitted) successRef.current?.focus(); }, [submitted]);
  useEffect(() => {
    const choose = (event: Event) => {
      setType((event as CustomEvent<ServiceType>).detail);
      setSubmitted(false);
    };
    window.addEventListener(CHOOSE_SERVICE_EVENT, choose);
    return () => window.removeEventListener(CHOOSE_SERVICE_EVENT, choose);
  }, [setType, setSubmitted]);

  if (submitted) return <div ref={successRef} className={`${styles.card} ${styles.success}`} role="status" tabIndex={-1}>
    <CalendarCheck aria-hidden="true" />
    <h2>{hasCalendar ? "Now choose your time" : "Request received"}</h2>
    <p>Your information is saved, but your appointment is not confirmed yet. {hasCalendar ? "Choose an available 30-minute time on the Cornerstone Social Circle calendar." : "Contact us and we’ll help you confirm a 30-minute time."}</p>
    {hasCalendar
      ? <a className={styles.submit} href={googleBookingUrl} target="_blank" rel="noreferrer">Choose an appointment time <ExternalLink size={18} aria-hidden="true" /></a>
      : <Link className={styles.submit} href="/contact">Contact us to confirm a time</Link>}
    <button type="button" className={styles.again} onClick={() => setSubmitted(false)}>Submit another request</button>
  </div>;

  return <form className={styles.card} onSubmit={submit} aria-labelledby="booking-title">
    <h2 id="booking-title">{title}</h2>
    <fieldset className={styles.choice}>
      <legend>I’d like to talk about</legend>
      <div>
        <label><input type="radio" name="service-type" checked={type === "companionship"} onChange={() => setType("companionship")} />Companionship</label>
        <label><input type="radio" name="service-type" checked={type === "event"} onChange={() => setType("event")} />An event</label>
      </div>
    </fieldset>
    <div className={styles.pair}>
      <label className={styles.field}><span>Name</span><input name="name" autoComplete="name" required maxLength={120} /></label>
      <label className={styles.field}><span>Email</span><input name="email" type="email" autoComplete="email" required maxLength={180} /></label>
    </div>
    <label className={styles.field}><span>Phone <small>(optional)</small></span><input name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={40} /></label>
    {type === "event" && <label className={styles.field}><span>Retirement home or organization</span><input name="organization" autoComplete="organization" required maxLength={180} /></label>}
    <details className={styles.extra}>
      <summary>Add a preferred date or message <small>(optional)</small></summary>
      <div>
        <label className={styles.field}><span>Preferred date <small>(not confirmed)</small></span><input name="preferredDate" type="date" min={localToday()} suppressHydrationWarning /></label>
        <label className={styles.field}><span>How can we help?</span><textarea name="notes" rows={3} maxLength={3000} /></label>
      </div>
    </details>
    <label className={styles.honeypot} aria-hidden="true">Website<input name="website" autoComplete="off" tabIndex={-1} /></label>
    {error && <p className={styles.error} role="alert">{error}</p>}
    <button type="submit" className={styles.submit} disabled={busy}>{busy ? "Saving request…" : hasCalendar ? "See available times" : "Send my consultation request"}</button>
    <p className={styles.note}>{note}</p>
  </form>;
}
