export function reportLovableError(error: unknown, context: Record<string, unknown> = {}) {
  console.warn("[Error Reporting] Captured error:", error, context);
}
