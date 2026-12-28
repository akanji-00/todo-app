import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Filters from "./Filters";

describe("Filters", () => {
  it("marks the active filter as pressed", () => {
    render(<Filters active="Active" onChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Active" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "false");
  });

  it("reports clicks", async () => {
    const onChange = vi.fn();
    render(<Filters active="All" onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Completed" }));
    expect(onChange).toHaveBeenCalledWith("Completed");
  });
});