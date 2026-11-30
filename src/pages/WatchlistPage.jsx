import { useState } from "react";
import { Link } from "react-router-dom";
import { useWatchlist } from "../context/WatchlistContext";

export default function WatchlistPage() {
  const {
    watchlist,
    lists,
    removeFromWatchlist,
    createList,
    deleteList,
    assignItemList,
  } = useWatchlist();

  const [selectedList, setSelectedList] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [newListName, setNewListName] = useState("");
  const [listError, setListError] = useState("");

  const handleAddList = (e) => {
    e.preventDefault();
    if (!newListName.trim()) {
      setListError("Nama daftar tidak boleh kosong.");
      return;
    }
    const created = createList(newListName);
    if (!created) {
      setListError("Nama daftar sudah ada.");
      return;
    }
    setListError("");
    setNewListName("");
  };

  const filteredItems = watchlist.filter((item) => {
    const itemCategory = item.listName || "Watchlist Utama";
    const matchList = selectedList === "Semua" || itemCategory === selectedList;
    const matchSearch = item.title
      ?.toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchType =
      !typeFilter || item.type?.toUpperCase() === typeFilter.toUpperCase();
    return matchList && matchSearch && matchType;
  });

  return (
    <section>
      <div className="watchlist-header">
        <h2>Daftar Watchlist Saya ({watchlist.length})</h2>

        {/* Form Tambah Daftar/Kategori Baru */}
        <form className="new-list-form" onSubmit={handleAddList}>
          <input
            type="text"
            placeholder="Buat daftar baru (misal: Favorit, Sedang Ditonton)..."
            value={newListName}
            onChange={(e) => setNewListName(e.target.value)}
          />
          <button type="submit" className="btn-save">
            + Daftar Baru
          </button>
        </form>
      </div>
      {listError && <p className="form-error">{listError}</p>}

      {/* Tab Pilihan Daftar (Semua, Watchlist Utama, Musik, dll.) */}
      <div className="list-tabs">
        <button
          type="button"
          className={selectedList === "Semua" ? "tab-btn active" : "tab-btn"}
          onClick={() => setSelectedList("Semua")}
        >
          Semua ({watchlist.length})
        </button>
        {lists.map((listName) => {
          const count = watchlist.filter(
            (i) => (i.listName || "Watchlist Utama") === listName,
          ).length;
          const isCustom = !["Watchlist Utama", "Musik"].includes(listName);
          return (
            <div key={listName} className="tab-chip-wrap">
              <button
                type="button"
                className={
                  selectedList === listName ? "tab-btn active" : "tab-btn"
                }
                onClick={() => setSelectedList(listName)}
              >
                {listName} ({count})
              </button>
              {isCustom && (
                <button
                  type="button"
                  className="tab-del"
                  title="Hapus daftar"
                  onClick={() => {
                    if (selectedList === listName) setSelectedList("Semua");
                    deleteList(listName);
                  }}
                >
                  ×
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Filter & Search Bar di Watchlist */}
      <div className="filter-bar">
        <input
          type="text"
          placeholder="Cari judul di watchlist..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="">Semua Tipe</option>
          <option value="TV">TV</option>
          <option value="MOVIE">Movie</option>
          <option value="OVA">OVA</option>
          <option value="ONA">ONA</option>
          <option value="MUSIC">Music</option>
          <option value="SPECIAL">Special</option>
        </select>
      </div>

      {/* Grid Kartu Anime seperti di Halaman Home */}
      {filteredItems.length === 0 ? (
        <div className="state-box">
          Belum ada anime di daftar ini. Tambahkan dari halaman Katalog atau
          Detail.
        </div>
      ) : (
        <div className="anime-grid">
          {filteredItems.map((anime) => (
            <article key={anime.mal_id} className="anime-card">
              <img
                src={
                  anime.images?.jpg?.image_url ||
                  "https://via.placeholder.com/210x300?text=No+Image"
                }
                alt={anime.title}
                loading="lazy"
              />
              <div className="card-body">
                <div className="card-meta">
                  <span className="badge">{anime.type || "TV"}</span>
                  <span className="score-card">★ {anime.score || "N/A"}</span>
                </div>
                <h3>{anime.title}</h3>
                <p className="card-subinfo">
                  {anime.seasonYear || "-"} • {anime.episodes || "?"} Eps
                </p>

                {/* Dropdown Pindah Daftar */}
                <select
                  className="list-select"
                  value={anime.listName || "Watchlist Utama"}
                  onChange={(e) => assignItemList(anime.mal_id, e.target.value)}
                >
                  {lists.map((l) => (
                    <option key={l} value={l}>
                      📁 {l}
                    </option>
                  ))}
                </select>

                <div className="card-actions">
                  <Link to={`/anime/${anime.mal_id}`} className="btn-detail">
                    Detail
                  </Link>
                  <button
                    type="button"
                    className="btn-delete"
                    onClick={() => removeFromWatchlist(anime.mal_id)}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
