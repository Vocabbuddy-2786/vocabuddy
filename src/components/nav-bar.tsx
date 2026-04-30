"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, BookOpen, Trophy, User, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { icon: Home, label: "Home", href: "/dashboard" },
  { icon: Search, label: "Explore", href: "/search" },
  { icon: GraduationCap, label: "Tutor", href: "/tutor" },
  { icon: BookOpen, label: "Quiz", href: "/quiz" },
  { icon: Trophy, label: "Ranks", href: "/ranks" },
  { icon: User, label: "Profile", href: "/profile" },
];

export function NavBar() {
  const pathname = usePathname();

  return (
    <div className="fixed bottom-6 left-0 right-0 z-50 flex justify-center px-4">
      <nav className="glass-card flex items-center justify-around h-16 w-full max-w-xl rounded-full px-2 shadow-2xl border-white/20 bg-white/80">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center space-y-1 w-full h-full transition-all duration-300 rounded-full",
                isActive ? "text-primary scale-110" : "text-muted-foreground hover:text-primary"
              )}
            >
              <div className={cn(
                "p-2 rounded-full transition-colors",
                isActive && "bg-primary/10"
              )}>
                <Icon className={cn("w-5 h-5", isActive && "stroke-[2.5px]")} />
              </div>
              <span className={cn(
                "text-[9px] uppercase tracking-wider font-bold text-center",
                !isActive && "hidden"
              )}>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
