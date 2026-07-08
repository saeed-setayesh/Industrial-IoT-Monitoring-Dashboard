import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sensorReadings } from "@/lib/db/schema";
import { and, gte, lte, eq, desc } from "drizzle-orm";
import { SENSOR_TYPES } from "@/lib/constants";
import type { SensorType } from "@/lib/constants";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const sensor = searchParams.get("sensor") as SensorType | null;
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const limit = Math.min(parseInt(searchParams.get("limit") || "1000", 10), 5000);

  const conditions = [];

  if (sensor && SENSOR_TYPES.includes(sensor)) {
    conditions.push(eq(sensorReadings.sensorType, sensor));
  }
  if (from) {
    conditions.push(gte(sensorReadings.recordedAt, new Date(from)));
  }
  if (to) {
    conditions.push(lte(sensorReadings.recordedAt, new Date(to)));
  }

  const readings = await db
    .select()
    .from(sensorReadings)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(sensorReadings.recordedAt))
    .limit(limit);

  return NextResponse.json({ readings });
}
