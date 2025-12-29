import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Heart, Activity, ArrowLeft } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import type { Patient } from "@shared/schema";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function PatientMonitor() {
  const [, setLocation] = useLocation();
  const urlParams = new URLSearchParams(window.location.search);
  const patientIdFromUrl = urlParams.get("id");
  const nameFromUrl = urlParams.get("name") || "Pasien";
  
  const { data: patients } = useQuery<Patient[]>({
    queryKey: ["/api/patients"],
    refetchInterval: 2000, // Sync with ESP32 interval
  });

  // Find patient by ID or Name
  const patient = patients?.find(p => 
    patientIdFromUrl ? p.id === Number(patientIdFromUrl) : p.name === nameFromUrl
  );

  const [history, setHistory] = useState<number[]>(Array(20).fill(0));
  const [labels, setLabels] = useState<string[]>(Array(20).fill(""));

  const currentBpm = patient?.currentBpm || 0;

  useEffect(() => {
    if (patientIdFromUrl) {
      console.log(`[Monitor] Patient ID from URL: ${patientIdFromUrl}`);
    }
  }, [patientIdFromUrl]);

  useEffect(() => {
    const patientId = Number(patientIdFromUrl);
    if (isNaN(patientId)) return;

    console.log(`[Monitor] Starting SSE for patient ${patientId}`);
    const protocol = window.location.protocol === "https:" ? "https:" : "http:";
    const host = window.location.host;
    const eventSource = new EventSource(`${protocol}//${host}/api/monitor/stream/${patientId}`);

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log("[Monitor] SSE Update received:", data);
        if (data.bpm !== undefined) {
          const bpmValue = Number(data.bpm);
          setHistory((prev) => {
            const next = [...prev, bpmValue];
            return next.length > 20 ? next.slice(-20) : next;
          });
          setLabels((prev) => {
            const next = [...prev, new Date().toLocaleTimeString()];
            return next.length > 20 ? next.slice(-20) : next;
          });
        }
      } catch (err) {
        console.error("SSE Parse Error:", err);
      }
    };

    eventSource.onerror = (err) => {
      console.error("EventSource failed, attempting to reconnect...", err);
      // EventSource automatically handles reconnection for most browsers
    };

    return () => {
      console.log(`[Monitor] Closing SSE for patient ${patientId}`);
      eventSource.close();
    };
  }, [patientIdFromUrl]);

  // Initial load from query data if SSE hasn't arrived yet
  useEffect(() => {
    if (currentBpm > 0 && history.every(v => v === 0)) {
      setHistory(Array(20).fill(currentBpm));
    }
  }, [currentBpm]);

  const chartData = {
    labels,
    datasets: [
      {
        label: "BPM",
        data: history,
        borderColor: "#ff4458",
        backgroundColor: "rgba(255, 68, 88, 0.1)",
        tension: 0.4,
        fill: true,
        pointRadius: 0,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        min: 50,
        max: 120,
        grid: {
          color: "rgba(255, 255, 255, 0.1)",
        },
        ticks: {
          color: "rgba(255, 255, 255, 0.5)",
        },
      },
      x: {
        display: false,
      },
    },
    plugins: {
      legend: {
        display: false,
      },
    },
    animation: {
      duration: 0,
    },
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white p-4 md:p-8 flex flex-col items-center">
      <div className="w-full max-w-4xl flex justify-between items-center mb-8">
        <Button 
          variant="ghost" 
          onClick={() => setLocation("/")}
          className="text-gray-400 hover:text-white hover:bg-white/5"
          data-testid="button-back-dashboard"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Dashboard
        </Button>
        <div className="flex items-center gap-2">
          <Activity className="w-6 h-6 text-primary animate-pulse" />
          <span className="font-bold tracking-tight">HEARTBEAT MONITOR</span>
        </div>
      </div>

      <div className="w-full max-w-md text-center space-y-6">
        <header className="space-y-2">
          <h2 className="text-2xl font-bold flex items-center justify-center gap-2">
            <Heart className="w-6 h-6 text-[#ff4458] animate-pulse fill-[#ff4458]" />
            Monitoring Detak Jantung
          </h2>
          <p className="text-gray-400">
            Selamat datang, <strong className="text-white">{patient?.name || nameFromUrl}</strong>!
          </p>
        </header>

        <Card className="bg-white/5 border-white/10 backdrop-blur-xl overflow-hidden">
          <CardContent className="pt-8 pb-12">
            <div className="text-7xl font-bold text-[#ff4458] mb-2 tabular-nums" data-testid="text-bpm">
              {currentBpm}
            </div>
            <div className="text-sm uppercase tracking-widest text-gray-500 font-medium">
              Beats Per Minute
            </div>
            
            <div className="mt-6 flex flex-col items-center gap-2">
              <div className="flex items-center gap-2 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-sm font-medium">Status: {currentBpm > 0 || history.some(v => v > 0) ? "Terhubung" : "Menunggu Data..."}</span>
              </div>
              <div className="text-[10px] text-gray-600 font-mono">
                ID Pasien di URL: {patientIdFromUrl}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="h-48 w-full bg-white/5 rounded-xl border border-white/10 p-4">
          <Line data={chartData} options={chartOptions} />
        </div>

        <p className="text-xs text-gray-500 px-8 leading-relaxed">
          Data ditampilkan secara real-time dari sensor monitor jantung Anda. 
          Tetap tenang dan bernapas secara teratur.
        </p>
      </div>
    </div>
  );
}
