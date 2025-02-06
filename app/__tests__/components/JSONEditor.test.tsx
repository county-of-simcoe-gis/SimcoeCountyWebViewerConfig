import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import JSONEditor from "@/components/JSONEditor";
import { useSession } from "next-auth/react";

// Mock next-auth's useSession hook
jest.mock("next-auth/react");

// Mock react-toastify
jest.mock("react-toastify", () => ({
  toast: {
    error: (msg: string) => mockToastError(msg),
  },
  ToastContainer: () => null,
}));

// Declare mock variable
const mockToastError = jest.fn();

describe("JSONEditor Component", () => {
  // Use the minified version as the default since the component doesn't reformat on mount.
  const validJsonString = '{ name: "John", age: 30 }';

  beforeEach(() => {
    // Default to an admin session with edit rights.
    (useSession as jest.Mock).mockReturnValue({
      data: {
        user: {
          roles: ["admin"],
          locations: ["COUNTY OF SIMCOE"],
        },
      },
    });
  });

  it("renders with the provided JSON string", () => {
    const onUpdate = jest.fn();
    render(<JSONEditor json={validJsonString} onUpdate={onUpdate} />);
    const textArea = screen.getByRole("textbox");
    // Expect the text area to have the same value as the provided prop.
    expect(textArea).toHaveValue(JSON.stringify(validJsonString, null, 2));
  });

  it("has the update button disabled if no changes are made", () => {
    const onUpdate = jest.fn();
    render(<JSONEditor json={validJsonString} onUpdate={onUpdate} />);
    const updateButton = screen.getByRole("button", { name: /update/i });
    expect(updateButton).toBeDisabled();
  });

  it("calls onUpdate with parsed JSON when valid changes are updated", async () => {
    const onUpdate = jest.fn();
    const changeString = '{"name": "Jane", "age": 25}';
    render(<JSONEditor json={validJsonString} onUpdate={onUpdate} />);
    const textArea = screen.getByRole("textbox");

    // Use fireEvent.change instead of userEvent.type
    fireEvent.change(textArea, {
      target: { value: changeString },
    });

    const updateButton = screen.getByRole("button", { name: /update/i });
    expect(updateButton).not.toBeDisabled();

    userEvent.click(updateButton);
    await waitFor(() => {
      expect(onUpdate).toHaveBeenCalledWith(JSON.parse(changeString));
    });
  });

  it("minifies the JSON when Minify JSON button is clicked", async () => {
    const onUpdate = jest.fn();
    const unminifiedJson = '{ foo: "bar", baz: { qux: "quux" } }';
    // When you pass the object, the initial state becomes the pretty printed version:
    const unminifiedJsonPretty = JSON.stringify(unminifiedJson, null, 2);
    // The minified version is:
    const minifiedJsonString = JSON.stringify(unminifiedJson);
    render(<JSONEditor json={unminifiedJson} onUpdate={onUpdate} />);
    const textArea = screen.getByRole("textbox");

    // Initially, it should be pretty printed:
    expect(textArea).toHaveValue(unminifiedJsonPretty);

    const minifyButton = screen.getByRole("button", { name: /minify json/i });
    userEvent.click(minifyButton);

    await waitFor(() => {
      expect(textArea).toHaveValue(minifiedJsonString);
    });
  });

  it("pretty prints the JSON when Pretty Print JSON button is clicked", async () => {
    const onUpdate = jest.fn();
    const unminifiedJson = { foo: "bar", baz: { qux: "quux" } };
    const minifiedJsonString = JSON.stringify(unminifiedJson);
    const prettyPrintedJson = JSON.stringify(unminifiedJson, null, 2);

    // Here, we start with a minified JSON string.
    render(<JSONEditor json={prettyPrintedJson} onUpdate={onUpdate} />);
    const textArea = screen.getByRole("textbox");
    const prettyPrintButton = screen.getByRole("button", { name: /pretty print json/i });

    // Simulate a change by pasting modified JSON into the text area
    fireEvent.change(textArea, {
      target: { value: minifiedJsonString },
    });
    userEvent.click(prettyPrintButton);
    await waitFor(() => {
      // After clicking, it should show the pretty printed version.
      expect(textArea).toHaveValue(prettyPrintedJson);
    });
  });

  it("resets the JSON to original value when Reset button is clicked", async () => {
    const onUpdate = jest.fn();
    render(<JSONEditor json={validJsonString} onUpdate={onUpdate} />);
    const textArea = screen.getByRole("textbox");

    // Simulate a change by pasting modified JSON into the text area
    fireEvent.change(textArea, {
      target: { value: '{"name": "Modified", "age": 50}' },
    });

    const resetButton = screen.getByRole("button", { name: /reset/i });
    userEvent.click(resetButton);

    await waitFor(() => {
      // Expect the escaped string format
      expect(textArea).toHaveValue(JSON.stringify(validJsonString, null, 2));
    });
  });

  it("renders read-only for non-admin users and hides Update button", () => {
    // Override session to simulate a non-admin user.
    (useSession as jest.Mock).mockReturnValue({
      data: {
        user: {
          roles: ["user"],
          locations: ["SOME LOCATION"],
        },
      },
    });
    const onUpdate = jest.fn();
    render(<JSONEditor json={validJsonString} onUpdate={onUpdate} />);

    const textArea = screen.getByRole("textbox");
    expect(textArea).toHaveAttribute("readOnly");

    // The Update button should not be rendered for users without edit access.
    const updateButton = screen.queryByRole("button", { name: /update/i });
    expect(updateButton).toBeNull();
  });

  it("does not call onUpdate and shows error toast when invalid JSON is provided", async () => {
    const onUpdate = jest.fn();
    const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    render(<JSONEditor json={validJsonString} onUpdate={onUpdate} />);
    const textArea = screen.getByRole("textbox");

    // Change the text area value to invalid JSON.
    fireEvent.change(textArea, {
      target: { value: '{"name": "Invalid JSON"' },
    });

    const updateButton = screen.getByRole("button", { name: /update/i });
    userEvent.click(updateButton);

    await waitFor(() => {
      expect(onUpdate).not.toHaveBeenCalled();
      // Check that toast.error was called with an error message containing "Invalid JSON:".
      expect(mockToastError).toHaveBeenCalledWith(expect.stringContaining("Invalid JSON:"));
    });

    consoleSpy.mockRestore();
  });
});
