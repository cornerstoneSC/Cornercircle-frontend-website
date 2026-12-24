export function isGoogleBookingUrl(url?: string) {
  return !!url && (url.startsWith("https://calendar.app.google/") || url.startsWith("https://calendar.google.com/"));
}
