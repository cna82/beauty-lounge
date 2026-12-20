import { describe, expect, it } from "vitest";
import {
  availableDepositAmount,
  buildAppointmentPayload,
  emptyAppointmentValues,
  hasAppointmentData,
  payableAmount,
  personnelTypeForLineSlug,
  validateAppointmentForm,
} from "./schema";
import type { Appointment } from "./types";

function appointment(overrides: Partial<Appointment>): Appointment {
  return {
    id: 1,
    customer_id: 1,
    customer: null,
    service_line_id: 1,
    service_line: null,
    operator_id: null,
    operator: null,
    service_ids: [],
    services: [],
    appointment_date: "2026-12-20",
    start_time: "10:00",
    end_time: "10:30",
    status: "booked",
    status_label: null,
    booking_source: "admin",
    booking_source_label: null,
    created_by_id: null,
    cancelled_by_id: null,
    cancel_reason: null,
    cancelled_at: null,
    completed_at: null,
    reminder_sent_at: null,
    completion_nudge_sent_at: null,
    hidden_from_admin_list: false,
    total_amount: 1_000_000,
    deposit_amount: 0,
    deposit_date: null,
    apply_deposit: true,
    deposit_consumed_by_id: null,
    payable_amount: 1_000_000,
    notes: null,
    ...overrides,
  };
}

describe("line personnel mapping", () => {
  it("maps service lines to their personnel type", () => {
    expect(personnelTypeForLineSlug("laser-hair-removal")).toBe("operator");
    expect(personnelTypeForLineSlug("facial")).toBe("facial");
    expect(personnelTypeForLineSlug("body-contouring")).toBe("slimming");
    expect(personnelTypeForLineSlug("filler-rejuvenation")).toBe("doctor");
    expect(personnelTypeForLineSlug("whitening")).toBe("doctor");
    expect(personnelTypeForLineSlug("laser")).toBeNull();
    expect(personnelTypeForLineSlug(null)).toBeNull();
  });
});

describe("appointment helpers", () => {
  it("treats empty values as no appointment but notices any started field", () => {
    expect(hasAppointmentData(emptyAppointmentValues)).toBe(false);
    expect(hasAppointmentData({ ...emptyAppointmentValues, appointment_date: "2026-12-20" })).toBe(
      true,
    );
    expect(hasAppointmentData({ ...emptyAppointmentValues, deposit_amount: "1000" })).toBe(true);
  });

  it("validates required appointment fields", () => {
    const errors = validateAppointmentForm({
      ...emptyAppointmentValues,
      appointment_date: "",
      start_time: "",
      deposit_amount: "-1",
    });

    expect(errors.service_line_id).toBeTruthy();
    expect(errors.service_ids).toBeTruthy();
    expect(errors.appointment_date).toBeTruthy();
    expect(errors.start_time).toBeTruthy();
    expect(errors.deposit_amount).toBeTruthy();
  });

  it("builds a numeric API payload from form values", () => {
    const payload = buildAppointmentPayload(
      {
        ...emptyAppointmentValues,
        service_line_id: 2,
        service_ids: [10, 11],
        operator_id: 5,
        appointment_date: "2026-12-25",
        start_time: "10:30",
        deposit_amount: "500000",
        deposit_date: "2026-12-20",
        apply_deposit: false,
        use_existing_deposit: true,
        notes: "  یادداشت  ",
      },
      { customerId: 7, totalAmount: 2_000_000 },
    );

    expect(payload).toEqual({
      customer_id: 7,
      service_line_id: 2,
      operator_id: 5,
      service_ids: [10, 11],
      appointment_date: "2026-12-25",
      start_time: "10:30",
      total_amount: 2_000_000,
      deposit_amount: 500_000,
      deposit_date: "2026-12-20",
      apply_deposit: false,
      use_existing_deposit: true,
      notes: "یادداشت",
    });
  });

  it("computes the payable amount according to the deposit checkbox", () => {
    expect(payableAmount(1_000_000, 300_000, true)).toBe(700_000);
    expect(payableAmount(1_000_000, 300_000, false)).toBe(1_000_000);
    expect(payableAmount(400_000, 500_000, true)).toBe(0);
  });

  it("sums only unapplied and unconsumed deposits as available credit", () => {
    const total = availableDepositAmount([
      appointment({ id: 1, apply_deposit: false, deposit_amount: 300_000 }),
      appointment({ id: 2, apply_deposit: true, deposit_amount: 200_000 }),
      appointment({
        id: 3,
        apply_deposit: false,
        deposit_amount: 150_000,
        deposit_consumed_by_id: 9,
      }),
      appointment({
        id: 4,
        apply_deposit: false,
        deposit_amount: 100_000,
        deposit_consumed_by_id: null,
      }),
    ]);

    expect(total).toBe(400_000);
  });
});
