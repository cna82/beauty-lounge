import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SegmentedControl } from "./segmented";

const options = [
  { value: "daily", label: "روزانه" },
  { value: "weekly", label: "هفتگی" },
  { value: "monthly", label: "ماهانه" },
] as const;

type Value = (typeof options)[number]["value"];

describe("SegmentedControl", () => {
  it("exposes radio semantics and marks the active option", () => {
    render(
      <SegmentedControl
        ariaLabel="تفکیک زمانی"
        value="weekly"
        onValueChange={() => {}}
        options={[...options]}
      />,
    );

    expect(screen.getByRole("radiogroup", { name: "تفکیک زمانی" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "هفتگی" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "روزانه" })).toHaveAttribute("aria-checked", "false");
  });

  it("selects an option on click", async () => {
    const onValueChange = vi.fn<(value: Value) => void>();
    render(
      <SegmentedControl
        ariaLabel="تفکیک زمانی"
        value="daily"
        onValueChange={onValueChange}
        options={[...options]}
      />,
    );

    await userEvent.click(screen.getByRole("radio", { name: "ماهانه" }));

    expect(onValueChange).toHaveBeenCalledWith("monthly");
  });

  it("moves the selection with the arrow keys (RTL-aware)", async () => {
    const onValueChange = vi.fn<(value: Value) => void>();
    render(
      <SegmentedControl
        ariaLabel="تفکیک زمانی"
        value="daily"
        onValueChange={onValueChange}
        options={[...options]}
      />,
    );

    await userEvent.type(screen.getByRole("radio", { name: "روزانه" }), "{ArrowLeft}");

    expect(onValueChange).toHaveBeenCalledWith("weekly");
  });
});
