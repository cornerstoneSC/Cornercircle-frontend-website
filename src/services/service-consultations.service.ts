export type ConsultationType="COMPANIONSHIP"|"EVENT_PLANNING";
export type ConsultationStatus="REQUESTED"|"SCHEDULED"|"COMPLETED"|"APPROVED"|"DECLINED"|"CANCELLED"|"NO_SHOW";
/** Starts the notes of a question sent from the "Let’s talk" or Contact form, so the admin can tell it from a consultation request. */
export const questionPrefix={companionship:"QUESTION from the companionship page:\n",event:"QUESTION from the event planning page:\n",contact:"QUESTION from the contact page:\n"};
export const isQuestion=(item:ServiceConsultation)=>Object.values(questionPrefix).some(prefix=>item.clientNotes?.startsWith(prefix.trim()));
/** The backend only knows the two services, so Contact page messages are recognised by their prefix. */
export const isContactMessage=(item:ServiceConsultation)=>!!item.clientNotes?.startsWith(questionPrefix.contact.trim());
export type ServiceConsultation={id:string;type:ConsultationType;status:ConsultationStatus;name:string;email:string;phone:string|null;organization:string|null;preferredDate:string|null;preferredTime:string|null;clientNotes:string|null;adminNotes:string|null;googleCalendarEventId:string|null;createdAt:string;updatedAt:string};
async function read(response:Response){const body=await response.json().catch(()=>null);if(!response.ok)throw new Error(body?.detail||body?.message||"Unable to complete the consultation request.");return body}
export async function createConsultation(input:{type:ConsultationType;name:string;email:string;phone?:string;organization?:string;preferredDate?:string;preferredTime?:string;notes?:string;website?:string}){return read(await fetch("/api/service-consultations",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(input)})) as Promise<ServiceConsultation>}
export async function listConsultations(){return read(await fetch("/api/admin/service-consultations",{cache:"no-store"})) as Promise<ServiceConsultation[]>}
export async function updateConsultation(id:string,input:{status:ConsultationStatus;adminNotes?:string;googleCalendarEventId?:string}){return read(await fetch(`/api/admin/service-consultations/${encodeURIComponent(id)}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(input)})) as Promise<ServiceConsultation>}
