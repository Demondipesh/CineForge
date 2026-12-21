import "server-only";

import type {
  Genre,
  MediaType,
  MovieCardItem,
  SearchType,
  TmdbCredits,
  TmdbGenreList,
  TmdbList,
  TmdbMovieDetails,
  TmdbMovieResult,
  TmdbPersonResult,
  TmdbTvDetails,
  TmdbTvResult,
  TmdbVideoList,
} from "@/src/types/movie";

const API_BASE = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p";
const DEFAULT_REVALIDATE_SECONDS = 1800;

export class TmdbError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "TmdbError";
  }
}

export function tmdbImage(path: string | null | undefined, size: "w185" | "w342" | "w500" | "w780" | "original" = "w500") {
  return path ? `${IMAGE_BASE}/${size}${path}` : null;
}

async function tmdbFetch<T>(
  endpoint: string,
  params: Record<string, string> = {},
  revalidate = DEFAULT_REVALIDATE_SECONDS,
): Promise<T> {
  const token = process.env.TMDB_ACCESS_TOKEN;
  if (!token) {
    throw new TmdbError("TMDB_ACCESS_TOKEN is not configured on the server.");
  }

  const url = new URL(`${API_BASE}${endpoint}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    next: { revalidate },
  });

  if (!response.ok) {
    const message = response.status === 429
      ? "TMDB rate limit reached. Please try again shortly."
      : `TMDB request failed with status ${response.status}.`;
    throw new TmdbError(message, response.status);
  }

  return response.json() as Promise<T>;
}

function mapMovie(movie: TmdbMovieResult, genreNames: Map<number, string> = new Map()): MovieCardItem {
  const date = movie.release_date ?? "";
  const genres = movie.genres?.map((genre) => genre.name)
    ?? movie.genre_ids?.map((id) => genreNames.get(id)).filter((name): name is string => Boolean(name))
    ?? [];

  return {
    id: movie.id,
    mediaType: "movie",
    title: movie.title,
    year: date.slice(0, 4) || "—",
    rating: movie.vote_average > 0 ? movie.vote_average.toFixed(1) : "NR",
    category: genres.slice(0, 2).join(" · ") || "Movie",
    poster: tmdbImage(movie.poster_path),
    backdrop: tmdbImage(movie.backdrop_path, "w780"),
    overview: movie.overview,
    releaseDate: date,
  };
}

function mapTv(show: TmdbTvResult, genreNames: Map<number, string> = new Map()): MovieCardItem {
  const date = show.first_air_date ?? "";
  const genres = show.genres?.map((genre) => genre.name)
    ?? show.genre_ids?.map((id) => genreNames.get(id)).filter((name): name is string => Boolean(name))
    ?? [];

  return {
    id: show.id,
    mediaType: "tv",
    title: show.name,
    year: date.slice(0, 4) || "—",
    rating: show.vote_average > 0 ? show.vote_average.toFixed(1) : "NR",
    category: genres.slice(0, 2).join(" · ") || "TV",
    poster: tmdbImage(show.poster_path),
    backdrop: tmdbImage(show.backdrop_path, "w780"),
    overview: show.overview,
    releaseDate: date,
  };
}

async function mappedMovieList(endpoint: string, params?: Record<string, string>) {
  const [list, genres] = await Promise.all([
    tmdbFetch<TmdbList<TmdbMovieResult>>(endpoint, params),
    getMovieGenres(),
  ]);
  const genreNames = new Map(genres.map((genre) => [genre.id, genre.name]));
  return list.results.map((movie) => mapMovie(movie, genreNames));
}

async function mappedTvList(endpoint: string, params?: Record<string, string>) {
  const [list, genres] = await Promise.all([
    tmdbFetch<TmdbList<TmdbTvResult>>(endpoint, params),
    getTvGenres(),
  ]);
  const genreNames = new Map(genres.map((genre) => [genre.id, genre.name]));
  return list.results.map((show) => mapTv(show, genreNames));
}

export function getTrendingMovies() {
  return mappedMovieList("/trending/movie/week");
}

export function getPopularMovies() {
  return mappedMovieList("/movie/popular");
}

export function getMoviesByGenre(genreId: number) {
  return mappedMovieList("/discover/movie", {
    with_genres: String(genreId),
    sort_by: "popularity.desc",
  });
}

export function getTopRatedMovies() {
  return mappedMovieList("/movie/top_rated");
}

export function getNowPlayingMovies() {
  return mappedMovieList("/movie/now_playing");
}

export function getUpcomingMovies() {
  return mappedMovieList("/movie/upcoming");
}

export function getPopularTvShows() {
  return mappedTvList("/tv/popular");
}

export function getTrendingTvShows() {
  return mappedTvList("/trending/tv/week");
}

export function getTvShowsByGenre(genreId: number) {
  return mappedTvList("/discover/tv", {
    with_genres: String(genreId),
    sort_by: "popularity.desc",
  });
}

export async function getMovieGenres(): Promise<Genre[]> {
  return (await tmdbFetch<TmdbGenreList>("/genre/movie/list")).genres;
}

export async function getTvGenres(): Promise<Genre[]> {
  return (await tmdbFetch<TmdbGenreList>("/genre/tv/list")).genres;
}

export async function getMovieDetails(id: number): Promise<TmdbMovieDetails> {
  return tmdbFetch<TmdbMovieDetails>(`/movie/${id}`, {
    append_to_response: "credits,videos,similar,recommendations",
  });
}

export async function getTvDetails(id: number): Promise<TmdbTvDetails> {
  return tmdbFetch<TmdbTvDetails>(`/tv/${id}`, {
    append_to_response: "credits,videos,similar,recommendations",
  });
}

export async function getMovieCredits(id: number): Promise<TmdbCredits> {
  return tmdbFetch<TmdbCredits>(`/movie/${id}/credits`);
}

export async function getTvCredits(id: number): Promise<TmdbCredits> {
  return tmdbFetch<TmdbCredits>(`/tv/${id}/credits`);
}

export async function getSimilarMovies(id: number): Promise<MovieCardItem[]> {
  return (await mappedMovieList(`/movie/${id}/similar`)).slice(0, 12);
}

export async function getMovieRecommendations(id: number): Promise<MovieCardItem[]> {
  return (await mappedMovieList(`/movie/${id}/recommendations`)).slice(0, 12);
}

export async function getMovieVideos(id: number): Promise<TmdbVideoList> {
  return tmdbFetch<TmdbVideoList>(`/movie/${id}/videos`);
}

export async function getTvVideos(id: number): Promise<TmdbVideoList> {
  return tmdbFetch<TmdbVideoList>(`/tv/${id}/videos`);
}

export async function searchMovies(query: string): Promise<MovieCardItem[]> {
  const list = await tmdbFetch<TmdbList<TmdbMovieResult>>(
    "/search/movie",
    { query, include_adult: "false" },
    60,
  );
  return list.results.map((movie) => mapMovie(movie));
}

export async function searchTvShows(query: string): Promise<MovieCardItem[]> {
  const list = await tmdbFetch<TmdbList<TmdbTvResult>>(
    "/search/tv",
    { query, include_adult: "false" },
    60,
  );
  return list.results.map((show) => mapTv(show));
}

export async function searchPeople(query: string): Promise<TmdbPersonResult[]> {
  const list = await tmdbFetch<TmdbList<TmdbPersonResult>>(
    "/search/person",
    { query, include_adult: "false" },
    60,
  );
  return list.results;
}

export function mapTmdbMovie(movie: TmdbMovieResult): MovieCardItem {
  return mapMovie(movie);
}

export function mapTmdbTv(show: TmdbTvResult): MovieCardItem {
  return mapTv(show);
}

export function isSearchType(value: string): value is SearchType {
  return value === "movie" || value === "tv" || value === "person";
}

export function mediaTypeFromSearchType(value: SearchType): MediaType | null {
  return value === "person" ? null : value;
}
