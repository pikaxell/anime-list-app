import { Link } from "react-router-dom";
import { useWatchlist } from "../context/WatchlistContext";

export default function AnimeCard({ anime }) {
  const { isSaved, addToWatchlist, removeFromWatchlist } = useWatchlist();
  const saved = isSaved(anime.mal_id);

  return (
    <article className="anime-card">
      <img
        src={anime.images?.jpg?.image_url}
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
          {anime.seasonYear} • {anime.episodes} Eps •{" "}
          {anime.genres?.slice(0, 2).join(", ")}
        </p>
        <div className="card-actions">
          <Link to={`/anime/${anime.mal_id}`} className="btn-detail">
            Detail
          </Link>
          <button
            type="button"
            className={saved ? "btn-saved" : "btn-save"}
            onClick={() =>
              saved ? removeFromWatchlist(anime.mal_id) : addToWatchlist(anime)
            }
          >
            {saved ? "Tersimpan ✓" : "+ Watchlist"}
          </button>
        </div>
      </div>
    </article>
  );
}
