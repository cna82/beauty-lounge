import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Checkbox } from "./checkbox";

describe("Checkbox", () => {
  it("is unchecked by default and toggles on click", async () => {
    render(<Checkbox aria-label="اصلی" />);

    const checkbox = screen.getByRole("checkbox", { name: "اصلی" });
    expect(checkbox).not.toBeChecked();

    await userEvent.click(checkbox);

    expect(checkbox).toBeChecked();
  });

  it("can be rendered checked", () => {
    render(<Checkbox aria-label="فعال" checked />);

    expect(screen.getByRole("checkbox", { name: "فعال" })).toBeChecked();
  });
});
