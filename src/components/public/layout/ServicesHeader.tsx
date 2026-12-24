"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { isGoogleBookingUrl } from "@/components/public/services/booking-url";
import styles from "./ServicesLayout.module.css";

const links = [
  { label: "Companionship", href: "/services/companionship" },
  { label: "Event planning", href: "/services/event-planning" },
  { label: "Questions", href: "/services#questions" },
];

export default function ServicesHeader({ googleBookingUrl }: { googleBookingUrl?: string }) {
  const pathname = usePathname();
  const opensGoogle = isGoogleBookingUrl(googleBookingUrl);

  return <>
    <div className={styles.strip}>
      <div className={styles.inner}><Link href="/" className={styles.back}><ArrowLeft size={20} aria-hidden="true" />Back to the social circle</Link></div>
    </div>
    <header className={styles.header}>
      <div className={`${styles.inner} ${styles.bar}`}>
        <Link href="/services" className={styles.brand} aria-label="Cornerstone Social Circle Services">
          <Image src="/logo/cornerstone-logo-navbar-full.png" alt="" width={1791} height={528} sizes="200px" loading="eager" />
          <span>Services</span>
        </Link>
        <nav className={styles.nav} aria-label="Services">
          {links.map(({ label, href }) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>)}
        </nav>
        <a href={opensGoogle ? googleBookingUrl : "/services/companionship#consultation"} {...(opensGoogle && { target: "_blank", rel: "noreferrer" })} className={styles.book}>
          Book a free consultation{opensGoogle && <span className="sr-only"> (opens in a new tab)</span>}
        </a>
      </div>
    </header>
  </>;
}
