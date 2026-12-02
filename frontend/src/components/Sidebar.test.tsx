import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import Sidebar from "./Sidebar";

function renderSidebar(path = "/new", onLogout = vi.fn()) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Sidebar onLogout={onLogout} />
    </MemoryRouter>,
  );
  return onLogout;
}

describe("Sidebar", () => {
  it("links to every page", () => {
    renderSidebar();
    const links: [RegExp, string][] = [
      [/new cards/i, "/new"],
      [/learning/i, "/learning"],
      [/mastered/i, "/mastered"],
      [/progress/i, "/progress"],
      [/profile/i, "/profile"],
    ];
    for (const [name, href] of links) {
      expect(screen.getByRole("link", { name }).getAttribute("href")).toBe(href);
    }
  });

  it("marks only the current page as active", () => {
    renderSidebar("/progress");
    expect(screen.getByRole("link", { name: /progress/i }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: /learning/i }).getAttribute("aria-current")).toBeNull();
  });

  it("calls onLogout when Log out is clicked", async () => {
    const onLogout = renderSidebar();
    await userEvent.click(screen.getByRole("button", { name: /log out/i }));
    expect(onLogout).toHaveBeenCalledOnce();
  });
});
