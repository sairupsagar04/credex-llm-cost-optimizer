import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Trimline — LLM Cost Optimizer by Meterline", description: "Find what your LLM workload should actually cost." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
