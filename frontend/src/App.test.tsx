import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import App from "./App";

vi.mock("./components/auth-client", () => ({
  authClient: {
    useSession: () => ({ data: null, isPending: false, error: null }),
    signIn: { social: vi.fn() },
    signOut: vi.fn(),
  },
}));

describe("App", () => {
  it("shows the login button when nobody is logged in", () => {
    render(<App />);
    expect(screen.getByRole("button", { name: /log in with github/i })).toBeTruthy();
  });
});
