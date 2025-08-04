"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { auth, db } from "@/lib/firebase";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { ThemeToggle } from "./theme-toggle";
import { useEffect, useState } from "react";
import { getDoc, doc as firestoreDoc } from "firebase/firestore";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Kullanıcı oturumunu dinle
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setRole(null);
        setLoading(false);
        router.push("/login");
        return;
      }
      try {
        const userDoc = await getDoc(firestoreDoc(db, "users", user.uid));
        if (userDoc.exists()) {
          setRole(userDoc.data().role);
        } else {
          setRole(null);
        }
      } catch (_err: unknown) {
        setRole(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
    // eslint-disable-next-line
  }, []);

  if (loading) {
    return (
      <div className="w-64 min-h-screen flex items-center justify-center text-gray-500">
        <span className="animate-pulse">Yükleniyor...</span>
      </div>
    );
  }

  if (!role) {
    // Yüklenme bitti ama yetki alınamadıysa
    return (
      <div className="w-64 min-h-screen flex items-center justify-center text-red-500">
        Kullanıcı bulunamadı!
      </div>
    );
  }

  // Menüleri role göre filtrele
  const navItems =
    role === "admin"
      ? [
          { href: "/dashboard", label: "Ana Sayfa" },
          { href: "/dashboard/doctors", label: "Doktorlar" },
          { href: "/dashboard/appointments", label: "Randevular" },
          { href: "/dashboard/clinic", label: "Klinik" },
          { href: "/dashboard/settings", label: "Ayarlar" },
        ]
      : [
          { href: "/dashboard/appointments", label: "Randevu Ara" },
          { href: "/dashboard/my-appointments", label: "Randevularım" },
          { href: "/dashboard/settings", label: "Ayarlar" },
        ];

  return (
    <aside className="w-64 min-h-screen bg-white dark:bg-zinc-900 text-black dark:text-white border-r p-4 space-y-6">
      <h2 className="text-xl font-bold">🦷 Medzone</h2>
      <nav className="space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "block px-4 py-2 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700",
              pathname === item.href && "bg-zinc-100 dark:bg-zinc-800 font-semibold"
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <Button
        variant="destructive"
        className="w-full"
        onClick={async () => {
          await signOut(auth);
          router.push("/login");
        }}
      >
        <LogOut className="w-4 h-4 mr-2" /> Çıkış
      </Button>
      <ThemeToggle />
    </aside>
  );
}