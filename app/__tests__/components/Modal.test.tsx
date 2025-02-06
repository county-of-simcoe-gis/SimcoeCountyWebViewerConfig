import React from "react";
import { render, fireEvent, screen } from "@testing-library/react";
import Modal from "@/components/Modal";
import { useModalStore } from "@/stores/modalStore";

// Cast to unknown first, then to jest.Mock
const mockedUseModalStore = useModalStore as unknown as jest.Mock;

jest.mock("@/stores/modalStore", () => ({
  useModalStore: jest.fn(),
}));

describe("Modal Component", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("renders nothing if modal is not open", () => {
    mockedUseModalStore.mockReturnValue({
      isOpen: false,
      setIsOpen: jest.fn(),
      children: <div>Dummy Child</div>,
      callback: undefined,
    });
    const { container } = render(<Modal />);
    expect(container.firstChild).toBeNull();
  });

  it("renders modal content when modal is open", () => {
    mockedUseModalStore.mockReturnValue({
      isOpen: true,
      setIsOpen: jest.fn(),
      children: <div data-testid="modal-content">Modal Content</div>,
      callback: undefined,
    });
    render(<Modal />);
    expect(screen.getByTestId("modal-content")).toBeInTheDocument();
  });

  it("calls setIsOpen and callback when close button is clicked", () => {
    const setIsOpenMock = jest.fn();
    const callbackMock = jest.fn();
    mockedUseModalStore.mockReturnValue({
      isOpen: true,
      setIsOpen: setIsOpenMock,
      children: <div data-testid="modal-content">Modal Content</div>,
      callback: callbackMock,
    });
    render(<Modal />);
    const closeButton = screen.getByTitle("Close Window");
    fireEvent.click(closeButton);
    expect(setIsOpenMock).toHaveBeenCalledWith(false);
    expect(callbackMock).toHaveBeenCalled();
  });
});
