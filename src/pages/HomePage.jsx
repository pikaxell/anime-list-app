import { useSearchParams } from "react-router-dom";
import { useAnimeSearch } from "../hooks/useAnimeSearch";
import FilterControls from "../components/FilterControls";
import AnimeCard from "../components/AnimeCard";
import Pagination from "../components/Pagination";

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const q = searchParams.get("q") || "";
  const type = searchParams.get("type") || "";
  const sortBy = searchParams.get("sortBy") || "popularity-asc";
  const page = Number(searchParams.get("page") || "1");

  const [orderBy, sort] = sortBy.split("-");

  const { animeList, pagination, loading, error } = useAnimeSearch({
    page,
    q,
    type,
    orderBy,
    sort,
  });

  const handleUpdateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (val) next.set(key, val);
      else next.delete(key);
    });
    setSearchParams(next);
  };

  return (
    <section>
      <FilterControls
        q={q}
        type={type}
        sortBy={sortBy}
        onUpdateParams={handleUpdateParams}
      />

      {loading && (
        <div className="state-box">Memuat daftar anime dari API...</div>
      )}
      {error && <div className="state-box error">{error}</div>}
      {!loading && !error && animeList.length === 0 && (
        <div className="state-box">
          Tidak ada anime yang cocok dengan pencarian "{q}".
        </div>
      )}

      {!loading && !error && animeList.length > 0 && (
        <>
          <div className="anime-grid">
            {animeList.map((anime) => (
              <AnimeCard key={anime.mal_id} anime={anime} />
            ))}
          </div>
          <Pagination
            currentPage={page}
            totalPages={pagination.last_visible_page}
            hasNext={pagination.has_next_page}
            onPageChange={(newPage) =>
              handleUpdateParams({ page: String(newPage) })
            }
          />
        </>
      )}
    </section>
  );
}
