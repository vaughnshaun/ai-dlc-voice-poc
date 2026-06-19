import { ApiError, errorCodes } from "./errors.js";

export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  message: string,
  code: typeof errorCodes[keyof typeof errorCodes] = errorCodes.providerTimeout
): Promise<T> {
  let timer: NodeJS.Timeout | undefined;

  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => {
          reject(new ApiError(503, code, message, { retryable: true }));
        }, timeoutMs);
      })
    ]);
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
}
