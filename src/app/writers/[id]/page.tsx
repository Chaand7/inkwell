import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import WriterProfileVisit from "./writer-profile-visit";
import FollowControls from "./follow-controls";

export const instant = false;

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

export default async function WriterProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data: profile } = await supabase
    .from("profiles")
    .select("id,pen_name,bio")
    .eq("id", id)
    .maybeSingle();

  if (!profile) {
    return (
      <main className="dashboard-page">
        <h1>Writer not found</h1>
        <Link href="/">Return to Inkwell</Link>
      </main>
    );
  }

  return (
    <main className="dashboard-page">
      <WriterProfileVisit profileId={profile.id} />
      <header>
        <Link href="/">← Inkwell</Link>
        <p className="eyebrow">INKWELL WRITER</p>
        <h1>{profile.pen_name}</h1>
        <p>{profile.bio || "Independent writer on Inkwell."}</p>
        <FollowControls profileId={profile.id} />
      </header>
    </main>
  );
}
