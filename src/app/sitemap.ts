import type { MetadataRoute } from "next";
import { supabase } from "@/lib/supabase";

const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://inkwell-orcin-pi.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id")
    .order("id");

  const writerPages =
    profiles?.map((profile) => ({
      url: `${baseUrl}/writers/${profile.id}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })) || [];

  return [
    {
      url: baseUrl,
      changeFrequency: "daily",
      priority: 1,
    },
    ...writerPages,
  ];
}
