import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import * as api from "../api/todos";
import { useTodos } from "./useTodos";

vi.mock("../api/todos"); // every export becomes a fake function

const SAMPLE = [
  { id: "1", text: "A", completed: false, position: 0 },
  { id: "2", text: "B", completed: false, position: 1 },
];

async function setup() {
  const hook = renderHook(() => useTodos());
  await waitFor(() => expect(hook.result.current.status).toBe("ready"));
  return hook;
}

beforeEach(() => {
  vi.resetAllMocks();
  api.fetchTodos.mockResolvedValue(SAMPLE);
});

describe("useTodos", () => {
  it("loads todos and derives the items-left count", async () => {
    const { result } = await setup();
    expect(result.current.visibleTodos).toHaveLength(2);
    expect(result.current.itemsLeft).toBe(2);
  });

  it("toggles optimistically and sends the explicit target value", async () => {
    api.setCompleted.mockResolvedValue({});
    const { result } = await setup();

    await act(async () => {
      await result.current.toggleTodo("1");
    });

    expect(api.setCompleted).toHaveBeenCalledWith("1", true);
    expect(result.current.itemsLeft).toBe(1);
  });

  it("shows a notice and re-syncs from the server when a toggle fails", async () => {
    api.setCompleted.mockRejectedValue(new Error("boom"));
    const { result } = await setup();

    await act(async () => {
      await result.current.toggleTodo("1");
    });

    expect(result.current.notice).toBe("Couldn't update that todo.");
    // The refetch returns the original data, undoing the optimistic change
    await waitFor(() => expect(result.current.itemsLeft).toBe(2));
  });

  it("filters the visible list", async () => {
    api.setCompleted.mockResolvedValue({});
    const { result } = await setup();

    await act(async () => {
      await result.current.toggleTodo("1");
    });
    act(() => result.current.setFilter("Completed"));

    expect(result.current.visibleTodos.map((t) => t.id)).toEqual(["1"]);
  });

  it("sends the full new order when reordering", async () => {
    api.reorder.mockResolvedValue([SAMPLE[1], SAMPLE[0]]);
    const { result } = await setup();

    await act(async () => {
      await result.current.reorderTodos("1", "2");
    });

    expect(api.reorder).toHaveBeenCalledWith(["2", "1"]);
    expect(result.current.visibleTodos.map((t) => t.id)).toEqual(["2", "1"]);
  });

  it("ignores blank input without calling the API", async () => {
    const { result } = await setup();
    await act(async () => {
      await result.current.addTodo("   ");
    });
    expect(api.createTodo).not.toHaveBeenCalled();
  });
});