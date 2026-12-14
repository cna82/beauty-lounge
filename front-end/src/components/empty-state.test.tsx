import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { UserCog } from "lucide-react";
import { EmptyState } from "./empty-state";

describe("EmptyState", () => {
  it("renders the title and description", () => {
    render(
      <EmptyState icon={UserCog} title="موردی نیست" description="برای شروع یک مورد بسازید." />,
    );

    expect(screen.getByRole("heading", { name: "موردی نیست" })).toBeInTheDocument();
    expect(screen.getByText("برای شروع یک مورد بسازید.")).toBeInTheDocument();
  });

  it("renders an optional action", () => {
    render(
      <EmptyState
        icon={UserCog}
        title="موردی نیست"
        description="توضیح"
        action={<button>افزودن</button>}
      />,
    );

    expect(screen.getByRole("button", { name: "افزودن" })).toBeInTheDocument();
  });
});
