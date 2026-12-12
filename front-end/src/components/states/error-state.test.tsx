import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ErrorState } from "./error-state";

describe("ErrorState", () => {
  it("renders an alert with the default message", () => {
    render(<ErrorState />);

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("خطایی رخ داد")).toBeInTheDocument();
  });

  it("renders a custom title and action", () => {
    render(<ErrorState title="خطای شبکه" action={<button>تلاش دوباره</button>} />);

    expect(screen.getByText("خطای شبکه")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "تلاش دوباره" })).toBeInTheDocument();
  });
});
