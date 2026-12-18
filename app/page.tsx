import WorkloadForm from "@/components/WorkloadForm";

export default function Home() {
  return (
    <main>
      <header className="mx-auto max-w-3xl px-6 pt-20 pb-10">
        <p className="text-sm uppercase tracking-[0.3em] text-emerald-300">Trimline · by Meterline</p>
        <h1 className="mt-4 text-5xl font-semibold leading-tight">Your LLM bill is lying to you.</h1>
        <p className="mt-4 text-lg text-emerald-100/80">
          Most teams pick a model at launch and never revisit it. Describe your workload —
          Trimline shows what it should cost after downgrades, prompt caching, batch pricing
          and routing. No login. Results first, email later.
        </p>
      </header>
      <WorkloadForm />
    </main>
  );
}
