/**
 * All "campus time" logic lives here so bookings behave the same no matter
 * what timezone the server runs in. Set CAMPUS_UTC_OFFSET in .env (default IST).
 */
export const HHMM_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

function offsetMinutes(): number {
  const raw = process.env.CAMPUS_UTC_OFFSET ?? '+05:30';
  const m = /^([+-])(\d{2}):(\d{2})$/.exec(raw);
  if (!m) throw new Error('CAMPUS_UTC_OFFSET must look like +05:30');
  return (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3]));
}

const pad = (n: number) => String(n).padStart(2, '0');

export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

/** Current date / weekday (1=Mon..7=Sun) / minutes-since-midnight in campus time. */
export function campusNow() {
  const shifted = new Date(Date.now() + offsetMinutes() * 60_000);
  return {
    date: `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}`,
    dayOfWeek: shifted.getUTCDay() === 0 ? 7 : shifted.getUTCDay(),
    minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes(),
  };
}

/** 'YYYY-MM-DD' + 'HH:mm' (campus time) -> real UTC instant. */
export function toInstant(date: string, hhmm: string): Date {
  const [y, mo, d] = date.split('-').map(Number);
  const [h, m] = hhmm.split(':').map(Number);
  return new Date(Date.UTC(y, mo - 1, d, h, m) - offsetMinutes() * 60_000);
}

export function bookingWindow(start: string, end: string) {
  const now = campusNow();
  return {
    start,
    end,
    isOpen: now.minutes >= toMinutes(start) && now.minutes < toMinutes(end),
  };
}
