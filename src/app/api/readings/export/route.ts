import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sensorReadings } from "@/lib/db/schema";
import { and, gte, lte, eq, asc } from "drizzle-orm";
import { format } from "date-fns";
import { SENSOR_TYPES } from "@/lib/constants";
import type { SensorType } from "@/lib/constants";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const sensor = searchParams.get("sensor") as SensorType | null;
  const from = searchParams.get("from");
  const to = searchParams.get("to");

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
    .orderBy(asc(sensorReadings.recordedAt))
    .limit(50000);

  const header = "id,sensor_type,value,unit,is_anomaly,z_score,recorded_at\n";
  const rows = readings
    .map((r) =>
      [
        r.id,
        r.sensorType,
        r.value,
        r.unit,
        r.isAnomaly,
        r.zScore ?? "",
        format(r.recordedAt, "yyyy-MM-dd'T'HH:mm:ss.SSSxxx"),
      ].join(",")
    )
    .join("\n");

  const filename = `sensor-readings-${format(new Date(), "yyyy-MM-dd")}.csv`;

  return new NextResponse(header + rows, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
