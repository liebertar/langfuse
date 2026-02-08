import { TRPCClientError } from "@trpc/client";

/**
 * Determines whether an error should be silenced based on query meta configuration.
 * Used by the QueryCache onError handler to suppress toasts for expected HTTP error codes.
 */
export const shouldSilenceError = (
  meta: Record<string, unknown>,
  error: Error,
): boolean => {
  if (Array.isArray(meta?.silentHttpCodes)) {
    return (
      error instanceof TRPCClientError &&
      typeof error.data?.httpStatus === "number" &&
      meta.silentHttpCodes.includes(error.data.httpStatus)
    );
  }

  return false;
};
