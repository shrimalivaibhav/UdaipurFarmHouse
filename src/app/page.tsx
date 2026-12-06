import fs from "fs";
import path from "path";
import DashboardShell from "@/components/DashboardShell";

export const dynamic = "force-dynamic";

function loadComprehensiveReport(): {
  markdown: string | null;
  lastModified: string | null;
} {
  const reportPath = path.join(
    process.cwd(),
    "docs",
    "UDAIPUR_FARMHOUSE_REPORT.md"
  );
  try {
    if (fs.existsSync(reportPath)) {
      const markdown = fs.readFileSync(reportPath, "utf8");
      const stat = fs.statSync(reportPath);
      return {
        markdown,
        lastModified: stat.mtime.toISOString(),
      };
    }
  } catch {
    // Graceful fallback if report file is not yet available
  }
  return { markdown: null, lastModified: null };
}

export default function HomePage() {
  const { markdown, lastModified } = loadComprehensiveReport();
  return (
    <DashboardShell
      reportMarkdown={markdown}
      reportLastModified={lastModified}
    />
  );
}
