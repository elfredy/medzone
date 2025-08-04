"use client";

import { useState } from "react";
import { auth, db } from "@/lib/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, addDoc, collection, query, where, getDocs } from "firebase/firestore";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [clinicType, setClinicType] = useState("stomatoloji");
  const [role, setRole] = useState("admin");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    setLoading(true);
    try {
      const userCred = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", userCred.user.uid), {
        email,
        clinicType: role === "admin" ? clinicType : "",
        role,
        createdAt: new Date(),
      });

      // Doktor ise doctors koleksiyonuna ekle (tekrarı önlemek için kontrol ile)
      if (role === "doctor") {
        const doctorQuery = query(
          collection(db, "doctors"),
          where("doctorUserId", "==", userCred.user.uid)
        );
        const doctorSnap = await getDocs(doctorQuery);

        if (doctorSnap.empty) {
          await addDoc(collection(db, "doctors"), {
            name: email, // dilersen ayrı ad soyad inputu da ekleyebilirsin
            doctorUserId: userCred.user.uid,
            isActive: true,
            createdAt: new Date(),
          });
        }
      }

      toast.success("Kayıt başarılı!");

      // Rol bazlı yönlendirme
      if (role === "admin") {
        router.push("/dashboard/clinic");
      } else if (role === "doctor") {
        router.push("/dashboard");
      } else {
        router.push("/"); // Hasta ise anasayfa veya hasta paneli
      }
    } catch (err: unknown) {    
      if (err instanceof Error && 'code' in err && err.code === "auth/email-already-in-use") {
        toast.error("Bu e-posta zaten kayıtlı.");
      } else {
        toast.error("Kayıt sırasında bir hata oluştu.");
      }
    }
    setLoading(false);
  };

  return (
    <div className="max-w-md mx-auto py-20 space-y-4">
      <h1 className="text-2xl font-bold">Kayıt Ol</h1>
      <Input
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={loading}
      />
      <Input
        placeholder="Şifre"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        disabled={loading}
      />

      {/* Role seçimi */}
      <select
        className="border rounded p-2 w-full"
        value={role}
        onChange={(e) => setRole(e.target.value)}
        disabled={loading}
      >
        <option value="admin">Klinik (Admin)</option>
        <option value="doctor">Doktor</option>
        <option value="patient">Hasta</option>
      </select>

      {/* Klinik tipi sadece admin seçince aktif */}
      {role === "admin" && (
        <select
          className="border rounded p-2 w-full"
          value={clinicType}
          onChange={(e) => setClinicType(e.target.value)}
          disabled={loading}
        >
          <option value="stomatoloji">Stomatoloji</option>
          <option value="hastane">Hastane</option>
        </select>
      )}

      <Button
        onClick={handleRegister}
        className="w-full py-2 font-semibold rounded-xl bg-gradient-to-r from-green-400 to-blue-500 text-white shadow-lg hover:scale-105 transition-transform duration-200 cursor-pointer"
        disabled={loading || !email || !password}
      >
        {loading ? "Kayıt Olunuyor..." : "Kayıt Ol"}
      </Button>

      <div className="text-center mt-2">
        <span>Hesabınız var mı? </span>
        <button
          className="text-blue-600 underline hover:text-blue-800 cursor-pointer"
          onClick={() => router.push("/login")}
          disabled={loading}
        >
          giriş yap
        </button>
      </div>
    </div>
  );
}