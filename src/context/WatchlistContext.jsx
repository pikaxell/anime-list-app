import { createContext, useContext, useState, useEffect } from "react";

const WatchlistContext = createContext();

const DEFAULT_LISTS = ["Watchlist Utama", "Musik"];

export function WatchlistProvider({ children }) {
  const [watchlist, setWatchlist] = useState(() => {
    try {
      const saved = localStorage.getItem("anime_watchlist");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [lists, setLists] = useState(() => {
    try {
      const savedLists = localStorage.getItem("anime_watchlist_categories");
      return savedLists ? JSON.parse(savedLists) : DEFAULT_LISTS;
    } catch {
      return DEFAULT_LISTS;
    }
  });

  useEffect(() => {
    localStorage.setItem("anime_watchlist", JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    localStorage.setItem("anime_watchlist_categories", JSON.stringify(lists));
  }, [lists]);

  const addToWatchlist = (anime) => {
    setWatchlist((prev) => {
      if (prev.some((item) => item.mal_id === anime.mal_id)) return prev;
      // Otomatis masuk ke daftar "Musik" jika tipe animenya MUSIC, selain itu "Watchlist Utama"
      const defaultCategory =
        anime.type?.toUpperCase() === "MUSIC" ? "Musik" : "Watchlist Utama";
      return [
        {
          ...anime,
          listName: anime.listName || defaultCategory,
        },
        ...prev,
      ];
    });
  };

  const removeFromWatchlist = (id) => {
    setWatchlist((prev) => prev.filter((item) => item.mal_id !== id));
  };

  const isSaved = (id) => watchlist.some((item) => item.mal_id === id);

  const createList = (name) => {
    const clean = name.trim();
    if (!clean) return false;
    if (lists.some((l) => l.toLowerCase() === clean.toLowerCase()))
      return false;
    setLists((prev) => [...prev, clean]);
    return true;
  };

  const deleteList = (name) => {
    if (DEFAULT_LISTS.includes(name)) return;
    setLists((prev) => prev.filter((l) => l !== name));
    setWatchlist((prev) =>
      prev.map((item) =>
        item.listName === name
          ? { ...item, listName: "Watchlist Utama" }
          : item,
      ),
    );
  };

  const assignItemList = (id, listName) => {
    setWatchlist((prev) =>
      prev.map((item) => (item.mal_id === id ? { ...item, listName } : item)),
    );
  };

  return (
    <WatchlistContext.Provider
      value={{
        watchlist,
        lists,
        addToWatchlist,
        removeFromWatchlist,
        isSaved,
        createList,
        deleteList,
        assignItemList,
      }}
    >
      {children}
    </WatchlistContext.Provider>
  );
}

export const useWatchlist = () => useContext(WatchlistContext);
