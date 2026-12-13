import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React, { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../Tabs";

describe("Tabs Component", () => {
  it("renders tabs and reflects active tab", () => {
    const ControlledTabs = () => {
      const [activeTab, setActiveTab] = useState("overview");
      return (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger
              value="overview"
              count={3}
              onClick={() => setActiveTab("overview")}
            >
              Overview
            </TabsTrigger>
            <TabsTrigger
              value="history"
              onClick={() => setActiveTab("history")}
            >
              History
            </TabsTrigger>
          </TabsList>
          <TabsContent value="overview">Overview Content</TabsContent>
          <TabsContent value="history">History Content</TabsContent>
        </Tabs>
      );
    };

    render(<ControlledTabs />);

    expect(screen.getByText("Overview Content")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();

    const historyTab = screen.getByRole("tab", { name: /history/i });
    fireEvent.click(historyTab);

    expect(screen.getByText("History Content")).toBeInTheDocument();
  });
});
