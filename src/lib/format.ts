export function formatMad(amount: number): string {
  return `${amount.toLocaleString("en-GB")} MAD`;
}

export function formatDuration(minutes: number): string {
  return `${minutes} min`;
}

export function formatSessionDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
  }).format(date);
}

export function formatSlotTime(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}
