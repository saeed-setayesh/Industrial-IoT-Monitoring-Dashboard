import { config } from "dotenv";
config({ path: ".env.local" });
import { db } from "./index";
import { thresholds } from "./schema";
import { DEFAULT_THRESHOLDS, SENSOR_TYPES } from "../constants";

async function seed() {
  console.log("Seeding default thresholds...");

  for (const sensorType of SENSOR_TYPES) {
    const { min, max } = DEFAULT_THRESHOLDS[sensorType];
    await db
      .insert(thresholds)
      .values({ sensorType, minValue: min, maxValue: max })
      .onConflictDoUpdate({
        target: thresholds.sensorType,
        set: { minValue: min, maxValue: max, updatedAt: new Date() },
      });
  }

  console.log("Seed complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
