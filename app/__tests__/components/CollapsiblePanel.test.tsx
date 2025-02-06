import React from "react";
import { render, fireEvent } from "@testing-library/react";
import CollapsiblePanel from "@/components/CollapsiblePanel";

describe("CollapsiblePanel", () => {
  test("renders children when defaultOpen is true", () => {
    const { getByText } = render(
      <CollapsiblePanel title="Panel Title" defaultOpen={true}>
        <div>Panel Content</div>
      </CollapsiblePanel>
    );

    // Expect the panel content to be visible
    expect(getByText("Panel Content")).toBeInTheDocument();
  });

  test("does not render children when defaultOpen is false", () => {
    const { queryByText } = render(
      <CollapsiblePanel title="Panel Title" defaultOpen={false}>
        <div>Panel Content</div>
      </CollapsiblePanel>
    );

    // The panel content should not be visible
    expect(queryByText("Panel Content")).not.toBeInTheDocument();
  });

  test("toggles panel content on button click", () => {
    const { getByText, queryByText } = render(
      <CollapsiblePanel title="Panel Title" defaultOpen={false}>
        <div>Panel Content</div>
      </CollapsiblePanel>
    );

    const button = getByText("Panel Title");

    // Initially closed
    expect(queryByText("Panel Content")).not.toBeInTheDocument();

    // Click to open and verify the content is rendered
    fireEvent.click(button);
    expect(getByText("Panel Content")).toBeInTheDocument();

    // Click again to close and verify the content is removed
    fireEvent.click(button);
    expect(queryByText("Panel Content")).not.toBeInTheDocument();
  });

  test("calls onToggle callback when toggled", () => {
    const onToggleMock = jest.fn();
    const { getByText } = render(
      <CollapsiblePanel title="Panel Title" defaultOpen={false} onToggle={onToggleMock}>
        <div>Panel Content</div>
      </CollapsiblePanel>
    );

    const button = getByText("Panel Title");

    // Click once and verify the callback is called
    fireEvent.click(button);
    expect(onToggleMock).toHaveBeenCalledTimes(1);

    // Click again and verify the callback is called again
    fireEvent.click(button);
    expect(onToggleMock).toHaveBeenCalledTimes(2);
  });

  test("respects the isOpen prop", () => {
    const onToggleMock = jest.fn();
    const { container, getByText, rerender } = render(
      <CollapsiblePanel title="Panel Title" defaultOpen={false} isOpen={false} onToggle={onToggleMock}>
        <div>Panel Content</div>
      </CollapsiblePanel>
    );

    // Initially closed - verify panel is not visible
    expect(container.textContent).not.toContain("Panel Content");

    // Rerender with isOpen=true
    rerender(
      <CollapsiblePanel title="Panel Title" defaultOpen={false} isOpen={true} onToggle={onToggleMock}>
        <div>Panel Content</div>
      </CollapsiblePanel>
    );

    // Should now be visible
    expect(container.textContent).toContain("Panel Content");

    // Click should trigger onToggle but not change visibility
    fireEvent.click(getByText("Panel Title"));
    expect(onToggleMock).toHaveBeenCalled();
    expect(container.textContent).toContain("Panel Content");
  });

  test("svg rotates based on panel state", () => {
    const { getByText, container } = render(
      <CollapsiblePanel title="Test Panel" defaultOpen={false}>
        <div>Content</div>
      </CollapsiblePanel>
    );

    const button = getByText("Test Panel");
    const svg = container.querySelector("svg");

    // When closed, the SVG should not have the rotation class
    expect(svg).not.toHaveClass("transform rotate-180");

    // Click to open the panel
    fireEvent.click(button);

    // Now the SVG should have the rotation class
    expect(svg).toHaveClass("transform rotate-180");
  });
});
