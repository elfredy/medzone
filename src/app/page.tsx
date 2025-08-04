import Image from "next/image";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-4xl font-bold text-cyan-600">
        MedZone Lite Başladı!
      </h1>
      <Button>ShadCN Butonu</Button>
    </main>
  );
}
