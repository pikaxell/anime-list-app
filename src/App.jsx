import { BrowserRouter, Routes, Route } from "react-router-dom";
import { WatchlistProvider } from "./context/WatchlistContext";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import AnimeDetailPage from "./pages/AnimeDetailPage";
import WatchlistPage from "./pages/WatchlistPage";
import "./App.css";

export default function App() {
  return (
    <WatchlistProvider>
      <BrowserRouter basename="/tugas-8">
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="anime/:id" element={<AnimeDetailPage />} />
            <Route path="watchlist" element={<WatchlistPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </WatchlistProvider>
  );
}
