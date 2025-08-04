"use client";

import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";

interface UserData {
  email: string;
  clinicType?: string;
  role: string;
  createdAt?: Date;
}

export default function DashboardPage() {
  const router = useRouter();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const docRef = doc(db, "users", user.uid);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          setUserData(snap.data() as UserData);
        } else {
          setUserData(null);
        }
      } else {
        router.push("/login");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

  if (loading) return <p className="text-center py-10">Yükleniyor...</p>;

  return (
    <div className="p-10 space-y-4">


      <h1 className="text-2xl font-bold">Hoş geldin, {userData?.email}</h1>
      <p>Klinik Tipi: {userData?.clinicType}</p>
      <p>Rol: {userData?.role}</p>
    </div>
  );
} 