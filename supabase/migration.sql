-- Create the watchlist_items table
CREATE TABLE IF NOT EXISTS public.watchlist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('movie', 'show')),
  genre TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'to_watch' CHECK (status IN ('to_watch', 'watched')),
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  review TEXT CHECK (char_length(review) <= 280),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create an index on user_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_watchlist_items_user_id ON public.watchlist_items(user_id);

-- Create an index on status for filtering
CREATE INDEX IF NOT EXISTS idx_watchlist_items_status ON public.watchlist_items(user_id, status);

-- Enable Row Level Security
ALTER TABLE public.watchlist_items ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only view their own rows
CREATE POLICY "Users can view own items"
  ON public.watchlist_items
  FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can only insert their own rows
CREATE POLICY "Users can insert own items"
  ON public.watchlist_items
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can only update their own rows
CREATE POLICY "Users can update own items"
  ON public.watchlist_items
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can only delete their own rows
CREATE POLICY "Users can delete own items"
  ON public.watchlist_items
  FOR DELETE
  USING (auth.uid() = user_id);

-- Function to auto-update updated_at on row changes
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to call the function on updates
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.watchlist_items
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();
