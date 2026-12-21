export type MediaType = "movie" | "tv";
export type SearchType = MediaType | "person";

export interface MovieCardItem {
  id: number;
  mediaType: MediaType;
  title: string;
  year: string;
  rating: string;
  category: string;
  poster: string | null;
  backdrop: string | null;
  overview: string;
  releaseDate: string;
}

export interface Genre {
  id: number;
  name: string;
}

export interface TmdbList<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface TmdbGenreList {
  genres: Genre[];
}

export interface TmdbMovieResult {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  genre_ids?: number[];
  genres?: Genre[];
  runtime?: number | null;
}

export interface TmdbTvResult {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  vote_average: number;
  genre_ids?: number[];
  genres?: Genre[];
  episode_run_time?: number[];
  number_of_seasons?: number;
}

export interface TmdbPersonResult {
  id: number;
  name: string;
  profile_path: string | null;
  known_for_department: string;
  known_for?: Array<TmdbMovieResult | TmdbTvResult>;
}

export interface TmdbCastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

export interface TmdbCrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
}

export interface TmdbCredits {
  cast: TmdbCastMember[];
  crew: TmdbCrewMember[];
}

export interface TmdbVideo {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

export interface TmdbVideoList {
  results: TmdbVideo[];
}

export interface TmdbMovieDetails extends TmdbMovieResult {
  credits?: TmdbCredits;
  videos?: TmdbVideoList;
  similar?: TmdbList<TmdbMovieResult>;
  recommendations?: TmdbList<TmdbMovieResult>;
}

export interface TmdbTvDetails extends TmdbTvResult {
  credits?: TmdbCredits;
  videos?: TmdbVideoList;
  similar?: TmdbList<TmdbTvResult>;
  recommendations?: TmdbList<TmdbTvResult>;
}

export interface PersonSearchItem {
  id: number;
  name: string;
  department: string;
  profile: string | null;
  knownFor: string;
}
