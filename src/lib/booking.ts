export type Candidate = {
  id: string;
  name: string;
  rating: number;
  bookingsThisWeek: number;
};

/**
 * Pick the therapist to assign to a booking.
 * Order: highest rating, then fewest bookings this week, then id asc.
 */
export function pickTherapist(candidates: Candidate[]): Candidate | null {
  if (candidates.length === 0) return null;
  return [...candidates].sort((a, b) => {
    if (b.rating !== a.rating) return b.rating - a.rating;
    if (a.bookingsThisWeek !== b.bookingsThisWeek) return a.bookingsThisWeek - b.bookingsThisWeek;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  })[0];
}

/**
 * The Monday-anchored start of the week containing `date`.
 */
export function startOfWeek(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

/**
 * Combine a date (any time) with an "HH:mm" string into a Date with that wall-clock time.
 */
export function combineDateAndSlot(date: Date, slot: string): Date {
  const [hh, mm] = slot.split(":").map(n => parseInt(n, 10));
  const d = new Date(date);
  d.setHours(hh, mm, 0, 0);
  return d;
}
