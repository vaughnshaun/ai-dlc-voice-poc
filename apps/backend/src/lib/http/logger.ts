export function logError(context: {
  requestId: string;
  code: string;
  message: string;
  details?: Record<string, unknown>;
}): void {
  console.error(
    JSON.stringify({
      level: "error",
      requestId: context.requestId,
      code: context.code,
      message: context.message,
      details: context.details ?? null
    })
  );
}
