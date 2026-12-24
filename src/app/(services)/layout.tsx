import type { ReactNode } from "react";
import ServicesFooter from "@/components/public/layout/ServicesFooter";
import ServicesHeader from "@/components/public/layout/ServicesHeader";

/** Services has its own header and footer, separate from the social circle pages. */
export default function ServicesLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main-content" className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-md bg-[#392a21] px-4 py-3 text-sm font-semibold text-white transition-transform focus:translate-y-0">
        Skip to main content
      </a>
      <ServicesHeader googleBookingUrl={process.env.GOOGLE_APPOINTMENT_SCHEDULE_URL} />
      <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#faf7ef]">{children}</main>
      <ServicesFooter />
    </>
  );
}
