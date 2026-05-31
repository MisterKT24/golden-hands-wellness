import { describe, it, expect } from "vitest";
import { pickTherapist, type Candidate } from "@/lib/booking";

function mk(id: string, rating: number, bookingsThisWeek: number): Candidate {
  return { id, name: id, rating, bookingsThisWeek };
}

describe("pickTherapist", () => {
  it("returns null when no candidates", () => {
    expect(pickTherapist([])).toBeNull();
  });

  it("picks the highest-rated candidate", () => {
    const c = [mk("a", 4.7, 0), mk("b", 4.9, 5), mk("c", 4.8, 0)];
    expect(pickTherapist(c)?.id).toBe("b");
  });

  it("breaks ties by least bookings this week", () => {
    const c = [mk("a", 4.9, 3), mk("b", 4.9, 1), mk("c", 4.9, 5)];
    expect(pickTherapist(c)?.id).toBe("b");
  });

  it("breaks deeper ties deterministically by id", () => {
    const c = [mk("zzz", 4.8, 0), mk("aaa", 4.8, 0)];
    expect(pickTherapist(c)?.id).toBe("aaa");
  });
});
