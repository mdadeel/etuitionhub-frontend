import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import { Drawer } from "../Drawer";

describe("Drawer Component", () => {
  it("renders trigger and displays drawer content when opened", async () => {
    render(
      <Drawer
        trigger={<button>Open Notes</button>}
        title="Session Notes"
        description="Porua AI generated summary"
        footer={<button>Save Note</button>}
      >
        <p>Drawer Body Content</p>
      </Drawer>
    );

    const trigger = screen.getByText("Open Notes");
    fireEvent.click(trigger);

    expect(await screen.findByText("Session Notes")).toBeInTheDocument();
    expect(screen.getByText("Porua AI generated summary")).toBeInTheDocument();
    expect(screen.getByText("Drawer Body Content")).toBeInTheDocument();
    expect(screen.getByText("Save Note")).toBeInTheDocument();
  });
});

