import { describe, it, expect } from "vitest";
import { resolveRoleFromEmail } from "@/lib/auth";

describe("resolveRoleFromEmail", () => {
  it("returns ADMIN for emails containing 'admin'", () => {
    expect(resolveRoleFromEmail("the.admin@x.co")).toBe("ADMIN");
    expect(resolveRoleFromEmail("ADMIN@x.co")).toBe("ADMIN");
  });
  it("returns EMPLOYEE for everything else", () => {
    expect(resolveRoleFromEmail("amine@atlaslabs.co")).toBe("EMPLOYEE");
    expect(resolveRoleFromEmail("sara@atlaslabs.co")).toBe("EMPLOYEE");
    expect(resolveRoleFromEmail("anyone@anywhere.com")).toBe("EMPLOYEE");
  });
});
