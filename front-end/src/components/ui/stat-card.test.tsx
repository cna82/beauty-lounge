import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Coins } from "lucide-react";
import { Sparkline, StatCard } from "./stat-card";

describe("Sparkline", () => {
  it("renders nothing when there are fewer than two points", () => {
    const { container } = render(<Sparkline data={[10]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("renders an svg path for a series", () => {
    const { container } = render(<Sparkline data={[1, 4, 2, 8]} />);

    expect(container.querySelector("svg")).not.toBeNull();
    expect(container.querySelectorAll("path").length).toBeGreaterThan(1);
  });
});

describe("StatCard", () => {
  it("renders the label, value and hint", () => {
    render(<StatCard label="درآمد امروز" value="۱٬۲۵۰ تومان" icon={Coins} hint="خدمت ثبت‌شده" />);

    expect(screen.getByText("درآمد امروز")).toBeInTheDocument();
    expect(screen.getByText("۱٬۲۵۰ تومان")).toBeInTheDocument();
    expect(screen.getByText("خدمت ثبت‌شده")).toBeInTheDocument();
  });

  it("formats a positive delta with the Persian percent sign", () => {
    render(<StatCard label="درآمد" value="۱۰۰" delta={{ value: 23.4 }} />);

    expect(screen.getByText("۲۳٪")).toBeInTheDocument();
  });

  it("formats a negative delta as an absolute percentage", () => {
    render(<StatCard label="درآمد" value="۱۰۰" delta={{ value: -8.9 }} />);

    expect(screen.getByText("۹٪")).toBeInTheDocument();
  });
});
