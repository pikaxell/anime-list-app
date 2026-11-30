import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useWatchlist } from "../context/WatchlistContext";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false); // Local State
  const { watchlist } = useWatchlist();

  return (
    <header className="navbar">
      <div className="nav-brand">
        <h1>AnimeVault</h1>
        <span className="identity">FERDINAN MAHRUS — 1247050064</span>
      </div>

      <button
        type="button"
        className="btn-menu"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? "Tutup ✕" : "Menu ☰"}
      </button>

      <nav className={`nav-links ${menuOpen ? "open" : ""}`}>
        <NavLink to="/" end onClick={() => setMenuOpen(false)}>
          Katalog Anime
        </NavLink>
        <NavLink to="/watchlist" onClick={() => setMenuOpen(false)}>
          Watchlist & Catatan ({watchlist.length})
        </NavLink>
      </nav>
    </header>
  );
}
