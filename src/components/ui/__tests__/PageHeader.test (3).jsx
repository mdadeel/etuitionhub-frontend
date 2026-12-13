import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";
import { BrowserRouter } from "react-router-dom";
import { PageHeader } from "../PageHeader";
import { StatusBadge } from "../StatusBadge";

describe("PageHeader Component", () => {
  it("renders title, subtitle, and badge", () => {
    render(
      <BrowserRouter>
        <PageHeader
          title="Active Tuitions"
          subtitle="Manage active contracts"
          badge={<StatusBadge status="active" />}
          backLink="/dashboard"
          backLabel="Back to Dashboard"
          actions={<button>Create</button>}
        />
      </BrowserRouter>
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Active Tuitions");
    expect(screen.getByText("Manage active contracts")).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(screen.getByText("Back to Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Create")).toBeInTheDocument();
  });
});

