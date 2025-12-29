import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPatientSchema, type InsertPatient } from "@shared/schema";
import { useCreatePatient } from "@/hooks/use-patients";
import { useToast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { UserPlus, Loader2 } from "lucide-react";
import { z } from "zod";
import { useLocation } from "wouter";

// Enhance schema to coerce number strings
const formSchema = insertPatientSchema.extend({
  age: z.coerce.number().min(0, "Usia tidak valid"),
});

export function CreatePatientForm() {
  const { toast } = useToast();
  const createPatient = useCreatePatient();
  const [, setLocation] = useLocation();

  const form = useForm<InsertPatient>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      patientId: "",
      age: 0,
      room: "",
    },
  });

  async function onSubmit(data: InsertPatient) {
    try {
      const patient = await createPatient.mutateAsync(data);
      toast({
        title: "Pasien Ditambahkan",
        description: `Berhasil mendaftarkan ${data.name}. Mengalihkan ke monitor...`,
        className: "bg-green-500 text-white border-none",
      });
      form.reset({
        name: "",
        patientId: "",
        age: 0,
        room: "",
      });
      // Redirect directly to the monitor page for the new patient
      setLocation(`/monitor?id=${patient.id}&name=${encodeURIComponent(patient.name)}`);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Gagal Menambahkan",
        description: error instanceof Error ? error.message : "Terjadi kesalahan sistem",
      });
    }
  }

  return (
    <div className="glass-panel rounded-2xl p-6 h-full flex flex-col">
      <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
        <div className="p-2 bg-primary/20 rounded-lg">
          <UserPlus className="w-5 h-5 text-primary" />
        </div>
        <h3 className="text-xl font-bold font-display text-white">Registrasi Pasien</h3>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 flex-1">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-gray-400">Nama Lengkap</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Masukkan nama pasien" 
                    {...field} 
                    className="bg-background/50 border-white/10 focus:border-primary/50 focus:ring-primary/20"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="patientId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-gray-400">ID Pasien</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g. PAS001" 
                      {...field} 
                      className="bg-background/50 border-white/10 focus:border-primary/50 focus:ring-primary/20"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="age"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-gray-400">Usia (Tahun)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder="0" 
                      {...field} 
                      className="bg-background/50 border-white/10 focus:border-primary/50 focus:ring-primary/20"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="room"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-gray-400">Nomor Ruangan</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="e.g. ICU-01" 
                    value={field.value || ""} 
                    onChange={field.onChange}
                    className="bg-background/50 border-white/10 focus:border-primary/50 focus:ring-primary/20"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="pt-4 mt-auto">
            <Button 
              type="submit" 
              disabled={createPatient.isPending}
              className="w-full h-12 text-base font-medium bg-gradient-to-r from-primary to-rose-600 hover:from-primary/90 hover:to-rose-600/90 shadow-lg shadow-primary/25 transition-all duration-300 hover:scale-[1.02]"
            >
              {createPatient.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                "Tambah Pasien"
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
