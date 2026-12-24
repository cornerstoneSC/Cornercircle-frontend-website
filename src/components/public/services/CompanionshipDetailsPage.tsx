"use client";

import type { ReactNode } from "react";
import { Check, X } from "lucide-react";
import type { CurrentServicesContent } from "@/lib/services-content";
import ConsultationLink from "./ConsultationLink";
import EditableText from "./EditableText";
import OptionPicker, { type CopyRenderer } from "./OptionPicker";
import QuestionForm from "./QuestionForm";
import styles from "./CompanionshipDetailsPage.module.css";

const optionNumbers = [1, 2, 3, 4, 5, 6] as const;
type OptionNumber = (typeof optionNumbers)[number];
type CompanionshipField = "hourlyRate" | "minimum" | "startingTotal" | "primaryCta";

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
  const { companionship } = content;
  const long = { multiline: true, maxLength: 700 };

  const copy: CopyRenderer = (field, options) => onEditCopy
    ? <EditableText value={content.copy[field]} label={field} onChange={(next) => onEditCopy(field, next)} {...options} />
    : keepTogether(content.copy[field]);
  const detail = (field: CompanionshipField, options: { multiline?: boolean; maxLength?: number } = { maxLength: 100 }) => onEdit
    ? <EditableText value={companionship[field]} label={`Companionship ${field}`} onChange={(next) => onEdit(field, next)} {...options} />
    : keepTogether(companionship[field]);

  return <div className={styles.page}>
    <section className={styles.hero} aria-labelledby="companionship-title">
      <div className={styles.inner}><h1 id="companionship-title">Personal Companionship</h1></div>
    </section>

    <OptionPicker heading={copy("companionshipOptionsEyebrow", { maxLength: 80 })} numbers={optionNumbers} copyPrefix="option" imagePrefix="companionshipOption" content={content} copy={copy} editing={!!onEditCopy} photoControl={optionPhotoControl} />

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
          <ConsultationLink googleBookingUrl={googleBookingUrl}>{detail("primaryCta")}</ConsultationLink>
        </div>
      </div>
    </section>

    <section className={styles.booking} aria-labelledby="boundary-heading">
      <div className={`${styles.inner} ${styles.columns}`}>
        <div className={styles.boundary}>
          <h2 id="boundary-heading">{copy("boundaryTitle")}</h2>
          <p>{copy("boundaryIntro", long)}</p>
          <ul className={styles.reasons}>{[1, 2].map((number) => <li key={number}>{number === 1 ? <Check size={20} aria-hidden="true" /> : <X size={20} aria-hidden="true" />}<span><strong>{copy(`boundaryItem${number}Title`)}</strong><br />{copy(`boundaryItem${number}Text`, long)}</span></li>)}</ul>
        </div>
        <div id="consultation" className={styles.form}>
          <QuestionForm title={copy("companionshipConsultTitle", { maxLength: 80 })} note={copy("bookingFormNote", long)} />
        </div>
      </div>
    </section>
  </div>;
}
