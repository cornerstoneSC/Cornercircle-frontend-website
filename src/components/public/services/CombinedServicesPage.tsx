import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { CurrentServicesContent } from "@/lib/services-content";
import AskAboutLink from "./AskAboutLink";
import BookingCard from "./BookingCard";
import EditableText from "./EditableText";
import styles from "./ServicesPage.module.css";

type CombinedServicesPageProps = {
  googleBookingUrl?: string;
  content: CurrentServicesContent;
  onEditCopy?: (field: string, value: string) => void;
  photoControls?: Partial<Record<keyof CurrentServicesContent["images"], ReactNode>>;
};

export default function CombinedServicesPage({ googleBookingUrl, content, onEditCopy, photoControls }: CombinedServicesPageProps) {
  const copy = (field: string, options?: { multiline?: boolean; maxLength?: number }) => onEditCopy
    ? <EditableText value={content.copy[field]} label={field} onChange={(next) => onEditCopy(field, next)} {...options} />
    : content.copy[field];
  const long = { multiline: true, maxLength: 700 };
  const { hourlyRate, minimum, startingTotal } = content.companionship;

  const services = [
    { key: "companionship", service: "companionship", image: "companionshipCard", alt: "An older adult enjoying time with her companion", href: "/services/companionship", price: `${hourlyRate} an hour. ${minimum}. ${startingTotal}.` },
    { key: "event", service: "event", image: "eventCard", alt: "A thoughtfully arranged social gathering for older adults and their community", href: "/services/event-planning", price: copy("eventSummaryPrice", long) },
  ] as const;

  return <div className={styles.page}>
    <section id="consultation" className={styles.hero} aria-labelledby="services-title">
      <div className={styles.heroInner}>
        <div className={styles.heroCopy}>
          <h1 id="services-title">{copy("bookingHeroTitle", { maxLength: 120 })}</h1>
          <p>{copy("bookingHeroText", long)}</p>
          <div className={styles.heroPhoto}>
            <Image src={content.images.mainHero} alt="Members of the Cornerstone Social Circle community enjoying time together" fill priority sizes="(max-width: 900px) 100vw, 45vw" unoptimized={content.images.mainHero.startsWith("blob:")} />
            {photoControls?.mainHero}
          </div>
        </div>
        <BookingCard googleBookingUrl={googleBookingUrl} title={copy("bookingFormTitle", { maxLength: 80 })} note={copy("bookingFormNote", long)} />
      </div>
    </section>

    <section className={styles.services} aria-labelledby="compare-heading">
      <h2 id="compare-heading">{copy("compareTitle", { maxLength: 120 })}</h2>
      <div className={styles.serviceGrid}>
        {services.map(({ key, service, image, alt, href, price }) => <article key={key} className={styles.service}>
          <div className={styles.servicePhoto}>
            <Image src={content.images[image]} alt={alt} fill sizes="(max-width: 900px) 100vw, 45vw" unoptimized={content.images[image].startsWith("blob:")} />
            {photoControls?.[image]}
          </div>
          <div className={styles.serviceBody}>
            <h3>{copy(`${key}CardTitle`)}</h3>
            <p>{copy(`${key}CardDescription`, long)}</p>
            <dl>
              <div><dt>For</dt><dd>{copy(`${key}SummaryFor`, long)}</dd></div>
              <div><dt>Includes</dt><dd>{copy(`${key}SummaryIncludes`, long)}</dd></div>
              <div><dt>Price</dt><dd>{price}</dd></div>
              <div><dt>Next step</dt><dd>{copy(`${key}SummaryNext`, long)}</dd></div>
            </dl>
            <div className={styles.serviceActions}>
              <AskAboutLink service={service} className={styles.ask}>{copy(`${key}Ask`, { maxLength: 60 })}</AskAboutLink>
              <Link href={href} className={styles.explore}>{copy(`${key}CardLink`)} <ArrowRight size={18} aria-hidden="true" /></Link>
            </div>
          </div>
        </article>)}
      </div>
    </section>

    <section className={styles.questions} aria-labelledby="questions-heading">
      <div className={styles.questionsInner}>
        <div>
          <h2 id="questions-heading">{copy("questionsTitle", { maxLength: 120 })}</h2>
          <p>{copy("questionsIntro", long)}</p>
        </div>
        <div className={styles.questionList}>
          {([["question1", "boundaryText"], ["question2", "question2Answer"], ["question3", "question3Answer"], ["question4", "question4Answer"]] as const).map(([question, answer], index) => onEditCopy
            // Answers stay open in the admin editor so every line can be edited.
            ? <div key={question} className={styles.question}><h3>{copy(question, { maxLength: 160 })}</h3><p>{copy(answer, long)}</p></div>
            : <details key={question} className={styles.question} open={index === 0}><summary>{copy(question)}<ChevronDown size={22} aria-hidden="true" /></summary><p>{copy(answer)}</p></details>)}
        </div>
      </div>
    </section>
  </div>;
}
