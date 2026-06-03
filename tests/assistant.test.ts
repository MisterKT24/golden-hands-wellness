import { describe, it, expect } from "vitest";
import { pickTrigger, empatheticReply, type Suggestion } from "@/lib/assistant";

describe("pickTrigger", () => {
  it("maps stress/overwhelm keywords to high-stress", () => {
    expect(pickTrigger("I feel so stressed and overwhelmed", 3)).toBe("high-stress");
    expect(pickTrigger("work is crushing me", 3)).toBe("high-stress");
  });

  it("maps tired/exhausted keywords to tired", () => {
    expect(pickTrigger("I'm exhausted today", 3)).toBe("tired");
    expect(pickTrigger("so sleepy and drained", 3)).toBe("tired");
  });

  it("maps booking intent to post-booking", () => {
    expect(pickTrigger("should I book a massage?", 3)).toBe("post-booking");
  });

  it("falls back to stress band when no keyword matches", () => {
    expect(pickTrigger("hello", 5)).toBe("high-stress");
    expect(pickTrigger("hello", 4)).toBe("tired");
    expect(pickTrigger("hello", 2)).toBe("midday");
    expect(pickTrigger("hello", 1)).toBe("midday");
  });
});

describe("empatheticReply", () => {
  it("returns a non-empty empathetic line that references the suggestion title", () => {
    const s: Suggestion = { id: "x", trigger: "high-stress", category: "breathing", title: "Try a 4-7-8 breath cycle", body: "…", actionLabel: null, actionHref: null };
    const reply = empatheticReply("I'm stressed", s);
    expect(reply.length).toBeGreaterThan(0);
    expect(reply.toLowerCase()).toContain("4-7-8".toLowerCase());
  });

  it("handles a null suggestion gracefully", () => {
    const reply = empatheticReply("hello", null);
    expect(reply.length).toBeGreaterThan(0);
  });
});
