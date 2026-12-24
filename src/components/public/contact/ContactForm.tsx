"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { createConsultation, questionPrefix } from "@/services/service-consultations.service";
import styles from "./ContactPage.module.css";

type ContactFormProps = {
  email?: string;
  enabled?: boolean;
  openingSoonLabel: string;
  openingSoonTitle: string;
  openingSoonDescription: string;
  onEdit?: (field: "openingSoonLabel" | "openingSoonTitle" | "openingSoonDescription", value: string) => void;
};

export default function ContactForm({ email, enabled = true, openingSoonLabel, openingSoonTitle, openingSoonDescription, onEdit }: ContactFormProps) {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  // Set at once, unlike state, so a fast double-click cannot send the message twice.
  const sending = useRef(false);
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (sent) successRef.current?.focus(); }, [sent]);

  const available = enabled && Boolean(email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
  const editable = (field: "openingSoonLabel" | "openingSoonTitle" | "openingSoonDescription") => ({
    contentEditable: Boolean(onEdit),
    suppressContentEditableWarning: true,
    onBlur: onEdit ? (event: React.FocusEvent<HTMLElement>) => onEdit(field, event.currentTarget.innerText) : undefined,
  });

  if (!available) {
    return (
      <section className={styles.form} aria-labelledby="contact-opening-soon">
        <div>
          <p className={styles.formNotice} {...editable("openingSoonLabel")}>{openingSoonLabel}</p>
          <h2 id="contact-opening-soon" {...editable("openingSoonTitle")}>{openingSoonTitle}</h2>
          <p {...editable("openingSoonDescription")}>{openingSoonDescription}</p>
          {email && (
            <p className={styles.directEmail}>
              <a href={`mailto:${email}`}>{email}</a>
            </p>
          )}
        </div>
      </section>
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // The admin editor shows this same form, so it must never send from there.
    if (onEdit || sending.current) return;
    sending.current = true;

    const fields = new FormData(event.currentTarget);
    const value = (name: string) => String(fields.get(name) || "");
    setBusy(true);
    setFailed(false);
    try {
      await createConsultation({
        type: "COMPANIONSHIP",
        name: value("name"),
        email: value("email"),
        phone: value("phone"),
        notes: `${questionPrefix.contact}Subject: ${value("topic")}\n\n${value("message")}`,
        website: value("website"),
      });
      setSent(true);
    } catch {
      setFailed(true);
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div ref={successRef} className={`${styles.form} ${styles.sent}`} role="status" tabIndex={-1}>
        <div>
          <h2>Thank you</h2>
          <p>We&apos;ve received your message and we&apos;ll get back to you by email.</p>
        </div>
        <button type="button" onClick={() => setSent(false)}>Send another message</button>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={submit} aria-label="Contact enquiry">
      <label>
        <span>Your name</span>
        <input name="name" autoComplete="name" required maxLength={120} />
      </label>

      <label>
        <span>Email address</span>
        <input name="email" type="email" autoComplete="email" required maxLength={180} />
      </label>

      <label>
        <span>Phone (optional)</span>
        <input name="phone" type="tel" autoComplete="tel" maxLength={40} />
      </label>

      <label>
        <span>Subject of inquiry</span>
        <select name="topic" defaultValue="" required>
          <option value="" disabled>Select a subject</option>
          <option>Events and membership</option>
          <option>Senior companionship</option>
          <option>Partnerships</option>
          <option>General question</option>
        </select>
      </label>

      <label>
        <span>How can we help?</span>
        <textarea name="message" rows={4} required maxLength={2900} />
      </label>

      <label className={styles.honeypot} aria-hidden="true">
        Website
        <input name="website" autoComplete="off" tabIndex={-1} />
      </label>

      <button type="submit" disabled={busy}>{busy ? "Sending…" : "Send message"}</button>

      {failed && (
        <p className={styles.formError} role="alert">
          We couldn&apos;t send your message. Please try again, or email us directly below.
        </p>
      )}

      <p className={styles.directEmail}>
        Prefer to email us directly? <a href={`mailto:${email}`}>{email}</a>
      </p>
    </form>
  );
}
