import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["ffmpeg-static", "fluent-ffmpeg"],
  // Include ffmpeg binary in recordings API deployment (Vercel serverless)
  outputFileTracingIncludes: {
    "/api/recordings": ["./node_modules/ffmpeg-static/ffmpeg"],
  },
};

export default nextConfig;
