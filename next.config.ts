import type { NextConfig } from "next";

const supabaseHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").hostname;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Listing photos come from Supabase Storage at full size (up to 1 MB each). Next resizes
  // them so a phone downloads a small copy. src/components/Photo.tsx falls back to the
  // original file if a resized copy can't be made.
  images: {
    minimumCacheTTL: 60 * 60 * 24 * 31,
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }]
      : [],
  },
};

export default nextConfig;
