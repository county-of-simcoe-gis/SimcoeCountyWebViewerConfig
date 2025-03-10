import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ValidatedUrlInput } from "@/components/BaseMapSettings";

// No need for the mock anymore since the component is properly exported
// jest.mock("@/components/BaseMapSettings", () => {
//   const actual = jest.requireActual("@/components/BaseMapSettings");
//   return {
//     ...actual,
//     __esModule: true,
//     ValidatedUrlInput: actual.ValidatedUrlInput,
//   };
// });

describe("ValidatedUrlInput Component", () => {
  const defaultProps = {
    value: "",
    onChange: jest.fn(),
    placeholder: "Enter URL",
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders without error for empty input", () => {
    render(<ValidatedUrlInput {...defaultProps} />);

    const input = screen.getByPlaceholderText("Enter URL");
    expect(input).toBeInTheDocument();
    expect(screen.queryByText("URL must start with https:// and be a valid URL")).not.toBeInTheDocument();
  });

  it("shows error for invalid URL", () => {
    render(<ValidatedUrlInput {...defaultProps} value="invalid-url" />);

    expect(screen.getByText("URL must start with https:// and be a valid URL")).toBeInTheDocument();
  });

  it("shows error for http URL", () => {
    render(<ValidatedUrlInput {...defaultProps} value="http://example.com" />);

    expect(screen.getByText("URL must start with https:// and be a valid URL")).toBeInTheDocument();
  });

  it("doesn't show error for valid https URL", () => {
    render(<ValidatedUrlInput {...defaultProps} value="https://example.com" />);

    expect(screen.queryByText("URL must start with https:// and be a valid URL")).not.toBeInTheDocument();
  });

  it("calls onChange when input changes", () => {
    const onChange = jest.fn();
    render(<ValidatedUrlInput {...defaultProps} onChange={onChange} />);

    const input = screen.getByPlaceholderText("Enter URL");
    fireEvent.change(input, { target: { value: "https://example.com" } });

    expect(onChange).toHaveBeenCalledWith("https://example.com");
  });

  it("applies error class to input when URL is invalid", () => {
    render(<ValidatedUrlInput {...defaultProps} value="invalid-url" />);

    const input = screen.getByPlaceholderText("Enter URL");
    expect(input).toHaveClass("input-error");
  });

  it("doesn't apply error class to input when URL is valid", () => {
    render(<ValidatedUrlInput {...defaultProps} value="https://example.com" />);

    const input = screen.getByPlaceholderText("Enter URL");
    expect(input).not.toHaveClass("input-error");
  });
});
