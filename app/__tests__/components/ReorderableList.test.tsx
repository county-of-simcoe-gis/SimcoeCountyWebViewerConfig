import React from "react";
import { render, fireEvent } from "@testing-library/react";
import ReorderableList from "@/components/ReorderableList";

describe("ReorderableList", () => {
  it("should reorder items on drag", () => {
    const initialItems = ["Item 1", "Item 2", "Item 3"];
    const onReorder = jest.fn();

    const { getAllByRole } = render(<ReorderableList items={initialItems} onReorder={onReorder} renderItem={(item) => <span>{item}</span>} />);

    const listItems = getAllByRole("listitem");

    // Simulate drag start on the first item.
    fireEvent.dragStart(listItems[0]);
    // Simulate drag over on the second item.
    fireEvent.dragOver(listItems[1]);

    // onReorder should be called with the new order.
    expect(onReorder).toHaveBeenCalledTimes(1);
    const newItems = onReorder.mock.calls[0][0];
    expect(newItems).toEqual(["Item 2", "Item 1", "Item 3"]);

    // Simulate drag end.
    fireEvent.dragEnd(listItems[1]);
  });

  it("should not reorder when dragging over the same item", () => {
    const initialItems = ["Item 1", "Item 2", "Item 3"];
    const onReorder = jest.fn();

    const { getAllByRole } = render(<ReorderableList items={initialItems} onReorder={onReorder} renderItem={(item) => <span>{item}</span>} />);

    const listItems = getAllByRole("listitem");

    // Simulate drag start on the second item.
    fireEvent.dragStart(listItems[1]);
    // Simulate drag over the same item.
    fireEvent.dragOver(listItems[1]);

    // onReorder should not be called.
    expect(onReorder).not.toHaveBeenCalled();

    // Simulate drag end.
    fireEvent.dragEnd(listItems[1]);
  });
});
