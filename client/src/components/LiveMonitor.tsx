import { useEffect, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import { Activity, Heart, Thermometer, User } from "lucide-react";
import type { Patient } from "@shared/schema";

interface LiveMonitorProps {
  patient: Patient | null;
}

interface DataPoint {
  time: number;
  bpm: number;
}

export function LiveMonitor({ patient }: LiveMonitorProps) {
  const [data, setData] = useState<DataPoint[]>([]);
  const [currentBPM, setCurrentBPM] = useState(0);

  useEffect(() => {
    // Initialize empty data
    const initialData = Array.from({ length: 20 }, (_, i) => ({
      time: i,
      bpm: 75,
    }));
    setData(initialData);

    if (!patient) return;

    // Simulate real-time heartbeat
    const interval = setInterval(() => {
      setData((prevData) => {
        const lastBPM = prevData[prevData.length - 1].bpm;
        // Random fluctuation between -6 and +6
        const noise = Math.floor(Math.random() * 13) - 6; 
        let newBPM = lastBPM + noise;
        
        // Clamp between reasonable values
        newBPM = Math.max(60, Math.min(130, newBPM));
        
        // Tendency to return to 75 (baseline)
        if (newBPM > 90) newBPM -= 2;
        if (newBPM < 60) newBPM += 2;

        setCurrentBPM(newBPM);

        const newData = [...prevData.slice(1), { time: Date.now(), bpm: newBPM }];
        return newData;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [patient]);

  if (!patient) {
    return (
      <div className="glass-panel rounded-2xl h-full flex flex-col items-center justify-center p-8 text-center border-dashed border-2 border-white/10 bg-transparent">
        <div className="w-20 h-20 bg-muted/30 rounded-full flex items-center justify-center mb-6">
          <Activity className="w-10 h-10 text-muted-foreground/50" />
        </div>
        <h3 className="text-xl font-medium text-muted-foreground mb-2">Monitor Offline</h3>
        <p className="text-sm text-gray-500 max-w-xs mx-auto">
          Pilih pasien dari tabel di bawah untuk memulai pemantauan tanda vital secara real-time.
        </p>
      </div>
    );
  }

  const isCritical = currentBPM > 100 || currentBPM < 50;

  return (
    <div className="glass-panel rounded-2xl h-full flex flex-col overflow-hidden relative">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
      
      {/* Header */}
      <div className="p-6 border-b border-white/5 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center border border-primary/20">
            <User className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white leading-tight">{patient.name}</h3>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <span className="bg-white/5 px-2 py-0.5 rounded text-xs uppercase tracking-wider">ID: {patient.patientId}</span>
              <span>•</span>
              <span>Room {patient.room || "N/A"}</span>
            </div>
          </div>
        </div>
        <div className={`px-4 py-1.5 rounded-full text-sm font-semibold border flex items-center gap-2 ${
          isCritical 
            ? "bg-red-500/20 text-red-400 border-red-500/30 animate-pulse" 
            : "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
        }`}>
          <div className={`w-2 h-2 rounded-full ${isCritical ? "bg-red-500" : "bg-emerald-500"}`}></div>
          {isCritical ? "PERINGATAN" : "STABIL"}
        </div>
      </div>

      {/* Main Stats Area */}
      <div className="p-6 grid grid-cols-2 gap-6 relative z-10">
        <div className="flex flex-col">
          <div className="text-gray-400 text-sm font-medium mb-1 flex items-center gap-2">
            <Heart className="w-4 h-4 text-primary animate-heartbeat" />
            HEART RATE
          </div>
          <div className="flex items-end gap-3">
            <span className="text-6xl font-black font-display text-white tracking-tighter">
              {currentBPM}
            </span>
            <span className="text-xl text-gray-500 font-medium mb-2">bpm</span>
          </div>
        </div>
        
        <div className="flex flex-col pl-6 border-l border-white/5">
          <div className="text-gray-400 text-sm font-medium mb-1 flex items-center gap-2">
            <Thermometer className="w-4 h-4 text-sky-400" />
            TEMP (EST)
          </div>
          <div className="flex items-end gap-3">
            <span className="text-4xl font-bold font-display text-white tracking-tighter">
              36.5
            </span>
            <span className="text-lg text-gray-500 font-medium mb-1">°C</span>
          </div>
        </div>
      </div>

      {/* Graph Area */}
      <div className="flex-1 min-h-[200px] w-full bg-gradient-to-t from-primary/5 to-transparent relative z-10">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorBpm" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ff4458" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#ff4458" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e1e30', borderColor: '#333', color: '#fff' }}
              itemStyle={{ color: '#ff4458' }}
              labelStyle={{ display: 'none' }}
            />
            <XAxis dataKey="time" hide />
            <YAxis domain={[40, 140]} hide />
            <Area 
              type="monotone" 
              dataKey="bpm" 
              stroke="#ff4458" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorBpm)" 
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
