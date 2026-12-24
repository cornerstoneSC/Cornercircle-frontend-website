"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { MailCheck } from "lucide-react";
import { questionPrefix } from "@/services/service-consultations.service";
import useConsultationRequest, { type ServiceType } from "./useConsultationRequest";
import styles from "./ServicesPage.module.css";

/** Sends a visitor's question to the admin Consultations list, marked as a question. */
export default function QuestionForm({ type = "companionship", title, note }: { type?: ServiceType; title: ReactNode; note: ReactNode }) {
  const { submitted, setSubmitted, busy, error, submit } = useConsultationRequest(type, questionPrefix[type]);
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (submitted) successRef.current?.focus(); }, [submitted]);

  if (submitted) return <div ref={successRef} className={`${styles.card} ${styles.success}`} role="status" tabIndex={-1}>
    <MailCheck aria-hidden="true" />
    <h2>Thank you</h2>
    <p>We’ve received your question and we’ll get back to you.</p>
    <button type="button" className={styles.again} onClick={() => setSubmitted(false)}>Ask another question</button>
  </div>;

  return <form className={styles.card} onSubmit={submit} aria-labelledby="question-title">
    <h2 id="question-title">{title}</h2>
    <div className={styles.pair}>
      <label className={styles.field}><span>Name</span><input name="name" autoComplete="name" required maxLength={120} /></label>
      <label className={styles.field}><span>Phone number</span><input name="phone" type="tel" autoComplete="tel" inputMode="tel" required maxLength={40} /></label>
    </div>
    <label className={styles.field}><span>Email address</span><input name="email" type="email" autoComplete="email" required maxLength={180} /></label>
    {type === "event" && <label className={styles.field}><span>Retirement home or organization</span><input name="organization" autoComplete="organization" required maxLength={180} /></label>}
    <label className={styles.field}><span>Your question</span><textarea name="notes" rows={4} required maxLength={2900} /></label>
    <label className={styles.honeypot} aria-hidden="true">Website<input name="website" autoComplete="off" tabIndex={-1} /></label>
    {error && <p className={styles.error} role="alert">{error}</p>}
    <button type="submit" className={styles.submit} disabled={busy}>{busy ? "Sending…" : "Send my question"}</button>
    <p className={styles.note}>{note}</p>
  </form>;
}
