import express from "express";
import cors from "cors";
import { createServer } from "http";
import { registerRoutes } from "./routes";
import { setupVite } from "./vite";

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

(async () => {
  const httpServer = createServer(app);

  httpServer.keepAliveTimeout = 60000;
  httpServer.headersTimeout = 65000;

  await registerRoutes(httpServer, app);

  if (app.get("env") === "development") {
    await setupVite(httpServer, app);
  }

  const PORT = 5000;
  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`serving on port ${PORT}`);
  });
})();
