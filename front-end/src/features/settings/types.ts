export type OperationalSettings = {
  slot_duration_minutes: number;
  booking_window_days: number;
  min_cancel_before_minutes: number;
  min_reschedule_before_minutes: number;
  buffer_time_minutes: number;
  timezone: string;
  otp_expiration_seconds: number;
  otp_max_attempts: number;
  otp_resend_cooldown_seconds: number;
};

export type OperationalSettingsPayload = Partial<OperationalSettings>;
