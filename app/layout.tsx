import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  // Set NEXT_PUBLIC_SITE_URL to the deployed origin so OG image URLs in
  // shared report links resolve absolutely; localhost is the dev fallback.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "Trimline — LLM Cost Optimizer by Meterline",
  description: "Find what your LLM workload should actually cost.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
