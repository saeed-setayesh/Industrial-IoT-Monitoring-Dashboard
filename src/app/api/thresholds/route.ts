import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { thresholds } from "@/lib/db/schema";
import { z } from "zod";
import { refreshThresholdCache } from "@/lib/alerts";
import { SENSOR_TYPES } from "@/lib/constants";

export async function GET() {
  const rows = await db.select().from(thresholds);
  return NextResponse.json({ thresholds: rows });
}

const updateSchema = z.object({
  sensorType: z.enum(["temperature", "pressure", "vibration"]),
  minValue: z.number(),
  maxValue: z.number(),
});

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const parsed = updateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { sensorType, minValue, maxValue } = parsed.data;

  if (minValue >= maxValue) {
    return NextResponse.json(
      { error: "minValue must be less than maxValue" },
      { status: 400 }
    );
  }

  if (!SENSOR_TYPES.includes(sensorType)) {
    return NextResponse.json({ error: "Invalid sensor type" }, { status: 400 });
  }

  const [updated] = await db
    .insert(thresholds)
    .values({ sensorType, minValue, maxValue })
    .onConflictDoUpdate({
      target: thresholds.sensorType,
      set: { minValue, maxValue, updatedAt: new Date() },
    })
    .returning();

  await refreshThresholdCache();

  return NextResponse.json({ threshold: updated });
}
