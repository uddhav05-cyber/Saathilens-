import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import express from "express";
import { WebSocketServer } from "ws";
import {
  DIST_DIR,
  GEMINI_API_KEY,
  GEMINI_EMBED_MODEL,
  GEMINI_FAST_MODEL,
  GEMINI_LIVE_MODEL,
  PORT,
  PUBLIC_DIR,
} from "./src/server/config.ts";
import { createApiRouter } from "./src/server/geminiRoutes.ts";
import { runLiveBridge } from "./src/server/liveSession.ts";
import { getIndex } from "./src/server/rag.ts";

async function startServer(): Promise<void> {
  const app = express();
  app.set("trust proxy", 1);

  const index = getIndex();
  console.log(`SaathiLens startup complete. Indexed PDF chunks: ${index.chunks.length}`);

  app.use(express.json({ limit: "16mb" }));

  app.get("/health", (_req, res) => {
    const idx = getIndex();
    const looksLikeValidModelName = (val: string) => /^gemini-[a-z0-9.-]{1,48}$/i.test(val);
    res.status(200).json({
      status: "ok",
      live_model: looksLikeValidModelName(GEMINI_LIVE_MODEL) ? GEMINI_LIVE_MODEL : "invalid_model_config",
      fast_model: looksLikeValidModelName(GEMINI_FAST_MODEL) ? GEMINI_FAST_MODEL : "invalid_model_config",
      embed_model: looksLikeValidModelName(GEMINI_EMBED_MODEL) ? GEMINI_EMBED_MODEL : "invalid_model_config",
      api_key_configured: Boolean(GEMINI_API_KEY),
      indexed_chunks: idx.chunks.length,
    });
  });

  app.use("/api", createApiRouter());

  if (fs.existsSync(PUBLIC_DIR)) {
    app.use(express.static(PUBLIC_DIR));
  }

  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(DIST_DIR)) {
    app.use(express.static(DIST_DIR));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(DIST_DIR, "index.html"));
    });
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: "/live" });

  wss.on("connection", (ws, req) => {
    const url = new URL(req.url ?? "/live", `http://${req.headers.host ?? "localhost"}`);
    const lang = url.searchParams.get("lang") || "hi";
    void runLiveBridge(ws, lang);
  });

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`SaathiLens server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
