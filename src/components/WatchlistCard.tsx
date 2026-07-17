"use client";

import { useState } from "react";
import type { WatchlistItem } from "@/lib/types";
import { StarRating } from "./StarRating";

interface WatchlistCardProps {
  item: WatchlistItem;
  onMove: (item: WatchlistItem) => void;
  onDelete: (item: WatchlistItem) => void;
  onReview: (item: WatchlistItem) => void;
}

export function WatchlistCard({ item, onMove, onDelete, onReview }: WatchlistCardProps) {
  const [showConfirm, setShowConfirm] = useState(false);

  function handleDelete() {
    setShowConfirm(true);
  }

  function confirmDelete() {
    onDelete(item);
    setShowConfirm(false);
  }

  return (
    <article className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-semibold text-gray-900 text-base leading-tight">
          {item.title}
        </h3>
        <span
          className={`ml-2 shrink-0 px-2 py-0.5 text-xs font-medium rounded-full ${
            item.type === "movie"
              ? "bg-blue-100 text-blue-700"
              : "bg-purple-100 text-purple-700"
          }`}
        >
          {item.type === "movie" ? "Movie" : "Show"}
        </span>
      </div>

      {item.genre && (
        <p className="text-sm text-gray-500 mb-2">{item.genre}</p>
      )}

      {item.notes && (
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{item.notes}</p>
      )}

      {item.status === "watched" && item.rating && (
        <div className="mb-2">
          <StarRating rating={item.rating} readonly />
        </div>
      )}

      {item.status === "watched" && item.review && (
        <p className="text-sm text-gray-600 italic mb-3 line-clamp-2">
          &ldquo;{item.review}&rdquo;
        </p>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
        <button
          onClick={() => onMove(item)}
          className="text-xs font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
          aria-label={
            item.status === "to_watch"
              ? `Mark "${item.title}" as watched`
              : `Move "${item.title}" back to watch list`
          }
        >
          {item.status === "to_watch" ? "Mark watched" : "Move to list"}
        </button>

        {item.status === "watched" && (
          <button
            onClick={() => onReview(item)}
            className="text-xs font-medium text-gray-600 hover:text-gray-800 transition-colors"
            aria-label={`Rate or review "${item.title}"`}
          >
            Rate/Review
          </button>
        )}

        <button
          onClick={handleDelete}
          className="ml-auto text-xs font-medium text-red-500 hover:text-red-700 transition-colors"
          aria-label={`Delete "${item.title}"`}
        >
          Delete
        </button>
      </div>

      {/* Delete Confirmation */}
      {showConfirm && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-700 mb-2">
            Delete &ldquo;{item.title}&rdquo;? This cannot be undone.
          </p>
          <div className="flex gap-2">
            <button
              onClick={confirmDelete}
              className="px-3 py-1 text-xs font-medium text-white bg-red-600 rounded hover:bg-red-700 transition-colors"
            >
              Yes, delete
            </button>
            <button
              onClick={() => setShowConfirm(false)}
              className="px-3 py-1 text-xs font-medium text-gray-700 bg-gray-100 rounded hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
