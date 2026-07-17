import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { DashboardClient } from "@/components/DashboardClient";
import type { WatchlistItem } from "@/lib/types";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: items } = await supabase
    .from("watchlist_items")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const params = await searchParams;
  const activeTab = params.tab === "watched" ? "watched" : "to_watch";

  return (
    <DashboardClient
      initialItems={(items as WatchlistItem[]) || []}
      initialTab={activeTab}
      userEmail={user.email || ""}
    />
  );
}
