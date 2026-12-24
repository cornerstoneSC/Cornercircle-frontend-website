import type { ReactNode } from "react";
import { isGoogleBookingUrl } from "./useConsultationRequest";
import styles from "./CompanionshipDetailsPage.module.css";

/** Opens the Google booking page, or goes to the form on this page when no booking page is set. */
export default function ConsultationLink({ googleBookingUrl, children }: { googleBookingUrl?: string; children: ReactNode }) {
  const opensGoogle = isGoogleBookingUrl(googleBookingUrl);
  return <a href={opensGoogle ? googleBookingUrl : "#consultation"} {...(opensGoogle && { target: "_blank", rel: "noreferrer" })} className={styles.button}><span>{children}{opensGoogle && <span className="sr-only"> (opens in a new tab)</span>}</span></a>;
}
