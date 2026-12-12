import axios from "axios";
import { apiClient } from "@/lib/api-client";
import type { AuthUser } from "./types";

/**
 * Request the CSRF cookie from Sanctum before any stateful POST.
 * Axios then sends the X-XSRF-TOKEN header automatically.
 */
export async function ensureCsrfCookie(): Promise<void> {
  await axios.get("/sanctum/csrf-cookie", { withCredentials: true });
}

export async function requestOtp(phone: string): Promise<void> {
  await ensureCsrfCookie();
  await apiClient.post("/auth/request-otp", { phone });
}

export async function verifyOtp(phone: string, code: string): Promise<AuthUser> {
  await ensureCsrfCookie();
  const { data } = await apiClient.post<AuthUser>("/auth/verify-otp", { phone, code });

  return data;
}

export async function fetchMe(): Promise<AuthUser> {
  const { data } = await apiClient.get<AuthUser>("/auth/me");

  return data;
}

export async function logout(): Promise<void> {
  await apiClient.post("/auth/logout");
}
