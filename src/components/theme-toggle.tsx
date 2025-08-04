"use client";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export function ThemeToggle() {
 const { setTheme, theme } = useTheme();
 const [mounted, setMounted] = useState(false);

 // Hydration hatalarını önlemek için
 useEffect(() => {
   setMounted(true);
 }, []);

 if (!mounted) {
   return (
     <Button variant="outline" size="icon">
       <Sun className="w-4 h-4" />
     </Button>
   );
 }

 return (
   <Button
     variant="outline"
     size="icon"
     onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
     aria-label="Toggle theme"
     className="cursor-pointer"
   >
     {theme === "dark" ? (
       <Sun className="w-4 h-4 transition-all" />
     ) : (
       <Moon className="w-4 h-4 transition-all" />
     )}
   </Button>
 );
}