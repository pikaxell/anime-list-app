export default function FilterControls({ q, type, sortBy, onUpdateParams }) {
  return (
    <div className="filter-bar">
      <input
        type="text"
        placeholder="Cari judul anime"
        value={q}
        onChange={(e) => onUpdateParams({ q: e.target.value, page: "1" })}
      />

      <select
        value={type}
        onChange={(e) => onUpdateParams({ type: e.target.value, page: "1" })}
      >
        <option value="">Semua Tipe</option>
        <option value="TV">TV</option>
        <option value="MOVIE">Movie</option>
        <option value="OVA">OVA</option>
        <option value="ONA">ONA</option>
        <option value="MUSIC">Music</option>
        <option value="SPECIAL">Special</option>
      </select>

      <select
        value={sortBy}
        onChange={(e) => onUpdateParams({ sortBy: e.target.value, page: "1" })}
      >
        <option value="popularity-asc">Urutkan: Terpopuler</option>
        <option value="score-desc">Urutkan: Skor Tertinggi</option>
        <option value="title-asc">Urutkan: Judul (A-Z)</option>
      </select>
    </div>
  );
}
