"use client";

import { MoonStar, SunMedium } from "lucide-react";

import { useThemeMode } from "@/components/site/theme-provider";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { mode, toggleMode } = useThemeMode();

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={toggleMode}
      aria-label="Tema değiştir"
      className="h-9 w-9 rounded-full px-0"
    >
      {mode === "light" ? (
        <>
          <MoonStar className="h-4 w-4" />
          <span className="sr-only">Koyu tema</span>
        </>
      ) : (
        <>
          <SunMedium className="h-4 w-4" />
          <span className="sr-only">Açık tema</span>
        </>
      )}
    </Button>
  );
}
