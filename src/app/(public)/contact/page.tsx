import type { Metadata } from "next";
import ContactPage from "@/components/public/contact/ContactPage";
import { getContactContent } from "@/services/contact-page.service";
import { servicesPublicEnabled } from "@/lib/services-release";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Cornerstone Social Circle about events, membership, or companionship services.",
  alternates: { canonical: "/contact" },
};

export default async function ContactRoute() {
  const content = await getContactContent().catch(() => undefined);
  return (
    <ContactPage
      enquiryEmail={
        process.env.CONTACT_ENQUIRY_EMAIL ??
        process.env.COMPANIONSHIP_ENQUIRY_EMAIL ??
        "cornerstonesocialcircle@gmail.com"
      }
      content={content}
      servicesEnabled={servicesPublicEnabled()}
    />
  );
}
