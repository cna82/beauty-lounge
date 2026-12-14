/** Scheduling scaffolding for the public booking form (owner-editable). */
export const bookingTimeSlots = [
  "10:00",
  "11:30",
  "13:00",
  "14:30",
  "16:00",
  "17:30",
  "19:00",
] as const;

export const bookingSteps = [
  { id: "service", label: "خدمت", hint: "چه چیزی می‌خواهید؟" },
  { id: "time", label: "زمان", hint: "چه روزی؟" },
  { id: "details", label: "اطلاعات", hint: "چطور تماس بگیریم؟" },
] as const;

/** How many days ahead the calendar allows. */
export const bookingHorizonDays = 90;

export const bookingNotes = [
  "این درخواست، نوبت قطعی نیست؛ همکاران ما برای تأیید زمان با شما تماس می‌گیرند.",
  "لطفاً تا ۲۴ ساعت قبل از نوبت، در صورت لغو یا جابه‌جایی اطلاع دهید.",
  "برای برخی خدمات، مشاورهٔ کوتاه پیش از جلسه پیشنهاد می‌شود.",
  "اطلاعات شما فقط برای هماهنگی این درخواست استفاده می‌شود.",
];
