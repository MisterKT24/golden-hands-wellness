import { describe, it, expect } from "vitest";
import { formatMad, formatDuration, formatSessionDate, formatSlotTime } from "@/lib/format";

describe("formatMad", () => {
  it("formats integers with MAD suffix", () => {
    expect(formatMad(180)).toBe("180 MAD");
    expect(formatMad(6500)).toBe("6,500 MAD");
  });
  it("never uses leading currency symbols", () => {
    expect(formatMad(300)).not.toContain("$");
    expect(formatMad(300)).not.toContain("€");
    expect(formatMad(300).startsWith("MAD")).toBe(false);
  });
});

describe("formatDuration", () => {
  it("renders minutes as '30 min' / '60 min'", () => {
    expect(formatDuration(30)).toBe("30 min");
    expect(formatDuration(60)).toBe("60 min");
  });
});

describe("formatSessionDate", () => {
  it("renders en-GB short month + day", () => {
    const d = new Date("2026-06-02T14:30:00Z");
    expect(formatSessionDate(d)).toMatch(/^\d{1,2} \w{3}$/); // "2 Jun"
  });
});

describe("formatSlotTime", () => {
  it("renders 24h HH:mm", () => {
    const d = new Date("2026-06-02T14:30:00");
    expect(formatSlotTime(d)).toBe("14:30");
  });
});
