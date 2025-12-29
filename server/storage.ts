import { patients, type Patient, type InsertPatient } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getPatients(): Promise<Patient[]>;
  createPatient(patient: InsertPatient): Promise<Patient>;
  deletePatient(id: number): Promise<void>;
  getPatientByPatientId(patientId: string): Promise<Patient | undefined>;
  updatePatientBpm(id: number, bpm: number): Promise<Patient | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getPatients(): Promise<Patient[]> {
    return await db.select().from(patients);
  }

  async createPatient(insertPatient: InsertPatient): Promise<Patient> {
    const [patient] = await db
      .insert(patients)
      .values(insertPatient)
      .returning();
    return patient;
  }

  async deletePatient(id: number): Promise<void> {
    await db.delete(patients).where(eq(patients.id, id));
  }

  async getPatientByPatientId(patientId: string): Promise<Patient | undefined> {
    const [patient] = await db
      .select()
      .from(patients)
      .where(eq(patients.patientId, patientId));
    return patient;
  }

  async updatePatientBpm(id: number, bpm: number): Promise<Patient | undefined> {
    const [patient] = await db
      .update(patients)
      .set({ currentBpm: bpm })
      .where(eq(patients.id, id))
      .returning();
    return patient;
  }
}

export const storage = new DatabaseStorage();
