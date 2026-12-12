import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { DataTable, type Column } from "./data-table";

type Row = { id: number; name: string; price: number };

const columns: Column<Row>[] = [
  { key: "name", header: "نام", render: (row) => row.name },
  { key: "price", header: "قیمت", render: (row) => String(row.price) },
];

const rows: Row[] = [{ id: 1, name: "آنا", price: 100 }];

describe("DataTable", () => {
  it("renders rows in the responsive layouts", () => {
    render(<DataTable columns={columns} rows={rows} rowKey={(row) => row.id} />);

    // Rendered twice by design: the desktop table plus the mobile card list.
    expect(screen.getAllByText("آنا").length).toBeGreaterThan(0);
  });

  it("shows the empty message when there are no rows", () => {
    render(
      <DataTable columns={columns} rows={[]} rowKey={(row) => row.id} emptyMessage="خالی است" />,
    );

    expect(screen.getAllByText("خالی است").length).toBeGreaterThan(0);
  });

  it("shows an error state with a retry action", () => {
    render(
      <DataTable columns={columns} rows={[]} rowKey={(row) => row.id} error onRetry={() => {}} />,
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "تلاش دوباره" })).toBeInTheDocument();
  });
});
