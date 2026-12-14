import { describe, expect, it } from "vitest";
import { contactSchema, normalizePhone, bookingSchema } from "./schema";

function isoOffset(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;
}

const validContact = {
  name: "سارا محمدی",
  phone: "09121234567",
  subject: "سؤال دربارهٔ خدمات",
  message: "سلام، دربارهٔ زمان مشاوره سؤال داشتم.",
  consent: true,
  website: "",
};

describe("normalizePhone", () => {
  it("converts Persian/Arabic digits and strips separators", () => {
    expect(normalizePhone("۰۹۱۲ ۱۲۳ ۴۵۶۷")).toBe("09121234567");
    expect(normalizePhone("٠٩١٢-١٢٣-٤٥٦٧")).toBe("09121234567");
  });
});

describe("contactSchema", () => {
  it("accepts a complete Persian contact message", () => {
    expect(contactSchema.safeParse(validContact).success).toBe(true);
  });

  it("accepts a phone number typed with Persian digits", () => {
    expect(contactSchema.safeParse({ ...validContact, phone: "۰۹۱۲۱۲۳۴۵۶۷" }).success).toBe(true);
  });

  it("rejects an invalid phone with a Persian message", () => {
    const result = contactSchema.safeParse({ ...validContact, phone: "12345" });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain("شمارهٔ تماس معتبر نیست");
    }
  });

  it("requires consent and a long enough message", () => {
    const result = contactSchema.safeParse({
      ...validContact,
      consent: false,
      message: "کوتاه",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.path[0])).toEqual(
        expect.arrayContaining(["message", "consent"]),
      );
    }
  });
});

describe("bookingSchema", () => {
  const base = {
    service: "laser-hair-removal",
    date: isoOffset(3),
    time: "13:00",
    name: "مینا رضایی",
    phone: "09351234567",
    notes: "",
    consent: true,
    website: "",
  };

  it("accepts a future date and a valid time slot", () => {
    expect(bookingSchema.safeParse(base).success).toBe(true);
  });

  it("rejects an invalid date format", () => {
    expect(bookingSchema.safeParse({ ...base, date: "1405/01/01" }).success).toBe(false);
  });

  it("rejects an invalid time", () => {
    expect(bookingSchema.safeParse({ ...base, time: "25:99" }).success).toBe(false);
  });

  it("rejects a missing service", () => {
    expect(bookingSchema.safeParse({ ...base, service: "" }).success).toBe(false);
  });
});
