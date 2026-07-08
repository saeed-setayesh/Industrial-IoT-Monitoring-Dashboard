import { pgTable, serial, text, real, boolean, timestamp, pgEnum, uniqueIndex, index } from "drizzle-orm/pg-core";

export const sensorTypeEnum = pgEnum("sensor_type", ["temperature", "pressure", "vibration"]);
export const alertTypeEnum = pgEnum("alert_type", ["threshold", "anomaly"]);

export const sensorReadings = pgTable(
  "sensor_readings",
  {
    id: serial("id").primaryKey(),
    sensorType: sensorTypeEnum("sensor_type").notNull(),
    value: real("value").notNull(),
    unit: text("unit").notNull(),
    isAnomaly: boolean("is_anomaly").notNull().default(false),
    zScore: real("z_score"),
    recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("sensor_readings_sensor_type_idx").on(table.sensorType),
    index("sensor_readings_recorded_at_idx").on(table.recordedAt),
  ]
);

export const alerts = pgTable(
  "alerts",
  {
    id: serial("id").primaryKey(),
    sensorType: sensorTypeEnum("sensor_type").notNull(),
    value: real("value").notNull(),
    thresholdMin: real("threshold_min"),
    thresholdMax: real("threshold_max"),
    alertType: alertTypeEnum("alert_type").notNull(),
    message: text("message").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("alerts_created_at_idx").on(table.createdAt),
    index("alerts_sensor_type_idx").on(table.sensorType),
  ]
);

export const thresholds = pgTable(
  "thresholds",
  {
    id: serial("id").primaryKey(),
    sensorType: sensorTypeEnum("sensor_type").notNull(),
    minValue: real("min_value").notNull(),
    maxValue: real("max_value").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("thresholds_sensor_type_unique").on(table.sensorType)]
);

export type SensorReading = typeof sensorReadings.$inferSelect;
export type Alert = typeof alerts.$inferSelect;
export type Threshold = typeof thresholds.$inferSelect;
