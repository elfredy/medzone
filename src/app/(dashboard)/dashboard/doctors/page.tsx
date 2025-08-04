"use client";
import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  deleteDoc,
  updateDoc,
  doc as firestoreDoc,
  where,
  query,
  getDoc,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { getAuth } from "firebase/auth";

interface Doctor {
  id: string;
  name: string;
  phone: string;
  branch: string;
  photoUrl?: string;
  isActive: boolean;
  clinicId?: string;
  createdAt?: Timestamp;
}

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [clinicNames, setClinicNames] = useState<Record<string, string>>({});

  // Doktorları çek
  useEffect(() => {
    const fetchDoctors = async () => {
      const user = getAuth().currentUser;
      if (!user) return;

      const q = query(collection(db, "doctors"), where("clinicId", "==", user.uid));
      const snap = await getDocs(q);
      const docArr = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Doctor[];
      setDoctors(docArr);

      // Klinik adlarını canlı çek
      const clinicMap: Record<string, string> = {};
      for (const d of docArr) {
        if (d.clinicId && !clinicMap[d.clinicId]) {
          const clinicSnap = await getDoc(firestoreDoc(db, "clinics", d.clinicId));
          clinicMap[d.clinicId] = clinicSnap.exists() ? clinicSnap.data().name : "Bilinmiyor";
        }
      }
      setClinicNames(clinicMap);
    };
    fetchDoctors();
  }, []);

  const handleDelete = async (id: string) => {
    await deleteDoc(firestoreDoc(db, "doctors", id));
    toast.success("Doktor silindi");
    setDoctors(doctors.filter((d) => d.id !== id));
  };

  const toggleDoctorActive = async (id: string, currentStatus: boolean) => {
    await updateDoc(firestoreDoc(db, "doctors", id), { isActive: !currentStatus });
    setDoctors((prev) =>
      prev.map((d) => (d.id === id ? { ...d, isActive: !currentStatus } : d))
    );
    toast.success("Durum güncellendi");
  };

  return (
    <div className="p-6 space-y-4 dark:bg-zinc-900">
      <h1 className="text-2xl font-bold">Doktorlar</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {doctors.map((doc) => (
          <div
            key={doc.id}
            className={`group relative p-4 border rounded-xl shadow-md transition-transform duration-300 hover:scale-[1.02] ${
              doc.isActive
                ? "bg-gradient-to-br from-green-50 to-white dark:from-green-900 dark:to-zinc-900"
                : "bg-gray-100 dark:bg-zinc-800 opacity-70"
            } text-black dark:text-white space-y-3`}
          >
            {doc.photoUrl && (
              <img
                src={doc.photoUrl}
                alt={doc.name}
                className="w-full h-60 object-cover rounded-lg border border-zinc-200 dark:border-zinc-700"
              />
            )}
            <div className="space-y-1">
              <h2 className="text-xl font-semibold">{doc.name}</h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-300">
                {doc.branch}
              </p>
              <p className="text-sm text-zinc-600 dark:text-zinc-300">
                Klinik: {doc.clinicId ? clinicNames[doc.clinicId] : "Bağımsız Doktor"}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{doc.phone}</p>
            </div>
            <div className="flex items-center justify-between">
              <span
                className={`text-xs font-medium px-2 py-1 rounded-full ${
                  doc.isActive
                    ? "bg-green-100 text-green-700 dark:bg-green-800 dark:text-green-100"
                    : "bg-red-100 text-red-700 dark:bg-red-800 dark:text-red-100"
                }`}
              >
                {doc.isActive ? "Aktif" : "Pasif"}
              </span>
              <Switch
                checked={doc.isActive}
                onCheckedChange={() => toggleDoctorActive(doc.id, doc.isActive)}
              />
            </div>
            <Button
              variant="destructive"
              className="w-full mt-3 cursor-pointer bg-red-600 hover:bg-red-700 text-white dark:bg-red-500 dark:hover:bg-red-600"
              onClick={() => handleDelete(doc.id)}
            >
              Sil
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}