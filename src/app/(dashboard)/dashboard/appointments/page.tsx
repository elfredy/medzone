"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  serverTimestamp,
  query,
  where,
  doc as firestoreDoc,
  getDoc,
  Timestamp,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface Doctor {
  id: string;
  name: string;
  branch: string;
  phone: string;
  photoUrl?: string;
  isActive: boolean;
  clinicId?: string;
  clinicName?: string;
  createdAt?: Timestamp;
  doctorUserId?: string; // Bağımsız doktor için
}

interface AppointmentSlot {
  id: string;
  doctorId: string;
  doctorName: string;
  clinicId?: string | null;
  clinicName?: string;
  date: string;
  time: string;
  status: "available" | "reserved";
  createdAt?: Timestamp;  
  patientId?: string;
  patientName?: string;
}

export default function AppointmentsPage() {
  const [role, setRole] = useState<string | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<string>("");
  const [date, setDate] = useState<string>("");
  const [time, setTime] = useState<string>("");
  const [slots, setSlots] = useState<AppointmentSlot[]>([]);
  const [userDoctor, setUserDoctor] = useState<Doctor | null>(null);
  const [myReserved, setMyReserved] = useState<AppointmentSlot[]>([]);

  // Rol, doktorlar ve alınan randevular
  useEffect(() => {
    const fetchData = async () => {
      const user = getAuth().currentUser;
      if (!user) return;
      const userDocRef = firestoreDoc(db, "users", user.uid);
      const userSnap = await getDoc(userDocRef);
      if (userSnap.exists()) setRole(userSnap.data().role);

      if (userSnap.exists() && userSnap.data().role === "admin") {
        const q = query(collection(db, "doctors"), where("clinicId", "==", user.uid));
        const snapshot = await getDocs(q);
        setDoctors(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as Doctor[]);

        // Alınan randevular (status reserved)
        const reservedQ = query(
          collection(db, "appointments"),
          where("clinicId", "==", user.uid),
          where("status", "==", "reserved")
        );
        const reservedSnap = await getDocs(reservedQ);
        setMyReserved(reservedSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as AppointmentSlot[]);
      }
      if (userSnap.exists() && userSnap.data().role === "doctor") {
        const q = query(
          collection(db, "doctors"),
          where("doctorUserId", "==", user.uid)
        );
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          setUserDoctor({
            id: snapshot.docs[0].id,
            ...snapshot.docs[0].data(),
          } as Doctor);
        }
      }
    };
    fetchData();
  }, []);

  // Slotları çek (her role)
  useEffect(() => {
    const fetchSlots = async () => {
      const q = query(
        collection(db, "appointments"),
        where("status", "==", "available")
      );
      const snapshot = await getDocs(q);
      setSlots(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as AppointmentSlot[]);
    };
    fetchSlots();
  }, []);

  // Slot ekleme
  const handleAddSlot = async () => {
    const user = getAuth().currentUser;
    if (!user) return;

    if (role === "admin") {
      if (!selectedDoctor || !date || !time) {
        toast.error("Lütfen tüm alanları doldurun!");
        return;
      }
          const doctor = doctors.find((d) => d.id === selectedDoctor);
      if (!doctor) {
        toast.error("Doktor bulunamadı!");
        return;
      }

      // Klinik adı canlı çek
      const clinicDocRef = firestoreDoc(db, "clinics", user.uid);
      const clinicDoc = await getDoc(clinicDocRef);
      const clinicName = clinicDoc.exists() ? clinicDoc.data().name : "Bilinmiyor";

      await addDoc(collection(db, "appointments"), {
        doctorId: doctor.id,
        doctorName: doctor.name,
        clinicId: user.uid,
        clinicName,
        date,
        time,
        status: "available",
        createdAt: serverTimestamp(),
      });
    } else if (role === "doctor") {
      if (!userDoctor || !date || !time) {
        toast.error("Tüm alanları doldurun!");
        return;
      }
      await addDoc(collection(db, "appointments"), {
        doctorId: userDoctor.id,
        doctorName: userDoctor.name,
        clinicId: null,
        clinicName: "Bağımsız Doktor",
        date,
        time,
        status: "available",
        createdAt: serverTimestamp(),
      });
    }
    toast.success("Randevu slotu eklendi!");
    setSelectedDoctor("");
    setDate("");
    setTime("");
  };

  // Randevu alma
  const handleBook = async (slotId: string) => {
    const user = getAuth().currentUser;
    if (!user) {
      toast.error("Lütfen giriş yapın!");
      return;
    }
    await updateDoc(firestoreDoc(db, "appointments", slotId), {
      status: "reserved",
      patientId: user.uid,
      patientName: user.email,
    });
    toast.success("Randevu alındı!");
    setSlots((prev) => prev.filter((slot) => slot.id !== slotId));
  };

  return (
    <div className="max-w-2xl mx-auto py-10 space-y-6">
      {role === "admin" && (
        <>
          <h1 className="text-2xl font-bold">Randevu Slotu Ekle</h1>
          <select
            className="w-full p-2 rounded border"
            value={selectedDoctor}
            onChange={(e) => setSelectedDoctor(e.target.value)}
          >
            <option value="">Doktor seç</option>
            {doctors.map((doc) => (
              <option key={doc.id} value={doc.id}>
                {doc.name}
              </option>
            ))}
          </select>
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <Input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
          <Button
            className="w-full cursor-pointer py-2 font-semibold rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 text-white shadow-lg hover:scale-105 hover:shadow-xl transition-all duration-200"
            onClick={handleAddSlot}
          >
            Randevu Slotu Ekle
          </Button>

          {/* Alınan randevular */}
          {myReserved.length > 0 && (
            <div className="mt-8">
              <h2 className="text-lg font-bold mb-2">Alınan Randevular</h2>
              {myReserved.map((r) => (
                <div key={r.id} className="p-3 border rounded mb-2 bg-white dark:bg-zinc-800">
                  <div><b>Doktor:</b> {r.doctorName}</div>
                  <div><b>Hasta:</b> {r.patientName || "Bilinmiyor"}</div>
                  <div><b>Tarih/Saat:</b> {r.date} {r.time}</div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {role === "doctor" && userDoctor && (
        <div>
          <h1 className="text-2xl font-bold">Randevu Slotu Ekle</h1>
          <div className="p-2 mb-2 rounded bg-blue-50 dark:bg-zinc-800 text-blue-800 dark:text-blue-200">
            <b>Doktor:</b> {userDoctor.name}
          </div>
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <Input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
          <Button
            className="w-full cursor-pointer py-2 font-semibold rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 text-white shadow-lg hover:scale-105 hover:shadow-xl transition-all duration-200"
            onClick={handleAddSlot}
          >
            Randevu Slotu Ekle
          </Button>
        </div>
      )}

      {(role === "patient" || role === null) && (
        <>
          <h1 className="text-2xl font-bold">Mevcut Randevu Slotları</h1>
          {slots.length === 0 && (
            <div className="text-gray-500">Müsait randevu slotu yok.</div>
          )}
          {slots.map((slot) => (
            <div
              key={slot.id}
              className="p-4 mb-3 rounded-lg bg-white dark:bg-zinc-900 shadow border flex flex-col md:flex-row md:items-center md:justify-between"
            >
              <div>
                <div className="font-semibold">{slot.doctorName}</div>
                <div className="text-sm text-gray-500">
                  Tarih: {slot.date} Saat: {slot.time}
                </div>
                <div className="text-xs text-zinc-500">
                  Klinik: {slot.clinicName || (slot.clinicId ? slot.clinicId : "Bağımsız Doktor")}
                </div>
              </div>
              <Button
                className="mt-3 md:mt-0 bg-green-500 hover:bg-green-600 text-white rounded px-4 py-2 font-semibold transition"
                onClick={() => handleBook(slot.id)}
              >
                Randevu Al
              </Button>
            </div>
          ))}
        </>
      )}
    </div>
  );
} 