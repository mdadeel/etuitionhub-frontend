import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import { ActionMenu } from "../ActionMenu";
import { Edit, Trash } from "lucide-react";

describe("ActionMenu Component", () => {
  it("renders trigger button with accessible label", () => {
    render(<ActionMenu items={[{ label: "Edit", onClick: () => {} }]} />);
    const trigger = screen.getByRole("button", { name: /actions menu/i });
    expect(trigger).toBeInTheDocument();
  });

  it("opens menu content when clicked", async () => {
    const handleEdit = vi.fn();
    const handleDelete = vi.fn();

    render(
      <ActionMenu
        items={[
          { label: "Edit Item", icon: Edit, onClick: handleEdit },
          { separator: true },
          { label: "Delete Item", icon: Trash, onClick: handleDelete, variant: "destructive" },
        ]}
      />
    );

    const trigger = screen.getByRole("button", { name: /actions menu/i });
    fireEvent.keyDown(trigger, { key: "Enter" });

    expect(await screen.findByText("Edit Item")).toBeInTheDocument();
    expect(await screen.findByText("Delete Item")).toBeInTheDocument();
  });
});
