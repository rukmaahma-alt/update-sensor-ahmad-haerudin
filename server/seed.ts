import { storage } from "./storage";
import { db } from "./db";

async function seed() {
  try {
    const existing = await storage.getPatients();
    if (existing.length === 0) {
      console.log("Seeding patients...");
      await storage.createPatient({
        patientId: "PAS001",
        name: "Budi Santoso",
        age: 45,
        room: "Melati 101"
      });
      await storage.createPatient({
        patientId: "PAS002",
        name: "Siti Aminah",
        age: 32,
        room: "Mawar 202"
      });
      await storage.createPatient({
        patientId: "PAS003",
        name: "Joko Widodo",
        age: 58,
        room: "Anggrek 305"
      });
      console.log("Seeding complete!");
    } else {
      console.log("Database already seeded.");
    }
  } catch (error) {
    console.error("Error seeding database:", error);
  } finally {
    process.exit(0);
  }
}

seed();
