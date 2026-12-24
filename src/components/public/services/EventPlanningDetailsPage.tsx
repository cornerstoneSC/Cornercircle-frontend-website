"use client";

import type { ReactNode } from "react";
import { Check } from "lucide-react";
import type { CurrentServicesContent } from "@/lib/services-content";
import ConsultationLink from "./ConsultationLink";
import EditableText from "./EditableText";
import OptionPicker, { type CopyRenderer } from "./OptionPicker";
import QuestionForm from "./QuestionForm";
import styles from "./CompanionshipDetailsPage.module.css";

const optionNumbers = [1, 2, 3, 4] as const;
type OptionNumber = (typeof optionNumbers)[number];

type EventPlanningDetailsPageProps = {
  googleBookingUrl?: string;
  content: CurrentServicesContent;
  onEdit?: (field: string, value: string) => void;
  onEditCopy?: (field: string, value: string) => void;
  optionPhotoControl?: (number: OptionNumber) => ReactNode;
};

/** Keeps phrases such as "30-minute" from breaking across two lines. */
const keepTogether = (text: string) => text.replace(/(\d)-(?=\w)/g, "$1‑");

export default function EventPlanningDetailsPage({ googleBookingUrl, content, onEdit, onEditCopy, optionPhotoControl }: EventPlanningDetailsPageProps) {
  const long = { multiline: true, maxLength: 700 };
  const copy: CopyRenderer = (field, options) => onEditCopy
    ? <EditableText value={content.copy[field]} label={field} onChange={(next) => onEditCopy(field, next)} {...options} />
    : keepTogether(content.copy[field]);
  const consultation = content.eventPlanning.primaryCta;

  return <div className={styles.page}>
    <section className={styles.hero} aria-labelledby="event-planning-title">
      <div className={styles.inner}><h1 id="event-planning-title">Event Planning</h1></div>
    </section>

    <OptionPicker heading="Event planning options" numbers={optionNumbers} copyPrefix="experience" imagePrefix="eventOption" content={content} copy={copy} editing={!!onEditCopy} photoControl={optionPhotoControl} />

    <section className={styles.audience} aria-labelledby="event-audience-heading">
      <div className={`${styles.inner} ${styles.columns}`}>
        <div>
          <h2 id="event-audience-heading">{copy("eventAudienceTitle", { multiline: true })}</h2>
          <ul>{[1, 2, 3, 4].map((number) => <li key={number}><Check size={22} aria-hidden="true" /><span>{copy(`eventAudience${number}`, { multiline: true, maxLength: 240 })}</span></li>)}</ul>
        </div>
        <div className={styles.price}>
          <p className={`${styles.rate} ${styles.rateText}`}>{copy("eventPriceTitle", { maxLength: 60 })}</p>
          <p className={styles.lead}>{copy("eventPriceText", long)}</p>
          <p>{copy("eventPriceNote", long)}</p>
          <ConsultationLink googleBookingUrl={googleBookingUrl}>{onEdit ? <EditableText value={consultation} label="Event planning primaryCta" onChange={(next) => onEdit("primaryCta", next)} maxLength={100} /> : keepTogether(consultation)}</ConsultationLink>
        </div>
      </div>
    </section>

    <section className={styles.booking} aria-labelledby="event-consultation-heading">
      <div className={`${styles.inner} ${styles.columns}`}>
        <div className={styles.boundary}>
          <h2 id="event-consultation-heading">{copy("eventConsultTitle")}</h2>
          <p>{copy("eventConsultDescription", long)}</p>
          <ul className={styles.reasons}>{[1, 2, 3].map((number) => <li key={number}><Check size={20} aria-hidden="true" /><span><strong>{copy(`eventConsultItem${number}Title`)}</strong><br />{copy(`eventConsultItem${number}Text`, long)}</span></li>)}</ul>
        </div>
        <div id="consultation" className={styles.form}>
          <QuestionForm type="event" title={content.copy.optionButtonLabel} note={copy("bookingFormNote", long)} />
        </div>
      </div>
    </section>
  </div>;
}
