import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchAnimeById } from "../services/animeService";
import { useWatchlist } from "../context/WatchlistContext";

export default function AnimeDetailPage() {
  const { id } = useParams();
  const { isSaved, addToWatchlist, removeFromWatchlist } = useWatchlist();

  const [anime, setAnime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State tunggal (maksimal 1 ulasan per anime)
  const [userRating, setUserRating] = useState("9");
  const [reviewText, setReviewText] = useState("");
  const [formError, setFormError] = useState("");
  const [review, setReview] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchAnimeById(id)
      .then((data) => setAnime(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

    // Ambil 1 ulasan tersimpan (kompatibel juga dengan data array lama jika masih ada di localStorage)
    const rawSaved = JSON.parse(
      localStorage.getItem(`reviews_${id}`) || "null",
    );
    if (Array.isArray(rawSaved)) {
      setReview(rawSaved[0] || null);
    } else {
      setReview(rawSaved);
    }
  }, [id]);

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (review) return; // Cegah lebih dari 1 ulasan

    if (!reviewText.trim()) {
      setFormError("Komentar ulasan tidak boleh kosong.");
      return;
    }
    if (reviewText.trim().length < 5) {
      setFormError("Ulasan minimal terdiri dari 5 karakter.");
      return;
    }

    setFormError("");
    const newReview = {
      rating: userRating,
      text: reviewText.trim(),
      date: new Date().toLocaleDateString("id-ID"),
    };
    setReview(newReview);
    localStorage.setItem(`reviews_${id}`, JSON.stringify(newReview));
    setReviewText("");
  };

  const handleDeleteReview = () => {
    setReview(null);
    localStorage.removeItem(`reviews_${id}`);
  };

  if (loading) return <div className="state-box">Memuat detail anime...</div>;
  if (error) return <div className="state-box error">{error}</div>;
  if (!anime) return <div className="state-box">Data anime kosong.</div>;

  const saved = isSaved(anime.mal_id);

  return (
    <article className="detail-page">
      <Link to="/" className="back-link">
        ← Kembali ke Katalog
      </Link>

      <div className="detail-header">
        <div className="detail-poster-col">
          <img src={anime.images?.jpg?.large_image_url} alt={anime.title} />
          {/* Tombol +Watchlist langsung tanpa syarat, konsisten dengan Home */}
          <button
            type="button"
            className={saved ? "btn-saved full-btn" : "btn-save full-btn"}
            onClick={() =>
              saved ? removeFromWatchlist(anime.mal_id) : addToWatchlist(anime)
            }
          >
            {saved ? "Tersimpan di Watchlist ✓" : "+ Tambah ke Watchlist"}
          </button>
        </div>

        <div className="detail-info-col">
          <div className="title-score-row">
            <div>
              <h2>{anime.title}</h2>
              <p className="subtitle">{anime.title_japanese}</p>
            </div>
            <div className="score-highlight">
              <span className="score-label">SKOR</span>
              <strong>★ {anime.score}</strong>
            </div>
          </div>

          <div className="detail-badges">
            <span>Tipe: {anime.type}</span>
            <span>Tahun: {anime.seasonYear}</span>
            <span>Studio: {anime.studio}</span>
            <span>
              Episode: {anime.episodes} ({anime.duration})
            </span>
            <span>Status: {anime.status}</span>
          </div>

          <p className="genre-line">
            <strong>Genre:</strong> {anime.genres?.join(", ") || "-"}
          </p>

          {anime.trailerUrl && (
            <a
              href={anime.trailerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-trailer"
            >
              ▶ Tonton Trailer YouTube
            </a>
          )}

          <div className="synopsis-box">
            <strong>Sinopsis:</strong>
            <p className="synopsis">{anime.synopsis}</p>
          </div>
        </div>
      </div>

      {/* Related Entries (Hanya tampil jika datanya ada) */}
      {anime.relations && anime.relations.length > 0 && (
        <section className="detail-section">
          <h3>Related Entries</h3>
          <div className="related-grid">
            {anime.relations.map((rel) => (
              <Link
                key={`${rel.relationType}-${rel.id}`}
                to={`/anime/${rel.id}`}
                className="related-card"
              >
                {rel.cover && <img src={rel.cover} alt={rel.title} />}
                <div>
                  <span className="rel-type">
                    {rel.relationType} ({rel.format})
                  </span>
                  <strong>{rel.title}</strong>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Opening & Ending Theme (Hanya tampil jika datanya ada) */}
      {(anime.openings?.length > 0 || anime.endings?.length > 0) && (
        <section className="detail-section themes-grid">
          {anime.openings?.length > 0 && (
            <div className="theme-box">
              <h3>🎵 Opening Theme</h3>
              <ul>
                {anime.openings.map((op, idx) => (
                  <li key={idx}>{op}</li>
                ))}
              </ul>
            </div>
          )}
          {anime.endings?.length > 0 && (
            <div className="theme-box">
              <h3>🎶 Ending Theme</h3>
              <ul>
                {anime.endings.map((ed, idx) => (
                  <li key={idx}>{ed}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Form Ulasan & Rating Pribadi (Maksimal 1 ulasan + tombol Hapus) */}
      <section className="detail-section">
        <h3>Ulasan & Rating Pribadi</h3>

        {!review ? (
          <>
            <form className="review-form" onSubmit={handleReviewSubmit}>
              <select
                value={userRating}
                onChange={(e) => setUserRating(e.target.value)}
              >
                {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((num) => (
                  <option key={num} value={num}>
                    ★ {num}/10
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Tulis pendapatmu tentang anime ini (min. 5 karakter)..."
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
              />
              <button type="submit" className="btn-save">
                Kirim Ulasan
              </button>
            </form>
            {formError && <p className="form-error">{formError}</p>}
          </>
        ) : (
          <div className="review-item">
            <div className="review-top">
              <strong>★ {review.rating}/10</strong>
              <div className="review-actions">
                <span>{review.date}</span>
                <button
                  type="button"
                  className="btn-delete"
                  onClick={handleDeleteReview}
                >
                  Hapus
                </button>
              </div>
            </div>
            <p>{review.text}</p>
          </div>
        )}
      </section>
    </article>
  );
}
