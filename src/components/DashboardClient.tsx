"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { WatchlistItem } from "@/lib/types";
import { WatchlistCard } from "./WatchlistCard";
import { AddTitleModal } from "./AddTitleModal";
import { ReviewModal } from "./ReviewModal";

interface DashboardClientProps {
  initialItems: WatchlistItem[];
  initialTab: "to_watch" | "watched";
  userEmail: string;
}

export function DashboardClient({
  initialItems,
  initialTab,
  userEmail,
}: DashboardClientProps) {
  const [items, setItems] = useState<WatchlistItem[]>(initialItems);
  const [activeTab, setActiveTab] = useState<"to_watch" | "watched">(initialTab);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "movie" | "show">("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [reviewItem, setReviewItem] = useState<WatchlistItem | null>(null);
  const router = useRouter();
  const supabase = createClient();

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (item.status !== activeTab) return false;
      if (typeFilter !== "all" && item.type !== typeFilter) return false;
      if (
        searchQuery &&
        !item.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
        return false;
      return true;
    });
  }, [items, activeTab, typeFilter, searchQuery]);

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  function handleTabChange(tab: "to_watch" | "watched") {
    setActiveTab(tab);
    const url = tab === "watched" ? "/dashboard?tab=watched" : "/dashboard";
    window.history.replaceState(null, "", url);
  }

  async function handleMoveItem(item: WatchlistItem) {
    const newStatus = item.status === "to_watch" ? "watched" : "to_watch";
    const updates: Partial<WatchlistItem> = { status: newStatus };

    // Reset rating/review when moving back to "to_watch"
    if (newStatus === "to_watch") {
      updates.rating = null;
      updates.review = null;
    }

    const { error } = await supabase
      .from("watchlist_items")
      .update(updates)
      .eq("id", item.id);

    if (!error) {
      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, ...updates } : i
        )
      );

      // Open review modal when marking as watched
      if (newStatus === "watched") {
        setReviewItem({ ...item, ...updates } as WatchlistItem);
      }
    }
  }

  async function handleDeleteItem(item: WatchlistItem) {
    const { error } = await supabase
      .from("watchlist_items")
      .delete()
      .eq("id", item.id);

    if (!error) {
      setItems((prev) => prev.filter((i) => i.id !== item.id));
    }
  }

  function handleItemAdded(newItem: WatchlistItem) {
    setItems((prev) => [newItem, ...prev]);
  }

  function handleReviewUpdated(updatedItem: WatchlistItem) {
    setItems((prev) =>
      prev.map((i) => (i.id === updatedItem.id ? updatedItem : i))
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-indigo-600">Watchlist</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500 hidden sm:block">
              {userEmail}
            </span>
            <button
              onClick={handleSignOut}
              className="text-sm text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {/* Tabs */}
        <div className="flex items-center justify-between mb-6">
          <nav className="flex gap-1 bg-gray-100 p-1 rounded-lg" role="tablist">
            <button
              role="tab"
              aria-selected={activeTab === "to_watch"}
              onClick={() => handleTabChange("to_watch")}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === "to_watch"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              To Watch
            </button>
            <button
              role="tab"
              aria-selected={activeTab === "watched"}
              onClick={() => handleTabChange("watched")}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === "watched"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Watched
            </button>
          </nav>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            aria-label="Add a new title"
          >
            + Add Title
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <label htmlFor="search" className="sr-only">
              Search titles
            </label>
            <input
              id="search"
              type="text"
              placeholder="Search titles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
            />
            <svg
              className="absolute left-3 top-2.5 w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>

          <div>
            <label htmlFor="typeFilter" className="sr-only">
              Filter by type
            </label>
            <select
              id="typeFilter"
              value={typeFilter}
              onChange={(e) =>
                setTypeFilter(e.target.value as "all" | "movie" | "show")
              }
              className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm bg-white"
            >
              <option value="all">All types</option>
              <option value="movie">Movies</option>
              <option value="show">Shows</option>
            </select>
          </div>
        </div>

        {/* Items Grid */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500">
              {searchQuery || typeFilter !== "all"
                ? "No items match your filters."
                : activeTab === "to_watch"
                ? 'Your "To Watch" list is empty. Add something!'
                : "You haven't marked anything as watched yet."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.map((item) => (
              <WatchlistCard
                key={item.id}
                item={item}
                onMove={handleMoveItem}
                onDelete={handleDeleteItem}
                onReview={setReviewItem}
              />
            ))}
          </div>
        )}
      </div>

      {/* Add Title Modal */}
      {showAddModal && (
        <AddTitleModal
          onClose={() => setShowAddModal(false)}
          onItemAdded={handleItemAdded}
        />
      )}

      {/* Review Modal */}
      {reviewItem && (
        <ReviewModal
          item={reviewItem}
          onClose={() => setReviewItem(null)}
          onSaved={handleReviewUpdated}
        />
      )}
    </div>
  );
}
