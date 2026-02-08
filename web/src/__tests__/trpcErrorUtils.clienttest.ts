import { TRPCClientError } from "@trpc/client";
import { shouldSilenceError } from "@/src/utils/trpcErrorUtils";

const createTrpcError = (
  message: string,
  data: Record<string, unknown> | null | undefined,
) => {
  const error = new TRPCClientError(message);
  Object.defineProperty(error, "data", { value: data, writable: true });
  return error;
};

describe("shouldSilenceError", () => {
  it("should return true when httpStatus matches silentHttpCodes", () => {
    const meta = { silentHttpCodes: [404, 503] };
    const error = createTrpcError("Not Found", { httpStatus: 404 });

    expect(shouldSilenceError(meta, error)).toBe(true);
  });

  it("should return false when httpStatus does not match silentHttpCodes", () => {
    const meta = { silentHttpCodes: [404] };
    const error = createTrpcError("Server Error", { httpStatus: 500 });

    expect(shouldSilenceError(meta, error)).toBe(false);
  });

  it("should return false when meta has no silentHttpCodes", () => {
    const meta = {};
    const error = createTrpcError("Not Found", { httpStatus: 404 });

    expect(shouldSilenceError(meta, error)).toBe(false);
  });

  it("should return false when silentHttpCodes is not an array", () => {
    const meta = { silentHttpCodes: 404 };
    const error = createTrpcError("Not Found", { httpStatus: 404 });

    expect(shouldSilenceError(meta, error)).toBe(false);
  });

  it("should return false for non-TRPCClientError", () => {
    const meta = { silentHttpCodes: [500] };
    const error = new Error("generic error");

    expect(shouldSilenceError(meta, error)).toBe(false);
  });

  it("should handle error.data being null without throwing", () => {
    const meta = { silentHttpCodes: [404] };
    const error = createTrpcError("Network error", null);

    expect(() => shouldSilenceError(meta, error)).not.toThrow();
    expect(shouldSilenceError(meta, error)).toBe(false);
  });

  it("should handle error.data being undefined without throwing", () => {
    const meta = { silentHttpCodes: [404] };
    const error = createTrpcError("Network error", undefined);

    expect(() => shouldSilenceError(meta, error)).not.toThrow();
    expect(shouldSilenceError(meta, error)).toBe(false);
  });

  it("should handle error.data.httpStatus being undefined", () => {
    const meta = { silentHttpCodes: [404] };
    const error = createTrpcError("Error", { path: "/some.route" });

    expect(shouldSilenceError(meta, error)).toBe(false);
  });

  it("should handle error.data.httpStatus being a string", () => {
    const meta = { silentHttpCodes: [404] };
    const error = createTrpcError("Error", { httpStatus: "404" });

    expect(shouldSilenceError(meta, error)).toBe(false);
  });

  it("should match multiple codes in silentHttpCodes", () => {
    const meta = { silentHttpCodes: [404, 503] };
    const error503 = createTrpcError("Service Unavailable", {
      httpStatus: 503,
    });

    expect(shouldSilenceError(meta, error503)).toBe(true);
  });
});
