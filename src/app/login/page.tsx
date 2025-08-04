"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { getDoc, doc as firestoreDoc } from "firebase/firestore";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const userCred = await signInWithEmailAndPassword(auth, email, password);
      const userId = userCred.user.uid;
  
      // Firestore'da user profili var mı kontrol et
      const userDocRef = firestoreDoc(db, "users", userId);
      const userDocSnap = await getDoc(userDocRef);
  
      if (!userDocSnap.exists()) {
        toast.error(
          "Profiliniz eksik. Kayıt sayfasına yönlendiriliyorsunuz..."
        );
        setTimeout(() => {
          router.push("/register");
        }, 2000);
        setLoading(false);
        return;
      }
  
      const userRole = userDocSnap.data().role;
  
      if (userRole === "admin") {
        router.push("/dashboard/clinic");
      } else if (userRole === "doctor") {
        router.push("/dashboard");
      } else {
        router.push("/"); // Hasta için anasayfa, veya /dashboard/my-appointments
      }
  
      toast.success("Giriş başarılı!");
    } catch (err: unknown) {
      if (err instanceof Error && 'code' in err && err.code === "auth/user-not-found") {
        toast.error("Kullanıcı bulunamadı, lütfen kayıt olun!");
      } else {
        toast.error("Email veya şifre hatalı!");
      }
    }
    setLoading(false);
  };

  return (
    <div className="max-w-md mx-auto py-20 space-y-4">
      <h1 className="text-2xl font-bold text-center">Giriş Yap</h1>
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
      <Button
        onClick={handleLogin}
        className="w-full py-2 font-semibold rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white shadow-lg hover:scale-105 transition-transform duration-200"
        disabled={loading || !email || !password}
      >
        {loading ? "Giriş Yapılıyor..." : "Giriş Yap"}
      </Button>

      {/* Kayıt ol yönlendirmesi */}
      <div className="text-center mt-2">
        <span>Hesabınız yok mu? </span>
        <button
          className="text-blue-600 underline hover:text-blue-800 cursor-pointer"
          onClick={() => router.push("/register")}
          disabled={loading}
        >
          Kayıt Ol
        </button>
      </div>
    </div>
  );
}