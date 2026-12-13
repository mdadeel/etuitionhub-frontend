import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";
import { StatusBadge } from "../StatusBadge";

describe("StatusBadge Component", () => {
  it("renders normalized text correctly", () => {
    render(<StatusBadge status="waiting_for_payment" />);
    expect(screen.getByText("Waiting For Payment")).toBeInTheDocument();
  });

  it("applies success styling for active and verified statuses", () => {
    const { container: activeEl } = render(<StatusBadge status="active" />);
    expect(activeEl.firstChild.className).toContain("emerald");

    const { container: verifiedEl } = render(<StatusBadge status="verified" />);
    expect(verifiedEl.firstChild.className).toContain("emerald");
  });

  it("applies warning styling for pending and payment_due statuses", () => {
    const { container: pendingEl } = render(<StatusBadge status="pending" />);
    expect(pendingEl.firstChild.className).toContain("amber");

    const { container: dueEl } = render(<StatusBadge status="payment_due" />);
    expect(dueEl.firstChild.className).toContain("amber");
  });

  it("applies destructive styling for rejected and cancelled statuses", () => {
    const { container: rejectedEl } = render(<StatusBadge status="rejected" />);
    expect(rejectedEl.firstChild.className).toContain("rose");

    const { container: cancelledEl } = render(<StatusBadge status="cancelled" />);
    expect(cancelledEl.firstChild.className).toContain("rose");
  });

  it("applies info styling for scheduled status", () => {
    const { container: schedEl } = render(<StatusBadge status="scheduled" />);
    expect(schedEl.firstChild.className).toContain("sky");
  });

  it("renders custom label when provided", () => {
    render(<StatusBadge status="waiting_for_payment" label="Awaiting Escrow Deposit" />);
    expect(screen.getByText("Awaiting Escrow Deposit")).toBeInTheDocument();
  });

  it("renders dot indicator when dot=true", () => {
    const { container } = render(<StatusBadge status="active" dot={true} />);
    const dot = container.querySelector("span[aria-hidden='true']");
    expect(dot).toBeInTheDocument();
    expect(dot.className).toContain("rounded-full");
  });
});

