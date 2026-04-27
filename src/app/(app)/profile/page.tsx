import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Flame, Star, Target, BookOpen, Award, Settings, LogOut, ShieldCheck } from "lucide-react";

const badges = [
  { name: "First Steps", icon: "🌱", description: "Learned your first word.", earned: true },
  { name: "3-Day Streak", icon: "🔥", description: "Learned for 3 days in a row.", earned: true },
  { name: "Week Warrior", icon: "⚔️", description: "Maintained a 7-day streak.", earned: false },
  { name: "Month Master", icon: "👑", description: "Learned every day for a month.", earned: false },
  { name: "Perfect Quiz", icon: "🎯", description: "Got 100% on an adaptive quiz.", earned: true },
];

export default function ProfilePage() {
  return (
    <div className="space-y-8 pb-20">
      <header className="flex flex-col items-center space-y-4 py-6">
        <div className="relative">
          <Avatar className="w-32 h-32 border-4 border-white shadow-2xl">
            <AvatarImage src="https://picsum.photos/seed/user123/200/200" />
            <AvatarFallback>JD</AvatarFallback>
          </Avatar>
          <div className="absolute bottom-1 right-1 bg-green-500 h-6 w-6 rounded-full border-4 border-white shadow-sm" />
        </div>
        <div className="text-center space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">John Learner</h1>
          <p className="text-muted-foreground font-medium">Beginner • Joined Jan 2024</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" size="sm" className="rounded-full px-6">
            <Settings className="w-4 h-4 mr-2" /> Edit Profile
          </Button>
          <Button variant="outline" size="sm" className="rounded-full px-6 text-destructive hover:bg-destructive/10">
            <LogOut className="w-4 h-4 mr-2" /> Logout
          </Button>
        </div>
      </header>

      {/* Stats Grid */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Streak", value: "3 Days", icon: Flame, color: "text-orange-500", bg: "bg-orange-500/10" },
          { label: "Points", value: "450", icon: Star, color: "text-yellow-600", bg: "bg-yellow-500/10" },
          { label: "Words", value: "42", icon: BookOpen, color: "text-primary", bg: "bg-primary/10" },
          { label: "Accuracy", value: "88%", icon: Target, color: "text-green-600", bg: "bg-green-500/10" },
        ].map((stat, i) => (
          <Card key={i} className="border-none shadow-sm overflow-hidden rounded-3xl">
            <CardContent className="p-6 text-center space-y-2">
              <div className={`mx-auto w-12 h-12 rounded-full ${stat.bg} ${stat.color} flex items-center justify-center`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl font-black leading-none">{stat.value}</p>
                <p className="text-xs uppercase font-bold text-muted-foreground tracking-widest mt-1">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Badges Section */}
      <section className="space-y-4">
        <div className="flex items-center space-x-2 px-1">
          <Award className="w-6 h-6 text-primary" />
          <h2 className="text-2xl font-bold">Your Achievements</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {badges.map((badge, i) => (
            <div 
              key={i} 
              className={cn(
                "flex items-center space-x-4 p-5 rounded-3xl border border-border bg-white shadow-sm transition-all",
                !badge.earned && "opacity-50 grayscale bg-muted/50"
              )}
            >
              <div className="w-14 h-14 rounded-2xl bg-muted/50 flex items-center justify-center text-3xl shadow-inner">
                {badge.icon}
              </div>
              <div className="flex-1">
                <p className="font-bold text-lg leading-tight">{badge.name}</p>
                <p className="text-sm text-muted-foreground leading-tight">{badge.description}</p>
              </div>
              {badge.earned && <ShieldCheck className="w-6 h-6 text-green-500" />}
            </div>
          ))}
        </div>
      </section>

      {/* Admin Panel Link (Conditional) */}
      <section className="pt-4">
        <Card className="border-dashed border-2 border-primary/20 bg-primary/5 rounded-3xl overflow-hidden">
          <CardContent className="p-8 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
             <div className="space-y-1">
               <h3 className="text-xl font-bold text-primary flex items-center justify-center md:justify-start">
                 <ShieldCheck className="mr-2 w-5 h-5" /> Admin Privileges
               </h3>
               <p className="text-muted-foreground">Manage words, users, and app analytics from the dashboard.</p>
             </div>
             <Button className="rounded-full px-8 brand-gradient text-white h-12 font-bold shadow-lg" asChild>
               <a href="/admin">Go to Admin Panel</a>
             </Button>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
