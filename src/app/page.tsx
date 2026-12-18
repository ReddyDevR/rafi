import { Suspense } from "react";
import { readEngagementData } from "@/lib/store";
import EngagementExperience from "@/components/EngagementExperience";

async function MemoriesLoader() {
  const data = await readEngagementData();
  return <EngagementExperience initialData={data} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0a0809] flex items-center justify-center text-xs tracking-[0.35em] uppercase text-[#f3e5ab]">
          Preparing Your Engagement Memories...
        </div>
      }
    >
      <MemoriesLoader />
    </Suspense>
  );
}
