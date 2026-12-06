import DashboardShell from "@/components/DashboardShell";
import { loadComprehensiveReport } from "@/lib/reportLoader";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const { markdown, lastModified } = loadComprehensiveReport();
  return (
    <DashboardShell
      reportMarkdown={markdown}
      reportLastModified={lastModified}
    />
  );
}
