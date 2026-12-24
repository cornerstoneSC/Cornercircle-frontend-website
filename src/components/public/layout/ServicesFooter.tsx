import Link from "next/link";
import styles from "./ServicesLayout.module.css";

export default function ServicesFooter() {
  return <footer className={styles.footer}>
    <div className={styles.inner}>
      <p>© {new Date().getFullYear()} Cornerstone Social Circle</p>
      <nav aria-label="Footer navigation"><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link></nav>
    </div>
  </footer>;
}
