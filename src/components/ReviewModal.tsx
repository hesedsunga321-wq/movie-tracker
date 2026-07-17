"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import type { WatchlistItem } from "@/lib/types";
import { StarRating } from "./StarRating";

interface ReviewModalProps {
  item: WatchlistItem;
  onClose: () => void;
  onSaved: (updatedItem: WatchlistItem) => void;
}

export function ReviewModal({ item, onClose, onSaved }: ReviewModalProps) {
  const [rating, setRating] = useState<number>(item.rating || 0);
  const [review, setReview] = useState(item.review || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    modalRef.current?.focus();
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const updates: { rating: number | null; review: string | null } = {
      rating: rating > 0 ? rating : null,
      review: review.trim() || null,
    };

    const { error: updateError } = await supabase
      .from("watchlist_items")
      .update(updates)
      .eq("id", item.id);

    if (updateError) {
      setError(updateError.message);
      setLoading(false);
      return;
    }

    onSaved({ ...item, ...updates });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-heading"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div ref={modalRef} tabIndex={-1} className="relative bg-white rounded-lg shadow-xl w-full max-w-md p-6 outline-none">
        <h2
          id="review-heading"
          className="text-lg font-semibold text-gray-900 mb-1"
        >
          Rate &amp; Review
        </h2>
        <p className="text-sm text-gray-500 mb-4">{item.title}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rating
            </label>
            <StarRating rating={rating} onRate={setRating} />
          </div>

          <div>
            <label
              htmlFor="review-text"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Quick review
            </label>
            <textarea
              id="review-text"
              value={review}
              onChange={(e) => setReview(e.target.value)}
              maxLength={280}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm resize-none"
              placeholder="What did you think? (max 280 characters)"
            />
            <p className="text-xs text-gray-400 mt-1 text-right">
              {review.length}/280
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="text-sm text-red-600 bg-red-50 p-3 rounded-md"
            >
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2 px-4 bg-indigo-600 text-white font-medium rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
            >
              {loading ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
            >
              Skip
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
