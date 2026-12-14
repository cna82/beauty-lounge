import axios, { AxiosError } from "axios";

/**
 * Central HTTP client for talking to the Laravel API.
 * In production the API lives on the same origin under /api.
 * In development Next.js proxies /api/* to the local Laravel server (see next.config.ts).
 */
export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "/api/v1",
  withCredentials: true,
  timeout: 15_000,
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
  headers: {
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
});

export type ApiErrorBody = {
  message?: string;
  errors?: Record<string, string[]>;
};

/** Normalize any thrown error into a user-facing Persian message. */
export function getApiErrorMessage(
  error: unknown,
  fallback = "خطایی رخ داد. لطفاً دوباره تلاش کنید.",
): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data as ApiErrorBody | undefined;

    if (data?.errors) {
      const first = Object.values(data.errors)[0]?.[0];
      if (first) return first;
    }
    if (data?.message) return data.message;
    if (error.code === "ECONNABORTED") return "زمان درخواست به پایان رسید.";
    if (!error.response) {
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        return "شما به اینترنت متصل نیستید. پس از برقراری اتصال دوباره تلاش کنید.";
      }

      return "ارتباط با سرور برقرار نشد.";
    }
  }

  return fallback;
}

export function getApiErrorStatus(error: unknown): number | undefined {
  if (error instanceof AxiosError) {
    return error.response?.status;
  }

  return undefined;
}

/** Extract Laravel 422 field errors (dot-notation keys → messages). */
export function getApiErrorFields(error: unknown): Record<string, string[]> {
  if (error instanceof AxiosError) {
    const data = error.response?.data as ApiErrorBody | undefined;

    return data?.errors ?? {};
  }

  return {};
}

/** Seconds until a 429 retry, from the Retry-After header (fallback 60). */
export function getRetryAfterSeconds(error: unknown): number {
  if (error instanceof AxiosError) {
    const header = error.response?.headers?.["retry-after"];
    const seconds = Number(header);

    if (Number.isFinite(seconds) && seconds > 0) return Math.ceil(seconds);
  }

  return 60;
}
