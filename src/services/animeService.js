const ANILIST_URL = "https://graphql.anilist.co";

function mapAniListMedia(media) {
  return {
    mal_id: media.id,
    title: media.title?.romaji || media.title?.english || "Tanpa Judul",
    title_english: media.title?.english || "",
    title_japanese: media.title?.native || "",
    type: media.format || "TV",
    episodes: media.episodes || "?",
    duration: media.duration ? `${media.duration} mnt/ep` : "-",
    seasonYear: media.seasonYear || "-",
    genres: media.genres || [],
    studio: media.studios?.nodes?.[0]?.name || "Tidak diketahui",
    trailerUrl:
      media.trailer?.site === "youtube" && media.trailer?.id
        ? `https://www.youtube.com/watch?v=${media.trailer.id}`
        : null,
    score: media.averageScore ? (media.averageScore / 10).toFixed(2) : "N/A",
    status: media.status || "UNKNOWN",
    synopsis: media.description
      ? media.description.replace(/<[^>]+>/g, "")
      : "Sinopsis tidak tersedia.",
    images: {
      jpg: {
        image_url: media.coverImage?.large || "",
        large_image_url:
          media.coverImage?.extraLarge || media.coverImage?.large || "",
      },
    },
    relations:
      media.relations?.edges
        ?.filter((edge) => edge.node?.type === "ANIME")
        .map((edge) => ({
          id: edge.node.id,
          relationType: edge.relationType.replace(/_/g, " "),
          title: edge.node.title?.romaji || edge.node.title?.english,
          format: edge.node.format || "ANIME",
          cover: edge.node.coverImage?.medium || "",
        })) || [],
    openings: [],
    endings: [],
  };
}

// Ambil lagu Opening & Ending dari Jikan API (timeout 3 detik agar tidak menghambat)
async function fetchThemesFromJikan(title) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);
  try {
    const searchRes = await fetch(
      `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(title)}&limit=1`,
      { signal: controller.signal },
    );
    if (!searchRes.ok) return { openings: [], endings: [] };
    const searchJson = await searchRes.json();
    const malId = searchJson.data?.[0]?.mal_id;
    if (!malId) return { openings: [], endings: [] };

    const themeRes = await fetch(
      `https://api.jikan.moe/v4/anime/${malId}/themes`,
      {
        signal: controller.signal,
      },
    );
    if (!themeRes.ok) return { openings: [], endings: [] };
    const themeJson = await themeRes.json();
    return {
      openings: themeJson.data?.openings || [],
      endings: themeJson.data?.endings || [],
    };
  } catch {
    return { openings: [], endings: [] };
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchAnimeList({
  page = 1,
  q = "",
  type = "",
  orderBy = "popularity",
  sort = "asc",
}) {
  let sortEnum = ["POPULARITY_DESC"];
  if (orderBy === "score") {
    sortEnum = sort === "desc" ? ["SCORE_DESC"] : ["SCORE"];
  } else if (orderBy === "title") {
    sortEnum = sort === "asc" ? ["TITLE_ROMAJI"] : ["TITLE_ROMAJI_DESC"];
  }

  const variables = {
    page: Number(page),
    perPage: 24,
    sort: sortEnum,
  };

  if (q.trim()) variables.search = q.trim();
  if (type) variables.format = type.toUpperCase();

  const query = `
    query ($page: Int, $perPage: Int, $search: String, $format: MediaFormat, $sort: [MediaSort]) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { lastPage hasNextPage }
        media(type: ANIME, isAdult: false, search: $search, format: $format, sort: $sort) {
          id
          title { romaji english native }
          format
          episodes
          seasonYear
          genres
          averageScore
          coverImage { large extraLarge }
        }
      }
    }
  `;

  const response = await fetch(ANILIST_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok)
    throw new Error(`Gagal memuat data (Status: ${response.status})`);
  const json = await response.json();
  if (json.errors) throw new Error(json.errors[0]?.message || "Query gagal.");

  const pageData = json.data.Page;
  return {
    data: pageData.media.map(mapAniListMedia),
    pagination: {
      last_visible_page: pageData.pageInfo.lastPage || 1,
      has_next_page: Boolean(pageData.pageInfo.hasNextPage),
    },
  };
}

export async function fetchAnimeById(id) {
  const query = `
    query ($id: Int) {
      Media(id: $id, type: ANIME) {
        id
        title { romaji english native }
        format
        episodes
        duration
        seasonYear
        genres
        averageScore
        status
        description
        studios(isMain: true) {
          nodes { name }
        }
        trailer { id site }
        coverImage { large extraLarge }
        relations {
          edges {
            relationType
            node {
              id
              type
              format
              title { romaji english }
              coverImage { medium }
            }
          }
        }
      }
    }
  `;

  const response = await fetch(ANILIST_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ query, variables: { id: Number(id) } }),
  });

  if (!response.ok) throw new Error("Detail anime tidak ditemukan.");
  const json = await response.json();
  if (json.errors || !json.data?.Media)
    throw new Error("Detail anime tidak ditemukan.");

  const mapped = mapAniListMedia(json.data.Media);
  const themes = await fetchThemesFromJikan(mapped.title);
  return { ...mapped, ...themes };
}
