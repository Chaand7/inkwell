"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Props = {
  profileId: string;
};

export default function FollowControls({ profileId }: Props) {
  const [viewerId, setViewerId] = useState<string | null>(null);
  const [followers, setFollowers] = useState(0);
  const [following, setFollowing] = useState(0);
  const [isFollowing, setIsFollowing] = useState(false);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    let active = true;

    const load = async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData.session?.user.id || null;
      const [followersResult, followingResult, relationResult] = await Promise.all([
        supabase
          .from("follows")
          .select("follower_id", { count: "exact", head: true })
          .eq("following_id", profileId),
        supabase
          .from("follows")
          .select("following_id", { count: "exact", head: true })
          .eq("follower_id", profileId),
        userId
          ? supabase
              .from("follows")
              .select("follower_id")
              .eq("follower_id", userId)
              .eq("following_id", profileId)
              .maybeSingle()
          : Promise.resolve({ data: null }),
      ]);

      if (!active) return;
      setViewerId(userId);
      setFollowers(followersResult.count || 0);
      setFollowing(followingResult.count || 0);
      setIsFollowing(Boolean(relationResult.data));
      setBusy(false);
    };

    load();
    return () => {
      active = false;
    };
  }, [profileId]);

  const toggleFollow = async () => {
    if (!viewerId || viewerId === profileId || busy) return;
    setBusy(true);

    if (isFollowing) {
      const { error } = await supabase
        .from("follows")
        .delete()
        .eq("follower_id", viewerId)
        .eq("following_id", profileId);
      if (!error) {
        setIsFollowing(false);
        setFollowers((count) => Math.max(0, count - 1));
      }
    } else {
      const { error } = await supabase
        .from("follows")
        .insert({ follower_id: viewerId, following_id: profileId });
      if (!error) {
        setIsFollowing(true);
        setFollowers((count) => count + 1);
      }
    }

    setBusy(false);
  };

  return (
    <section className="profile-social" aria-label="Writer follow information">
      <div><strong>{followers}</strong><span>{followers === 1 ? "Follower" : "Followers"}</span></div>
      <div><strong>{following}</strong><span>Following</span></div>
      {viewerId && viewerId !== profileId && (
        <button type="button" onClick={toggleFollow} disabled={busy}>
          {isFollowing ? "Unfollow" : "Follow"}
        </button>
      )}
      {!viewerId && <small>Sign in to follow this writer.</small>}
    </section>
  );
}
