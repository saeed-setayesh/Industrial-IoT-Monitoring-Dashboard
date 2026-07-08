import { config } from "dotenv";
config({ path: ".env.local" });
import { createServer } from "http";
import { parse } from "url";
import next from "next";
import { WebSocketServer, WebSocket } from "ws";
import { SIMULATOR_INTERVAL_MS, WS_PATH } from "./src/lib/constants";
import { generateAllReadings } from "./src/lib/simulator";
import { detectAnomaly } from "./src/lib/anomaly";
import {
  checkThresholdAlert,
  createAnomalyAlert,
  refreshThresholdCache,
} from "./src/lib/alerts";
import { db } from "./src/lib/db";
import { sensorReadings } from "./src/lib/db/schema";

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

async function start() {
  await app.prepare();

  try {
    await refreshThresholdCache();
  } catch (err) {
    console.error("Failed to connect to database:", err);
    console.error("Ensure PostgreSQL is running and DATABASE_URL is correct.");
    process.exit(1);
  }

  const server = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true);
    handle(req, res, parsedUrl);
  });

  const wss = new WebSocketServer({ noServer: true });

  server.on("upgrade", (request, socket, head) => {
    const { pathname } = parse(request.url || "");

    if (pathname === WS_PATH) {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit("connection", ws, request);
      });
    } else {
      socket.destroy();
    }
  });

  wss.on("connection", (ws) => {
    ws.send(JSON.stringify({ type: "connected", message: "Sensor stream ready" }));
  });

  function broadcast(data: unknown) {
    const message = JSON.stringify(data);
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }

  setInterval(async () => {
    const readings = generateAllReadings();

    for (const reading of readings) {
      const { isAnomaly, zScore } = detectAnomaly(reading.sensor, reading.value);

      try {
        await db.insert(sensorReadings).values({
          sensorType: reading.sensor,
          value: reading.value,
          unit: reading.unit,
          isAnomaly,
          zScore: isAnomaly ? zScore : null,
        });
      } catch (err) {
        console.error("Failed to persist reading:", err);
      }

      broadcast({
        type: "reading",
        sensor: reading.sensor,
        value: reading.value,
        unit: reading.unit,
        isAnomaly,
        zScore: isAnomaly ? zScore : null,
        timestamp: reading.timestamp,
      });

      const thresholdAlert = await checkThresholdAlert(reading.sensor, reading.value);
      if (thresholdAlert) broadcast(thresholdAlert);

      if (isAnomaly) {
        const anomalyAlert = await createAnomalyAlert(
          reading.sensor,
          reading.value,
          zScore
        );
        if (anomalyAlert) broadcast(anomalyAlert);
      }
    }
  }, SIMULATOR_INTERVAL_MS);

  server.listen(port, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
    console.log(`> WebSocket on ws://${hostname}:${port}${WS_PATH}`);
  });
}

start().catch((err) => {
  console.error("Server failed to start:", err);
  process.exit(1);
});
