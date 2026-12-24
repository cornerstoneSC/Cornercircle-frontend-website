"use client";

import Image from "next/image";
import { useState, type MouseEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Check, ChevronRight } from "lucide-react";
import type { CurrentServicesContent } from "@/lib/services-content";
import BookingCard from "./BookingCard";
import EditableText from "./EditableText";
import styles from "./CompanionshipDetailsPage.module.css";

const optionNumbers = [1, 2, 3, 4, 5, 6] as const;
type OptionNumber = (typeof optionNumbers)[number];
type CompanionshipField = "description" | "hourlyRate" | "minimum" | "startingTotal" | "primaryCta";

type CompanionshipDetailsPageProps = {
  googleBookingUrl?: string;
  content: CurrentServicesContent;
  onEdit?: (field: string, value: string) => void;
  onEditAudience?: (index: number, value: string) => void;
  onEditCopy?: (field: string, value: string) => void;
  optionPhotoControl?: (number: OptionNumber) => ReactNode;
};

/** Keeps phrases such as "30-minute" from breaking across two lines. */
const keepTogether = (text: string) => text.replace(/(\d)-(?=\w)/g, "$1‑");

export default function CompanionshipDetailsPage({ googleBookingUrl, content, onEdit, onEditAudience, onEditCopy, optionPhotoControl }: CompanionshipDetailsPageProps) {
  const [selected, setSelected] = useState<OptionNumber>(1);
  const { companionship, images } = content;
  const long = { multiline: true, maxLength: 700 };

  const copy = (field: string, options?: { multiline?: boolean; maxLength?: number }) => onEditCopy
    ? <EditableText value={content.copy[field]} label={field} onChange={(next) => onEditCopy(field, next)} {...options} />
    : keepTogether(content.copy[field]);
  const detail = (field: CompanionshipField, options: { multiline?: boolean; maxLength?: number } = { maxLength: 100 }) => onEdit
    ? <EditableText value={companionship[field]} label={`Companionship ${field}`} onChange={(next) => onEdit(field, next)} {...options} />
    : keepTogether(companionship[field]);

  function choose(number: OptionNumber, event: MouseEvent<HTMLButtonElement>) {
    // On phones the open option sits inside the list, so closing it would move the tapped name off screen.
    const button = event.currentTarget;
    const before = button.getBoundingClientRect().top;
    flushSync(() => setSelected(number));
    window.scrollBy({ top: button.getBoundingClientRect().top - before, behavior: "instant" });
  }

  function jumpTo(number: OptionNumber, event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    flushSync(() => setSelected(number));
    const button = document.querySelector<HTMLButtonElement>(`[aria-controls="companionship-option-${number}"]`);
    button?.focus({ preventScroll: true });
    // On phones the option opens under its own name, so go straight to that name.
    const target = window.matchMedia("(max-width: 900px)").matches ? button : document.getElementById("options");
    target?.scrollIntoView();
  }

  return <div className={styles.page}>
    <section className={styles.hero} aria-labelledby="companionship-title">
      <div className={`${styles.inner} ${styles.heroText}`}>
        <h1 id="companionship-title">Personal Companionship</h1>
        <div>
          <p className={styles.lead}>{detail("description", { multiline: true, maxLength: 400 })}</p>
          <a href="#consultation" className={styles.button}>{detail("primaryCta")}</a>
          <p><strong>{companionship.hourlyRate} an hour.</strong> {companionship.minimum}. {companionship.startingTotal}.</p>
        </div>
      </div>
    </section>
    <div className={styles.inner}>
      <nav className={styles.bar} aria-label="Jump to a companionship option">
        {optionNumbers.map((number) => <a key={number} href="#options" onClick={(event) => jumpTo(number, event)}>{content.copy[`option${number}Title`].replaceAll("-", "‑")}<ChevronRight size={20} aria-hidden="true" /></a>)}
      </nav>
    </div>

    <section id="options" className={`${styles.inner} ${styles.options}`} aria-labelledby="options-heading">
      <h2 id="options-heading">{copy("companionshipOptionsEyebrow", { maxLength: 80 })}</h2>
      {optionNumbers.map((number) => {
        const open = selected === number;
        const image = images[`companionshipOption${number}`];
        return <div key={number} className={styles.option}>
          <button type="button" aria-expanded={open} aria-controls={`companionship-option-${number}`} onClick={(event) => choose(number, event)}>
            {content.copy[`option${number}Title`]}<ChevronRight size={24} aria-hidden="true" />
          </button>
          <article id={`companionship-option-${number}`} hidden={!open}>
            {(image || optionPhotoControl) && <div className={styles.optionPhoto}>
              {image ? <Image src={image} alt="" fill sizes="(max-width: 900px) 100vw, 770px" unoptimized={image.startsWith("blob:")} /> : <p>No picture yet. Visitors see only the text.</p>}
              {optionPhotoControl?.(number)}
            </div>}
            <div className={styles.optionText}>
              <div>
                <h3>{copy(`option${number}Title`, { maxLength: 60 })}</h3>
                <p className={styles.summary}>{copy(`option${number}Text`, long)}</p>
                <p>{copy(`option${number}Description`, { multiline: true })}</p>
              </div>
              <div>
                <ul className={styles.reasons}>{[1, 2, 3, 4].map((reason) => <li key={reason}><Check size={20} aria-hidden="true" /><span>{copy(`option${number}Reason${reason}`)}</span></li>)}</ul>
                <a href="#consultation" className={styles.button} aria-label={onEditCopy ? undefined : `${content.copy.bookNowLabel}: ${content.copy[`option${number}Title`]}`}>{copy("bookNowLabel", { maxLength: 30 })}</a>
              </div>
            </div>
          </article>
        </div>;
      })}
    </section>

    <section className={styles.audience} aria-labelledby="audience-heading">
      <div className={`${styles.inner} ${styles.columns}`}>
        <div>
          <h2 id="audience-heading">{copy("audienceTitle", { multiline: true })}</h2>
          <ul>{companionship.audience.map((item, index) => <li key={index}><Check size={22} aria-hidden="true" /><span>{onEditAudience ? <EditableText value={item} label={`Audience item ${index + 1}`} onChange={(next) => onEditAudience(index, next)} multiline maxLength={240} /> : item}</span></li>)}</ul>
        </div>
        <div className={styles.price}>
          <p className={styles.rate}>{detail("hourlyRate")} <span>/ hour</span></p>
          <p className={styles.lead}>{detail("minimum")}. {detail("startingTotal")}.</p>
          <p>{copy("pricingNote", long)}</p>
          <a href="#consultation" className={styles.button}>{detail("primaryCta")}</a>
        </div>
      </div>
    </section>

    <section className={`${styles.inner} ${styles.process}`} aria-labelledby="process-heading">
      <h2 id="process-heading">{copy("companionshipProcessTitle")}</h2>
      <ol>{[1, 2, 3, 4].map((step) => <li key={step}><h3>{copy(`companionshipProcess${step}Title`)}</h3><p>{copy(`companionshipProcess${step}Text`, long)}</p></li>)}</ol>
    </section>

    <section className={styles.booking} aria-labelledby="boundary-heading">
      <div className={`${styles.inner} ${styles.columns}`}>
        <div className={styles.boundary}>
          <h2 id="boundary-heading">{copy("boundaryTitle")}</h2>
          <p>{copy("boundaryText", long)}</p>
          <p>{copy("boundaryFocus", long)}</p>
        </div>
        <div id="consultation" className={styles.form}>
          <BookingCard companionshipOnly googleBookingUrl={googleBookingUrl} title={copy("companionshipConsultTitle", { maxLength: 80 })} note={copy("bookingFormNote", long)} />
        </div>
      </div>
    </section>
  </div>;
}
