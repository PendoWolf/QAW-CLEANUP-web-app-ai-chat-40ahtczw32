// Pendo Track Events. The Pendo agent attaches the visitor and account to every event,
// so the properties here only describe the event itself.

type TrackProperties = Record<string, string | number | boolean | string[] | null | undefined>;

interface PendoAgent {
  track: (eventName: string, properties?: TrackProperties) => void;
}

declare global {
  interface Window {
    pendo?: PendoAgent;
  }
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Sends a Pendo Track Event. Does nothing if the Pendo agent isn't loaded, and never throws. */
export function trackEvent(eventName: string, properties: TrackProperties = {}): void {
  try {
    window.pendo?.track(eventName, properties);
  } catch (e) {
    console.warn(`Pendo track event "${eventName}" failed`, e);
  }
}

/** Keeps free-text values short, so the event's properties stay within Pendo's size limit. */
export function truncate(value: string, maxLength = 100): string {
  return value.length > maxLength ? value.slice(0, maxLength) : value;
}

/** Parses a "YYYY-MM-DD" date as a UTC day number, or null if it isn't a valid date. */
function dayNumber(date: string): number | null {
  const time = Date.parse(date.slice(0, 10));
  return Number.isNaN(time) ? null : Math.round(time / MS_PER_DAY);
}

/** The number of days a trip lasts, counting both the start and end dates. */
export function tripLengthDays(startDate: string, endDate: string): number | null {
  const start = dayNumber(startDate);
  const end = dayNumber(endDate);
  return start === null || end === null ? null : end - start + 1;
}

/** The number of days from today (in the visitor's time zone) until the given date. */
export function daysUntil(date: string): number | null {
  const target = dayNumber(date);
  if (target === null) return null;
  const now = new Date();
  const today = Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / MS_PER_DAY);
  return target - today;
}
