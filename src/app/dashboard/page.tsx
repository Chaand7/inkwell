"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Profile = {
  pen_name: string;
  bio: string;
};

export default function DashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [visitorCount, setVisitorCount] = useState(0);
  const [followers, setFollowers] = useState(0);
  const [following, setFollowing] = useState(0);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData.session?.user;
      if (!user) {
        if (active) setLoading(false);
        return;
      }

      const [profileResult, viewsResult, followersResult, followingResult] = await Promise.all([
        supabase
          .from("profiles")
          .select("pen_name,bio")
          .eq("id", user.id)
          .maybeSingle(),
        supabase
          .from("profile_views")
          .select("viewer_id", { count: "exact", head: true })
          .eq("profile_id", user.id),
        supabase
          .from("follows")
          .select("follower_id", { count: "exact", head: true })
          .eq("following_id", user.id),
        supabase
          .from("follows")
          .select("following_id", { count: "exact", head: true })
          .eq("follower_id", user.id),
      ]);

      if (!active) return;
      setProfile(profileResult.data);
      setVisitorCount(viewsResult.count || 0);
      setFollowers(followersResult.count || 0);
      setFollowing(followingResult.count || 0);
      setShareUrl(
        `${process.env.NEXT_PUBLIC_SITE_URL || "https://inkwell-orcin-pi.vercel.app"}/writers/${user.id}`,
      );
      setLoading(false);
    };

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const copyShareLink = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const shareApp = async () => {
    const appUrl =
      process.env.NEXT_PUBLIC_SITE_URL || "https://inkwell-orcin-pi.vercel.app";
    if (navigator.share) {
      await navigator.share({
        title: "Inkwell",
        text: "Discover stories, poetry and podcasts on Inkwell.",
        url: appUrl,
      });
      return;
    }
    await navigator.clipboard.writeText(appUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (loading) {
    return <main className="dashboard-page"><p>Loading your dashboard…</p></main>;
  }

  if (!profile) {
    return (
      <main className="dashboard-page">
        <h1>Writer dashboard</h1>
        <p>Sign in to view your profile analytics.</p>
        <Link href="/?account=1">Open Inkwell</Link>
      </main>
    );
  }

  return (
    <main className="dashboard-page">
      <header>
        <Link href="/">← Inkwell</Link>
        <p className="eyebrow">WRITER DASHBOARD</p>
        <h1>{profile.pen_name}</h1>
        <p>{profile.bio || "Independent writer on Inkwell."}</p>
      </header>

      <section className="dashboard-stats" aria-label="Writer profile analytics">
        <article>
          <strong>{visitorCount}</strong>
          <span>{visitorCount === 1 ? "Profile visitor" : "Profile visitors"}</span>
          <small>Unique signed-in visitors</small>
        </article>
        <article>
          <strong>{followers}</strong>
          <span>{followers === 1 ? "Follower" : "Followers"}</span>
          <small>Writers following you</small>
        </article>
        <article>
          <strong>{following}</strong>
          <span>Following</span>
          <small>Writers you follow</small>
        </article>
      </section>

      <section className="share-section" aria-label="Share Inkwell">
        <div>
          <p className="eyebrow">GROW YOUR WRITING CIRCLE</p>
          <h2>Share Inkwell</h2>
          <p>Invite readers to discover your writing or share the Inkwell app.</p>
        </div>
        <div className="share-actions">
          <button type="button" onClick={shareApp}>
            Share app
          </button>
          <button type="button" onClick={copyShareLink}>
            {copied ? "Copied!" : "Copy your profile link"}
          </button>
        </div>
        {shareUrl && <input readOnly value={shareUrl} aria-label="Your public profile link" />}
      </section>
    </main>
  );
}
