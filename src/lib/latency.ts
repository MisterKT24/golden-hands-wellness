/**
 * Simulate realistic 120-250 ms backend latency so loading skeletons render.
 * Only delays in development (`process.env.NODE_ENV !== "production"`).
 */
export async function mockLatency(): Promise<void> {
  if (process.env.NODE_ENV === "production") return;
  const ms = 120 + Math.floor(Math.random() * 130);
  await new Promise(r => setTimeout(r, ms));
}
