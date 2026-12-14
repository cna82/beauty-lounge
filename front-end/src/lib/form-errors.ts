import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { getApiErrorFields } from "./api-client";

/**
 * Copy Laravel 422 validation errors onto the matching react-hook-form fields.
 * Returns true when at least one error was mapped.
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
): boolean {
  const fields = getApiErrorFields(error);
  const entries = Object.entries(fields);

  if (entries.length === 0) return false;

  for (const [key, messages] of entries) {
    if (messages.length === 0) continue;

    setError(key as Path<T>, { type: "server", message: messages[0] });
  }

  return true;
}
