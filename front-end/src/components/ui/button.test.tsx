import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "./button";

describe("Button", () => {
  it("renders its children and is clickable", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>ذخیره</Button>);

    await userEvent.click(screen.getByRole("button", { name: "ذخیره" }));

    expect(onClick).toHaveBeenCalledOnce();
  });

  it("blocks interaction and exposes busy state while loading", async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        ذخیره
      </Button>,
    );

    const button = screen.getByRole("button");
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("data-loading");

    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});
