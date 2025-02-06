import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import URLInput from "@/components/URLInput";

describe("URLInput component", () => {
  test("renders label and placeholder", () => {
    const handleChange = jest.fn();
    render(<URLInput label="Website" value="" onChange={handleChange} />);

    // Check that the label is rendered
    expect(screen.getByText("Website")).toBeInTheDocument();

    // Check that the input is rendered with the proper placeholder
    const input = screen.getByPlaceholderText("Enter website");
    expect(input).toBeInTheDocument();
    expect(input).toHaveValue("");
  });

  test("renders external link button when a value is provided", () => {
    const handleChange = jest.fn();
    render(<URLInput label="Website" value="https://example.com" onChange={handleChange} />);

    // Check that the external link button is in the document
    const button = screen.getByTitle("Open URL in new window");
    expect(button).toBeInTheDocument();
  });

  test("calls onChange when the input value changes", () => {
    const handleChange = jest.fn();
    render(<URLInput label="Website" value="" onChange={handleChange} />);

    const input = screen.getByPlaceholderText("Enter website");
    fireEvent.change(input, { target: { value: "https://example.com" } });

    // Ensure the onChange callback is triggered
    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  test("opens URL in new window when external link button is clicked", () => {
    const handleChange = jest.fn();
    render(<URLInput label="Website" value="https://example.com" onChange={handleChange} />);

    const button = screen.getByTitle("Open URL in new window");
    const openSpy = jest.spyOn(window, "open").mockImplementation(() => null);

    fireEvent.click(button);

    // Ensure that window.open is called with the correct parameters
    expect(openSpy).toHaveBeenCalledWith("https://example.com", "_blank");
    openSpy.mockRestore();
  });

  test("displays error message if error is provided", () => {
    const handleChange = jest.fn();
    render(<URLInput label="Website" value="" onChange={handleChange} error="Invalid URL" />);

    // Check that the error message is rendered
    expect(screen.getByText("Invalid URL")).toBeInTheDocument();

    // Verify that the input contains the error class when an error is present
    const input = screen.getByPlaceholderText("Enter website");
    expect(input).toHaveClass("input-error");
  });
});
