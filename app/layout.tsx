import type { Metadata } from "next";
import "./globals.css";
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  process.env.RENDER_EXTERNAL_URL ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  // Absolute origin so OG image URLs in shared report links resolve;
  // NEXT_PUBLIC_SITE_URL overrides the host-provided URL.
  metadataBase: new URL(siteUrl),
  title: "Trimline — LLM Cost Optimizer by Meterline",
  description: "Find what your LLM workload should actually cost.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
