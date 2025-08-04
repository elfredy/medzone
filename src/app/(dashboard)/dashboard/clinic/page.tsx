"use client";

import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";

interface Clinic {
  id: string;
  name: string;
  address: string;
  phone: string;
  city: string;
}

export default function ClinicPage() {
  const [clinic, setClinic] = useState<Clinic | null>(null);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [adminId, setAdminId] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setAdminId(user.uid);

        // Klinik bilgisini adminId'ye göre çek
        const clinicRef = doc(db, "clinics", user.uid);
        const clinicSnap = await getDoc(clinicRef);

        if (clinicSnap.exists()) {
          const clinicData = clinicSnap.data() as Omit<Clinic, "id">;
          setClinic({ id: clinicSnap.id, ...clinicData });
          setName(clinicData.name);
          setAddress(clinicData.address);
          setPhone(clinicData.phone);
          setCity(clinicData.city);
        }
      } else {
        router.push("/login");
      }
    });

    return () => unsubscribe();
  }, [router]);

  const handleSave = async () => {
    if (!adminId) return;

    if (clinic) {
      await updateDoc(doc(db, "clinics", adminId), {
        name,
        address,
        phone,
        city,
      });
      toast.success("Klinik bilgileri güncellendi");
      setClinic({ ...clinic, name, address, phone, city });
      setEditMode(false);
    } else {
      await setDoc(doc(db, "clinics", adminId), {
        name,
        address,
        phone,
        city,
        adminId,
        createdAt: serverTimestamp(),
      });
      toast.success("Klinik eklendi");
      setClinic({ id: adminId, name, address, phone, city });
    }
  };

  return (
    <div className="max-w-xl mx-auto py-10 space-y-6">
      <h1 className="text-2xl font-bold">Klinik Bilgileri</h1>

      {clinic && !editMode ? (
        <div className="border p-4 rounded-lg bg-white dark:bg-zinc-900 space-y-2">
          <p>
            <span className="font-semibold">Adı:</span> {clinic.name}
          </p>
          <p>
            <span className="font-semibold">Adres:</span> {clinic.address}
          </p>
          <p>
            <span className="font-semibold">Telefon:</span> {clinic.phone}
          </p>
          <p>
            <span className="font-semibold">Şehir:</span> {clinic.city}
          </p>
          <Button className="mt-4" onClick={() => setEditMode(true)}>
            Düzenle
          </Button>
        </div>
      ) : (
        <>
          <Input
            placeholder="Klinik Adı"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            placeholder="Adres"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
          <Input
            placeholder="Telefon"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <Input
            placeholder="Şehir"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <Button onClick={handleSave}>{clinic ? "Güncelle" : "Kaydet"}</Button>
        </>
      )}
    </div>
  );
}