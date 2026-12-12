import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Pagination } from "./pagination";

describe("Pagination", () => {
  it("hides controls when there is a single page", () => {
    render(<Pagination currentPage={1} lastPage={1} total={5} onPageChange={() => {}} />);

    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(screen.getByText(/۵ مورد/)).toBeInTheDocument();
  });

  it("calls onPageChange when a page number is chosen", async () => {
    const onPageChange = vi.fn();
    render(<Pagination currentPage={1} lastPage={5} total={50} onPageChange={onPageChange} />);

    await userEvent.click(screen.getByRole("button", { name: "صفحهٔ ۲" }));

    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("disables the previous control on the first page", () => {
    render(<Pagination currentPage={1} lastPage={3} total={30} onPageChange={() => {}} />);

    expect(screen.getByRole("button", { name: "صفحهٔ قبل" })).toBeDisabled();
  });
});
