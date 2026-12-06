import { NextRequest, NextResponse } from "next/server";
import { loadComprehensiveReport } from "@/lib/reportLoader";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { markdown } = loadComprehensiveReport();
  if (!markdown) {
    return NextResponse.json(
      { error: "Comprehensive report not found." },
      { status: 404 }
    );
  }

  const download = request.nextUrl.searchParams.get("download") === "1";
  const headers: Record<string, string> = {
    "Content-Type": "text/markdown; charset=utf-8",
    "Cache-Control": "public, max-age=300, s-maxage=300",
  };

  if (download) {
    headers["Content-Disposition"] =
      'attachment; filename="UDAIPUR_FARMHOUSE_REPORT.md"';
  }

  return new NextResponse(markdown, { status: 200, headers });
}
