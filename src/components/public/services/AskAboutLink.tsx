"use client";

import type { ReactNode } from "react";
import type { ServiceType } from "./useConsultationRequest";

export const CHOOSE_SERVICE_EVENT = "services:choose";

/** Jumps to the booking card with the matching service already selected. */
export default function AskAboutLink({ service, className, children }: { service: ServiceType; className?: string; children: ReactNode }) {
  return <a className={className} href="#consultation" onClick={() => window.dispatchEvent(new CustomEvent<ServiceType>(CHOOSE_SERVICE_EVENT, { detail: service }))}>{children}</a>;
}
