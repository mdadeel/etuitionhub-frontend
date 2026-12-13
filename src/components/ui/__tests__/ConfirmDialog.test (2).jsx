import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import { ConfirmDialog } from "../ConfirmDialog";

describe("ConfirmDialog Component", () => {
  it("renders trigger and displays dialog on click", async () => {
    const handleConfirm = vi.fn();
    const handleCancel = vi.fn();

    render(
      <ConfirmDialog
        trigger={<button>Cancel Contract</button>}
        title="Are you absolutely sure?"
        description="This will permanently cancel the tuition connection."
        confirmText="Yes, Cancel"
        cancelText="Never mind"
        variant="destructive"
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
    );

    const trigger = screen.getByText("Cancel Contract");
    fireEvent.click(trigger);

    expect(await screen.findByText("Are you absolutely sure?")).toBeInTheDocument();
    expect(screen.getByText("This will permanently cancel the tuition connection.")).toBeInTheDocument();

    const confirmBtn = screen.getByRole("button", { name: /yes, cancel/i });
    fireEvent.click(confirmBtn);
    expect(handleConfirm).toHaveBeenCalled();
  });
});

