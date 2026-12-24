import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { CurrentServicesContent } from "@/lib/services-content";
import EditableText from "./EditableText";
import { isGoogleBookingUrl } from "./booking-url";
import styles from "./ServicesHomePage.module.css";

type CombinedServicesPageProps = {
  googleBookingUrl?: string;
  content: CurrentServicesContent;
  onEditCopy?: (field: string, value: string) => void;
  photoControls?: Partial<Record<keyof CurrentServicesContent["images"], ReactNode>>;
};

const services = [
  { key: "companionship", image: "mainHero", alt: "Two smiling women sitting together at a Cornerstone Social Circle gathering", href: "/services/companionship" },
  { key: "event", image: "eventCard", alt: "A thoughtfully arranged social gathering for older adults and their community", href: "/services/event-planning" },
] as const;

export default function CombinedServicesPage({ googleBookingUrl, content, onEditCopy, photoControls }: CombinedServicesPageProps) {
  const copy = (field: string, options?: { multiline?: boolean; maxLength?: number }) => onEditCopy
    ? <EditableText value={content.copy[field]} label={field} onChange={(next) => onEditCopy(field, next)} {...options} />
    : content.copy[field];
  const long = { multiline: true, maxLength: 700 };
  const { hourlyRate, minimum, startingTotal } = content.companionship;
  const opensGoogle = isGoogleBookingUrl(googleBookingUrl);

  const rows: { label: string; cells: [ReactNode, ReactNode] }[] = [
    { label: "For", cells: [copy("companionshipSummaryFor", long), copy("eventSummaryFor", long)] },
    { label: "Includes", cells: [copy("companionshipSummaryIncludes", long), copy("eventSummaryIncludes", long)] },
    { label: "Price", cells: [`${hourlyRate} an hour. ${minimum}. ${startingTotal}.`, copy("eventSummaryPrice", long)] },
    { label: "Next step", cells: [copy("companionshipSummaryNext", long), copy("eventSummaryNext", long)] },
  ];

  return <div className={styles.page}>
    <h1 className={styles.title}>{copy("servicesTitle", { maxLength: 120 })}</h1>

    {/* On phones visitors pick one service at a time. The editor keeps everything visible. */}
    {!onEditCopy && <>
      {services.map(({ key }, index) => <input key={key} type="radio" name="service" id={`pick-${key}`} className={styles.pick} defaultChecked={index === 0} />)}
      <div className={styles.picker}>
        {services.map(({ key }) => <label key={key} htmlFor={`pick-${key}`}>{content.copy[`${key}CardTitle`]}</label>)}
      </div>
    </>}

    <div className={styles.doors}>
      {services.map(({ key, image, alt, href }, index) => <article key={key} className={styles.door}>
        <div className={styles.photo}>
          <Image src={content.images[image]} alt={alt} fill loading="eager" sizes="(max-width: 760px) 100vw, (max-width: 1136px) 50vw, 500px" unoptimized={content.images[image].startsWith("blob:")} />
          {photoControls?.[image]}
        </div>
        <div className={styles.doorText}>
          <div className={styles.doorHead}>
            <h2>{copy(`${key}CardTitle`)}</h2>
            <Link href={href} className={styles.button} aria-label={content.copy[`${key}CardLink`]}>{copy("exploreLabel", { maxLength: 20 })} <ArrowRight size={20} aria-hidden="true" /></Link>
          </div>
          <p>{copy(`${key}CardDescription`, long)}</p>
          {!onEditCopy && <dl className={styles.facts}>
            {rows.map(({ label, cells }) => <div key={label}><dt>{label}</dt><dd>{cells[index]}</dd></div>)}
          </dl>}
        </div>
      </article>)}
    </div>

    <section className={`${styles.inner} ${styles.compare} ${onEditCopy ? "" : styles.wideOnly}`} aria-label="Compare our services">
      <table>
        <thead><tr><td />{services.map(({ key }) => <th key={key} scope="col">{content.copy[`${key}CardTitle`]}</th>)}</tr></thead>
        <tbody>{rows.map(({ label, cells }) => <tr key={label}>
          <th scope="row">{label}</th>
          {cells.map((cell, index) => <td key={services[index].key} data-service={content.copy[`${services[index].key}CardTitle`]}>{cell}</td>)}
        </tr>)}</tbody>
      </table>
    </section>

    <section id="questions" className={styles.questions} aria-labelledby="questions-heading">
      <div className={`${styles.inner} ${styles.questionsInner}`}>
        <div>
          <h2 id="questions-heading">{copy("questionsTitle", { maxLength: 120 })}</h2>
          <p>{copy("questionsIntro", long)}</p>
        </div>
        <div>
          {([["question1", "boundaryText"], ["question2", "question2Answer"], ["question3", "question3Answer"], ["question4", "question4Answer"]] as const).map(([question, answer], index) => onEditCopy
            // Answers stay open in the admin editor so every line can be edited.
            ? <div key={question} className={styles.question}><h3>{copy(question, { maxLength: 160 })}</h3><p>{copy(answer, long)}</p></div>
            : <details key={question} className={styles.question} open={index === 0}><summary>{copy(question)}<ChevronDown size={22} aria-hidden="true" /></summary><p>{copy(answer)}</p></details>)}
        </div>
      </div>
    </section>

    <section className={styles.talk} aria-labelledby="talk-heading">
      <h2 id="talk-heading">{copy("bookingHeroTitle", { maxLength: 120 })}</h2>
      <p>{copy("bookingHeroText", long)}</p>
      <a href={opensGoogle ? googleBookingUrl : "/services/companionship#consultation"} {...(opensGoogle && { target: "_blank", rel: "noreferrer" })} className={styles.button}><span>{copy("mainPrimaryCta", { maxLength: 100 })}{opensGoogle && <span className="sr-only"> (opens in a new tab)</span>}</span></a>
    </section>
  </div>;
}
