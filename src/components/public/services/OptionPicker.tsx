"use client";

import Image from "next/image";
import { useState, type MouseEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Check, ChevronRight } from "lucide-react";
import type { CurrentServicesContent } from "@/lib/services-content";
import styles from "./CompanionshipDetailsPage.module.css";

export type CopyRenderer = (field: string, options?: { multiline?: boolean; maxLength?: number }) => ReactNode;

type OptionPickerProps<N extends number> = {
  heading: ReactNode;
  numbers: readonly N[];
  /** Start of the copy fields, such as "option" for option1Title. */
  copyPrefix: "option" | "experience";
  imagePrefix: "companionshipOption" | "eventOption";
  content: CurrentServicesContent;
  copy: CopyRenderer;
  editing: boolean;
  photoControl?: (number: N) => ReactNode;
};

/** Option names on the left; the chosen option's picture, details and button on the right. */
export default function OptionPicker<N extends number>({ heading, numbers, copyPrefix, imagePrefix, content, copy, editing, photoControl }: OptionPickerProps<N>) {
  const [selected, setSelected] = useState<N>(numbers[0]);

  function choose(number: N, event: MouseEvent<HTMLButtonElement>) {
    // On phones the open option sits inside the list, so closing it would move the tapped name off screen.
    const button = event.currentTarget;
    const before = button.getBoundingClientRect().top;
    flushSync(() => setSelected(number));
    window.scrollBy({ top: button.getBoundingClientRect().top - before, behavior: "instant" });
  }

  return <section id="options" className={`${styles.inner} ${styles.options}`} aria-labelledby="options-heading">
    <h2 id="options-heading">{heading}</h2>
    {numbers.map((number) => {
      const open = selected === number;
      const field = `${copyPrefix}${number}`;
      const image = (content.images as Record<string, string>)[`${imagePrefix}${number}`];
      return <div key={number} className={styles.option}>
        <button type="button" aria-expanded={open} aria-controls={`service-option-${number}`} onClick={(event) => choose(number, event)}>
          {content.copy[`${field}Title`]}<ChevronRight size={24} aria-hidden="true" />
        </button>
        <article id={`service-option-${number}`} hidden={!open}>
          {(image || photoControl) && <div className={styles.optionPhoto}>
            {image ? <Image src={image} alt="" fill sizes="(max-width: 900px) 100vw, 770px" unoptimized={image.startsWith("blob:")} /> : <p>No picture yet. Visitors see only the text.</p>}
            {photoControl?.(number)}
          </div>}
          <div className={styles.optionText}>
            <div>
              <h3>{copy(`${field}Title`, { maxLength: 60 })}</h3>
              <p className={styles.summary}>{copy(`${field}Text`, { multiline: true, maxLength: 700 })}</p>
              <p>{copy(`${field}Description`, { multiline: true })}</p>
            </div>
            <div>
              <ul className={styles.reasons}>{[1, 2, 3, 4].map((reason) => <li key={reason}><Check size={20} aria-hidden="true" /><span>{copy(`${field}Reason${reason}`)}</span></li>)}</ul>
              <a href="#consultation" className={styles.button} aria-label={editing ? undefined : `${content.copy.optionButtonLabel}: ${content.copy[`${field}Title`]}`}>{copy("optionButtonLabel", { maxLength: 30 })}</a>
            </div>
          </div>
        </article>
      </div>;
    })}
  </section>;
}
