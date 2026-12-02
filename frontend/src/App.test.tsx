import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { SWRConfig } from "swr";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";

const auth = vi.hoisted(() => ({
  session: null as null | { user: { id: string; name: string; email: string; image: string | null } },
  signOut: vi.fn(),
}));

vi.mock("./components/auth-client", () => ({
  authClient: {
    useSession: () => ({ data: auth.session, isPending: false, error: null }),
    signIn: { social: vi.fn() },
    signOut: auth.signOut,
  },
}));

const me = { name: "Erfan K", email: "erfan@example.com", image: "", createdAt: "2026-11-30T10:00:00Z" };

function stubApi() {
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string) => {
      const body = url === "/api/me" ? me : [];
      return Promise.resolve(new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } }));
    }),
  );
}

function renderAt(path: string) {
  return render(
    <SWRConfig value={{ provider: () => new Map() }}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </SWRConfig>,
  );
}

beforeEach(() => {
  auth.session = null;
  auth.signOut.mockReset();
});

afterEach(() => vi.unstubAllGlobals());

describe("App when nobody is logged in", () => {
  it("shows the login button and no sidebar", () => {
    renderAt("/new");
    expect(screen.getByRole("button", { name: /log in with github/i })).toBeTruthy();
    expect(screen.queryByRole("navigation")).toBeNull();
  });
});

describe("App when logged in", () => {
  beforeEach(() => {
    auth.session = { user: { id: "u1", name: "Erfan K", email: "erfan@example.com", image: null } };
    stubApi();
  });

  it("redirects / to the New cards page and shows the sidebar", async () => {
    renderAt("/");
    expect(await screen.findByRole("heading", { name: /add a card/i })).toBeTruthy();
    expect(screen.getByRole("navigation")).toBeTruthy();
  });

  it("redirects an unknown path to the New cards page", async () => {
    renderAt("/does-not-exist");
    expect(await screen.findByRole("heading", { name: /add a card/i })).toBeTruthy();
  });

  it.each([
    ["/learning", /learning/i],
    ["/mastered", /mastered/i],
    ["/progress", /progress/i],
  ])("renders the page at %s with the sidebar", async (path, title) => {
    renderAt(path);
    expect(await screen.findByRole("heading", { level: 2, name: title })).toBeTruthy();
    expect(screen.getByRole("navigation")).toBeTruthy();
  });

  it("shows the profile with name, email and join date", async () => {
    renderAt("/profile");
    expect(await screen.findByText("erfan@example.com")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Erfan K" })).toBeTruthy();
    expect(screen.getByText(/joined/i)).toBeTruthy();
  });

  it("navigates with the sidebar links", async () => {
    renderAt("/new");
    await userEvent.click(await screen.findByRole("link", { name: /profile/i }));
    expect(await screen.findByText("erfan@example.com")).toBeTruthy();
  });

  it("logs out from the sidebar", async () => {
    renderAt("/new");
    await userEvent.click(await screen.findByRole("button", { name: /log out/i }));
    expect(auth.signOut).toHaveBeenCalledOnce();
  });
});
