export interface WatchlistItem {
  id: string;
  user_id: string;
  title: string;
  type: "movie" | "show";
  genre: string | null;
  notes: string | null;
  status: "to_watch" | "watched";
  rating: number | null;
  review: string | null;
  created_at: string;
  updated_at: string;
}
