"use client";

import { useEffect, useState } from "react";
import { getAuth } from "firebase/auth";
import {
  collection,
  query,
  where,
  getDocs,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

interface AppointmentSlot {
  id: string;
  doctorId: string;
  doctorName: string;
  clinicId?: string | null;
  clinicName?: string;
  date: string;
  time: string;
  status: "reserved" | "available";
  createdAt?: Timestamp;
  patientId?: string;
  patientName?: string;
}

export default function MyAppointments() {
  const [appointments, setAppointments] = useState<AppointmentSlot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointments = async () => {
      const user = getAuth().currentUser;
      if (!user) return;
      const q = query(
        collection(db, "appointments"),
        where("patientId", "==", user.uid)
      );
      const snapshot = await getDocs(q);
      setAppointments(
        snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as AppointmentSlot[]
      );
      setLoading(false);
    };
    fetchAppointments();
  }, []);

  if (loading) return <div className="p-6">Yükleniyor...</div>;

  return (
    <div className="max-w-2xl mx-auto py-10">
      <h2 className="text-2xl font-bold mb-6">Benim Randevularım</h2>
      {appointments.length === 0 ? (
        <div className="text-gray-500">Hiç randevun yok.</div>
      ) : (
        <div className="space-y-4">
          {appointments.map((apt) => (
            <div
              key={apt.id}
              className="p-4 rounded bg-white dark:bg-zinc-900 border shadow flex flex-col md:flex-row md:items-center md:justify-between"
            >
              <div>
                <div className="font-semibold">{apt.doctorName}</div>
                <div className="text-sm text-gray-500">
                  Tarih: {apt.date} Saat: {apt.time}
                </div>
              </div>
              <div
                className={`text-xs font-semibold mt-2 md:mt-0 ${
                  apt.status === "reserved"
                    ? "text-green-600"
                    : "text-yellow-600"
                }`}
              >
                {apt.status === "reserved" ? "Randevu Alındı" : "Beklemede"}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
