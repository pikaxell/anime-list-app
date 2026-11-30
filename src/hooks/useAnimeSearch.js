import { useState, useEffect } from "react";
import { fetchAnimeList } from "../services/animeService";

export function useAnimeSearch({ page, q, type, orderBy, sort }) {
  const [animeList, setAnimeList] = useState([]);
  const [pagination, setPagination] = useState({
    last_visible_page: 1,
    has_next_page: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchAnimeList({ page, q, type, orderBy, sort });
        if (isMounted) {
          setAnimeList(result.data || []);
          setPagination(
            result.pagination || { last_visible_page: 1, has_next_page: false },
          );
        }
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    }, 350); // Debounce agar tidak terkena rate-limit Jikan API

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [page, q, type, orderBy, sort]);

  return { animeList, pagination, loading, error };
}
