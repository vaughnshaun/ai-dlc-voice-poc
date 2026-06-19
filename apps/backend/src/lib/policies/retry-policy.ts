export async function retryOnce<T>(
  operation: () => Promise<T>,
  canRetry: (error: unknown) => boolean
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (!canRetry(error)) {
      throw error;
    }
    return operation();
  }
}
