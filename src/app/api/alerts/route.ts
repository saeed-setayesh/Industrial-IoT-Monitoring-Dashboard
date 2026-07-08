import { NextRequest, NextResponse } from "next/server";
import { getRecentAlerts } from "@/lib/alerts";

export async function GET(request: NextRequest) {
  const limit = Math.min(
    parseInt(request.nextUrl.searchParams.get("limit") || "50", 10),
    200
  );

  const alertList = await getRecentAlerts(limit);
  return NextResponse.json({ alerts: alertList });
}
