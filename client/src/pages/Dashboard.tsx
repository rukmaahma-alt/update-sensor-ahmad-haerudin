import { useState } from "react";
import { CreatePatientForm } from "@/components/CreatePatientForm";
import { LiveMonitor } from "@/components/LiveMonitor";
import { PatientsList } from "@/components/PatientsList";
import { Button } from "@/components/ui/button";
import { Activity, Monitor } from "lucide-react";
import { Link, useLocation } from "wouter";
import type { Patient } from "@shared/schema";

export default function Dashboard() {
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen pb-20">
      {/* Navbar */}
      <nav className="border-b border-white/5 bg-background/50 backdrop-blur-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-primary to-rose-600 p-2 rounded-lg shadow-lg shadow-primary/20">
              <Activity className="w-6 h-6 text-white animate-pulse" />
            </div>
            <h1 className="text-xl font-bold font-display tracking-wide text-white">
              HeartBeat<span className="text-primary">Monitor</span>
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-xs text-right hidden sm:block">
              <p className="text-gray-400">Status Sistem</p>
              <p className="text-emerald-400 font-medium flex items-center justify-end gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Online
              </p>
            </div>
            <div className="w-8 h-8 rounded-full bg-secondary border border-white/10 overflow-hidden">
              <div className="w-full h-full flex items-center justify-center text-xs font-bold text-gray-400">
                K1
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 pt-8">
        {/* Hero Section */}
        <div className="mb-10 flex justify-between items-end">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">
              Monitoring Detak Jantung Real-Time
            </h2>
            <p className="text-gray-400 max-w-2xl">
              Sistem pemantauan pasien intensif dengan visualisasi data vital secara langsung. 
              Kelola data pasien dan pantau kondisi kesehatan dengan presisi.
            </p>
          </div>

          {/* 🔥 BUKA MONITOR SESUAI PASIEN */}
          {selectedPatient ? (
            <Button
              onClick={() => navigate(`/monitor/${selectedPatient.id}`)}
              className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20"
            >
              <Monitor className="w-4 h-4 mr-2" />
              Monitor {selectedPatient.patientId}
            </Button>
          ) : (
            <Button
              disabled
              className="bg-gray-600 text-white cursor-not-allowed"
            >
              <Monitor className="w-4 h-4 mr-2" />
              Pilih Pasien
            </Button>
          )}
        </div>

        {/* Top Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
          {/* Left: Live Preview */}
          <div className="lg:col-span-8 h-[500px]">
            <LiveMonitor patient={selectedPatient} />
          </div>

          {/* Right: Create Patient */}
          <div className="lg:col-span-4 h-[500px]">
            <CreatePatientForm />
          </div>
        </div>

        {/* Patient List */}
        <div className="mt-8">
          <PatientsList
            selectedId={selectedPatient?.id || null}
            onSelect={(patient) => {
              setSelectedPatient(patient);
            }}
          />
        </div>
      </main>
    </div>
  );
}
