import { NavLink } from "react-router";
import { useCards } from "../hooks/useCards";
import { cardStats } from "../lib/cardStats";

type Props = { onLogout: () => void };

function Sidebar({ onLogout }: Props) {
  const { data: cards } = useCards();
  // No counts until the cards are loaded.
  const stats = cards ? cardStats(cards) : null;

  const links = [
    { to: "/new", label: "New cards", count: null },
    { to: "/learning", label: "Learning", count: stats?.learning ?? null },
    { to: "/mastered", label: "Mastered", count: stats?.mastered ?? null },
    { to: "/progress", label: "Progress", count: null },
    { to: "/profile", label: "Profile", count: null },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-mark" aria-hidden="true">
          <span className="brand-card brand-back"></span>
          <span className="brand-card brand-front">?</span>
        </span>
        <span className="brand-name">FlashCards</span>
      </div>

      <nav className="sidebar-nav" aria-label="Main">
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} className="sidebar-link">
            {link.label}
            {link.count !== null && <span className="sidebar-count">{link.count}</span>}
          </NavLink>
        ))}
      </nav>

      <button className="sidebar-logout" onClick={onLogout}>
        Log out
      </button>
    </aside>
  );
}

export default Sidebar;
