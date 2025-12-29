import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { insertPatientSchema } from "@shared/schema";

/* =====================
   SSE CLIENT PER PASIEN
   ===================== */
const monitorClients = new Map<number, Set<any>>();

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {

  /* =====================
     PATIENT CRUD
     ===================== */
  app.get(api.patients.list.path, async (_req, res) => {
    res.json(await storage.getPatients());
  });

  app.post(api.patients.create.path, async (req, res) => {
    try {
      const input = insertPatientSchema.parse(req.body);
      const existing = await storage.getPatientByPatientId(input.patientId);
      if (existing) return res.status(409).json({ message: "Patient ID exists" });

      res.status(201).json(await storage.createPatient(input));
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  /* =====================
     SSE STREAM (PER PASIEN)
     ===================== */
  app.get("/api/monitor/stream/:patientId", (req, res) => {
    const patientId = Number(req.params.patientId);

    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    });
    res.write("\n"); // Send initial heartbeat

    if (!monitorClients.has(patientId)) {
      monitorClients.set(patientId, new Set());
    }

    const clients = monitorClients.get(patientId)!;
    clients.add(res);

    // Keep connection alive with heartbeat every 15s
    const heartbeat = setInterval(() => {
      res.write(":\n\n");
    }, 15000);

    req.on("close", () => {
      clearInterval(heartbeat);
      clients.delete(res);
      if (clients.size === 0) {
        monitorClients.delete(patientId);
      }
    });
  });

  /* =====================
     UPDATE BPM (ESP / URL)
     ===================== */
  app.post("/api/patients/:id/bpm", async (req, res) => {
    const id = Number(req.params.id);
    console.log(`[DEBUG] Incoming request for patient ${id}. Body:`, JSON.stringify(req.body));
    let { bpm, ir, detak } = req.body;

    // Jika ESP32 mengirim data sebagai string, coba parsing ke angka
    const finalBpm = typeof bpm === "number" ? bpm : (typeof detak === "number" ? detak : Number(bpm || detak || 0));

    if (isNaN(finalBpm)) {
      return res.status(400).json({ message: "Invalid BPM/Detak value" });
    }

    const patient = await storage.updatePatientBpm(id, finalBpm);
    if (!patient) return res.status(404).json({ message: "Patient not found" });

    const payload = {
      patientId: id,
      bpm: finalBpm,
      ir: ir,
      time: Date.now(),
    };

    // 🔥 KIRIM KE FRONTEND SESUAI PASIEN
    const sseData = `data: ${JSON.stringify(payload)}\n\n`;
    const clients = monitorClients.get(id);
    if (clients) {
      console.log(`[SSE] Sending to ${clients.size} clients for patient ${id}:`, payload);
      clients.forEach(client => {
        client.write(sseData);
      });
    } else {
      console.log(`[SSE] No clients connected for patient ${id}`);
    }

    res.json(payload);
  });

  return httpServer;
}
