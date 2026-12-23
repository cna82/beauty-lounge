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

/** Non-technical Persian fallback per HTTP status, used when the server sent
 * no message of its own. Kept next to the transport-level cases so callers
 * always end up with something actionable. */
const statusMessages: Record<number, string> = {
  401: "نشست شما به پایان رسیده است. لطفاً دوباره وارد شوید.",
  403: "شما به این بخش دسترسی ندارید.",
  404: "مورد درخواستی پیدا نشد.",
  409: "این داده هم‌زمان در جای دیگری تغییر کرده است. لطفاً صفحه را تازه‌سازی کنید.",
  419: "اعتبار نشست منقضی شده است. لطفاً دوباره تلاش کنید.",
  429: "تعداد درخواست‌ها بیش از حد مجاز است. کمی بعد دوباره تلاش کنید.",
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

    const status = error.response.status;
    if (status in statusMessages) return statusMessages[status];
    if (status >= 500) return "خطای داخلی سرور رخ داد. لطفاً کمی بعد دوباره تلاش کنید.";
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
