"use client";

import { useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function WriterProfileVisit({
  profileId,
}: {
  profileId: string;
}) {
  useEffect(() => {
    let active = true;

    const recordVisit = async () => {
      const { data } = await supabase.auth.getSession();
      const viewerId = data.session?.user.id;
      if (!viewerId || viewerId === profileId) return;

      await supabase
        .from("profile_views")
        .upsert(
          { profile_id: profileId, viewer_id: viewerId },
          { onConflict: "profile_id,viewer_id", ignoreDuplicates: true },
        );
    };

    if (active) recordVisit();
    return () => {
      active = false;
    };
  }, [profileId]);

  return null;
}
