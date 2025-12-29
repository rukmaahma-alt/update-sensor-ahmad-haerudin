import { usePatients, useDeletePatient } from "@/hooks/use-patients";
import type { Patient } from "@shared/schema";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Eye, Trash2, Users, AlertCircle, Monitor } from "lucide-react";
import { Link } from "wouter";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

interface PatientsListProps {
  selectedId: number | null;
  onSelect: (patient: Patient) => void;
}

export function PatientsList({ selectedId, onSelect }: PatientsListProps) {
  const { data: patients, isLoading, isError } = usePatients();
  const deletePatient = useDeletePatient();
  const { toast } = useToast();

  const handleDelete = async (id: number) => {
    try {
      await deletePatient.mutateAsync(id);
      toast({ title: "Pasien Dihapus", description: "Data pasien berhasil dihapus." });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Gagal Menghapus",
        description: "Tidak dapat menghapus data pasien.",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="glass-panel rounded-2xl p-12 text-center mt-6">
        <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-400">Memuat data pasien...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-center mt-6 border-red-500/20 bg-red-500/5">
        <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-red-400">Gagal Memuat Data</h3>
        <p className="text-gray-400">Terjadi kesalahan saat mengambil data pasien. Silakan coba lagi nanti.</p>
      </div>
    );
  }

  if (!patients || patients.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-12 text-center mt-6">
        <Users className="w-12 h-12 text-gray-600 mx-auto mb-4" />
        <h3 className="text-xl font-medium text-white mb-2">Belum Ada Pasien</h3>
        <p className="text-gray-400">Gunakan formulir di atas untuk mendaftarkan pasien baru.</p>
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-2xl overflow-hidden mt-6">
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <h3 className="text-xl font-bold font-display text-white flex items-center gap-3">
          <Users className="w-5 h-5 text-primary" />
          Daftar Pasien
        </h3>
        <span className="text-sm text-gray-400 bg-white/5 px-3 py-1 rounded-full">
          Total: {patients.length} Pasien
        </span>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-white/5">
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="text-gray-400 font-medium">Nama Lengkap</TableHead>
              <TableHead className="text-gray-400 font-medium">ID Pasien</TableHead>
              <TableHead className="text-gray-400 font-medium">Usia</TableHead>
              <TableHead className="text-gray-400 font-medium">Ruangan</TableHead>
              <TableHead className="text-right text-gray-400 font-medium">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {patients.map((patient) => (
              <TableRow 
                key={patient.id} 
                className={`border-white/5 transition-colors ${selectedId === patient.id ? "bg-primary/10 hover:bg-primary/15" : "hover:bg-white/5"}`}
              >
                <TableCell className="font-medium text-white">{patient.name}</TableCell>
                <TableCell className="text-gray-300 font-mono text-xs">{patient.patientId}</TableCell>
                <TableCell className="text-gray-300">{patient.age} Th</TableCell>
                <TableCell className="text-gray-300">{patient.room || "-"}</TableCell>
                <TableCell className="text-right space-x-2">
                  <Button
                    size="sm"
                    variant={selectedId === patient.id ? "secondary" : "ghost"}
                    onClick={() => onSelect(patient)}
                    className={`h-8 px-3 ${selectedId === patient.id ? "bg-primary text-white hover:bg-primary/90" : "text-primary hover:text-primary hover:bg-primary/10"}`}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    {selectedId === patient.id ? "Sedang Dipantau" : "Pantau"}
                  </Button>

                  <Link href={`/monitor?id=${patient.id}&name=${encodeURIComponent(patient.name)}`}>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 px-3 border-primary/20 text-primary hover:bg-primary/10"
                      data-testid={`link-patient-monitor-${patient.id}`}
                    >
                      <Monitor className="w-4 h-4 mr-2" />
                      Mode Pasien
                    </Button>
                  </Link>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-gray-500 hover:text-red-400 hover:bg-red-400/10">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="bg-card border-white/10 text-white">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Pasien?</AlertDialogTitle>
                        <AlertDialogDescription className="text-gray-400">
                          Tindakan ini tidak dapat dibatalkan. Data pasien {patient.name} akan dihapus permanen.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="bg-transparent border-white/10 text-white hover:bg-white/5">Batal</AlertDialogCancel>
                        <AlertDialogAction 
                          onClick={() => handleDelete(patient.id)}
                          className="bg-red-600 text-white hover:bg-red-700 border-none"
                        >
                          Hapus
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
