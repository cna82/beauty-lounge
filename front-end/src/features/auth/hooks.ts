"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/api-client";
import { fetchMe, logout, requestOtp, verifyOtp } from "./api";
import type { AuthUser } from "./types";

export const authKeys = {
  me: ["auth", "me"] as const,
};

/**
 * Current authenticated user. Returns null when unauthenticated (401).
 */
export function useMe() {
  return useQuery<AuthUser | null>({
    queryKey: authKeys.me,
    queryFn: async () => {
      try {
        return await fetchMe();
      } catch (error) {
        if (getApiErrorStatus(error) === 401) return null;
        throw error;
      }
    },
    retry: false,
    staleTime: 30_000,
  });
}

export function useRequestOtp() {
  return useMutation({
    mutationFn: (phone: string) => requestOtp(phone),
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useVerifyOtp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ phone, code }: { phone: string; code: string }) => verifyOtp(phone, code),
    onSuccess: (user) => {
      queryClient.setQueryData(authKeys.me, user);
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.setQueryData(authKeys.me, null);
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}
