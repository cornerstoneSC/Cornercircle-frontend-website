"use client";

import { useState, type FormEvent } from "react";
import { createConsultation } from "@/services/service-consultations.service";

export type ServiceType = "companionship" | "event";

export function isGoogleBookingUrl(url?: string) {
  return !!url && (url.startsWith("https://calendar.app.google/") || url.startsWith("https://calendar.google.com/"));
}

export function localToday() {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

/** Shared submit behaviour for every consultation form on the Services pages. */
export default function useConsultationRequest(initialType: ServiceType, notesPrefix = "") {
  const [type, setType] = useState<ServiceType>(initialType);
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const fields = new FormData(event.currentTarget);
    const value = (name: string) => String(fields.get(name) || "");
    try {
      await createConsultation({
        type: type === "event" ? "EVENT_PLANNING" : "COMPANIONSHIP",
        name: value("name"),
        email: value("email"),
        phone: value("phone"),
        organization: value("organization"),
        preferredDate: value("preferredDate") || undefined,
        preferredTime: value("preferredTime"),
        notes: value("notes") && notesPrefix + value("notes"),
        website: value("website"),
      });
      setSubmitted(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to submit your request.");
    } finally {
      setBusy(false);
    }
  }

  return { type, setType, submitted, setSubmitted, busy, error, submit };
}
