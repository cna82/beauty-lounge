/** Thin JSON POST helper shared by the public contact and booking forms. */

export class FormApiError extends Error {
  readonly fieldErrors: Record<string, string>;

  constructor(message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = "FormApiError";
    this.fieldErrors = fieldErrors;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function firstError(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  return null;
}

function parseErrors(payload: unknown): Record<string, string> {
  if (!isRecord(payload) || !isRecord(payload.errors)) return {};

  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(payload.errors)) {
    const message = firstError(value);
    if (message) out[key] = message;
  }

  return out;
}

export async function postForm<TResponse>(url: string, body: unknown): Promise<TResponse> {
  let response: Response;

  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new FormApiError("اتصال برقرار نشد. لطفاً اینترنت خود را بررسی کنید و دوباره تلاش کنید.");
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const fieldErrors = parseErrors(payload);
    // Server internals (debug traces, SQL text) must never reach visitors, so
    // only trust a message for client-level failures.
    const serverMessage =
      response.status < 500 && isRecord(payload) && typeof payload.message === "string"
        ? payload.message
        : null;
    const message =
      serverMessage ||
      Object.values(fieldErrors)[0] ||
      (response.status === 429
        ? "تعداد درخواست‌ها زیاد است. لطفاً کمی بعد دوباره تلاش کنید."
        : "ارسال انجام نشد. لطفاً دوباره تلاش کنید.");

    throw new FormApiError(message, fieldErrors);
  }

  return payload as TResponse;
}
