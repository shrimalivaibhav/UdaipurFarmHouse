import fs from "fs";
import path from "path";

export interface ReportHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export function slugifyHeading(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, "")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function extractReportHeadings(markdown: string): ReportHeading[] {
  const headings: ReportHeading[] = [];
  const counts = new Map<string, number>();
  const lines = markdown.split(/\r?\n/);

  for (const line of lines) {
    const match = /^(#{2,3})\s+(.+?)\s*$/.exec(line);
    if (!match) continue;
    const level = match[1].length as 2 | 3;
    const cleanText = match[2]
      .replace(/\*\*/g, "")
      .replace(/`/g, "")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .trim();
    const base = slugifyHeading(cleanText) || "section";
    const seen = counts.get(base) ?? 0;
    counts.set(base, seen + 1);
    const id = seen === 0 ? base : `${base}-${seen}`;
    headings.push({ id, text: cleanText, level });
  }

  return headings;
}

export function loadComprehensiveReport(): {
  markdown: string | null;
  lastModified: string | null;
  headings: ReportHeading[];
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
        headings: extractReportHeadings(markdown),
      };
    }
  } catch {
    // Graceful fallback if report file is not available
  }
  return { markdown: null, lastModified: null, headings: [] };
}
