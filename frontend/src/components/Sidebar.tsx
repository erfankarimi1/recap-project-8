import { NavLink } from "react-router";

type Props = { onLogout: () => void };

const links = [
  { to: "/new", label: "New cards" },
  { to: "/learning", label: "Learning" },
  { to: "/mastered", label: "Mastered" },
  { to: "/progress", label: "Progress" },
  { to: "/profile", label: "Profile" },
];

function Sidebar({ onLogout }: Props) {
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
