import React from "react";
import { render, screen } from "@testing-library/react";
import JSONViewer from "@/components/JSONViewer";

describe("JSONViewer Component", () => {
  test("displays configuration details correctly", () => {
    // Sample configuration object
    const config = {
      hello: "world",
      count: 5,
      active: true,
      nested: {
        foo: "bar",
      },
    };

    // Note: We cast the config object as unknown as string to bypass the prop type.
    // In a real scenario, you might modify the component to either accept an object or
    // parse the JSON string into an object.
    render(<JSONViewer json={config as unknown as string} />);

    // Check that the main title renders
    expect(screen.getByText(/configuration details/i)).toBeInTheDocument();

    // Check that the keys are rendered correctly
    expect(screen.getByText(/hello:/i)).toBeInTheDocument();
    expect(screen.getByText(/count:/i)).toBeInTheDocument();
    expect(screen.getByText(/active:/i)).toBeInTheDocument();
    expect(screen.getByText(/nested:/i)).toBeInTheDocument();
    expect(screen.getByText(/foo:/i)).toBeInTheDocument();

    // Check that the values are rendered.
    // Note: The values are rendered using JSON.stringify.
    expect(screen.getByText('"world"')).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText("true")).toBeInTheDocument();
    expect(screen.getByText('"bar"')).toBeInTheDocument();
  });
});
