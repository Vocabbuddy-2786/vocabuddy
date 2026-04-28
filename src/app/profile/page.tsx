
"use client"

import { useState, useEffect } from "react";
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase, updateDocumentNonBlocking } from "@/firebase";
import { doc, collection } from "firebase/firestore";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Flame, Star, Target, BookOpen, Award, Settings, LogOut, Loader2, Save } from "lucide-react";
import { signOut } from "firebase/auth";
import { useAuth } from "@/firebase";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { ProtectedLayout } from "@/components/protected-layout";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";

const badges = [
  { name: "First Steps", icon: "🌱", description: "Learned your first word.", criteria: 1 },
  { name: "Vocabulary 10", icon: "📚", description: "Learned 10 words.", criteria: 10 },
  { name: "Quiz Master", icon: "🎯", description: "Completed a quiz.", criteria: 1 },
  { name: "Streak Starter", icon: "🔥", description: "Reached a 3-day streak.", criteria: 3 },
];

export default function ProfilePage() {
  const { user } = useUser();
  const db = useFirestore();
  const auth = useAuth();

  const userRef = useMemoFirebase(() => user ? doc(db, "users", user.uid) : null, [db, user]);
  const { data: profile, isLoading: isProfileLoading } = useDoc(userRef);

  const userWordsRef = useMemoFirebase(() => user ? collection(db, "users", user.uid, "userWords") : null, [db, user]);
  const { data: userWords } = useCollection(userWordsRef);

  const wordCount = userWords?.length || 0;

  // Settings state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsName, setSettingsName] = useState("");
  const [settingsAvatar, setSettingsAvatar] = useState("");
  const [settingsLang, setSettingsLang] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setSettingsName(profile.name || "");
      setSettingsAvatar(profile.avatarUrl || "");
      setSettingsLang(profile.targetLanguage || "none");
    }
  }, [profile]);

  const handleLogout = () => {
    signOut(auth);
  };

  const handleSaveSettings = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      const userDocRef = doc(db, "users", user.uid);
      const leaderboardDocRef = doc(db, "leaderboard_entries", user.uid);
      
      const updateData = {
        name: settingsName,
        avatarUrl: settingsAvatar,
        targetLanguage: settingsLang,
        updatedAt: new Date().toISOString()
      };

      updateDocumentNonBlocking(userDocRef, updateData);
      updateDocumentNonBlocking(leaderboardDocRef, updateData);

      toast({
        title: "Settings Saved",
        description: "Your profile has been updated successfully.",
      });
      setIsSettingsOpen(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isProfileLoading) {
    return (
      <div className="space-y-8 animate-pulse p-6">
        <div className="flex flex-col items-center space-y-4 py-6">
          <Skeleton className="w-32 h-32 rounded-full" />
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
    );
  }

  return (
    <ProtectedLayout>
      <div className="space-y-8 pb-20 pt-4">
        <header className="flex flex-col items-center space-y-4 py-6">
          <div className="relative">
            <Avatar className="w-32 h-32 border-4 border-white shadow-2xl">
              <AvatarImage src={profile?.avatarUrl} />
              <AvatarFallback>{profile?.name?.[0] || "U"}</AvatarFallback>
            </Avatar>
            <div className="absolute bottom-1 right-1 bg-green-500 h-6 w-6 rounded-full border-4 border-white shadow-sm" />
          </div>
          <div className="text-center space-y-1">
            <h1 className="text-3xl font-bold tracking-tight">{profile?.name}</h1>
            <p className="text-muted-foreground font-medium">
              {profile?.level || "Beginner"} • Joined {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : ""}
            </p>
          </div>
          <div className="flex space-x-3">
            <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="rounded-full px-6">
                  <Settings className="w-4 h-4 mr-2" /> Settings
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px] rounded-3xl">
                <DialogHeader>
                  <DialogTitle>Edit Profile</DialogTitle>
                  <DialogDescription>
                    Make changes to your profile here. Click save when you're done.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Display Name</Label>
                    <Input
                      id="name"
                      value={settingsName}
                      onChange={(e) => setSettingsName(e.target.value)}
                      className="rounded-xl"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="avatar">Avatar URL</Label>
                    <Input
                      id="avatar"
                      value={settingsAvatar}
                      onChange={(e) => setSettingsAvatar(e.target.value)}
                      className="rounded-xl"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="language">Target Language</Label>
                    <Select value={settingsLang} onValueChange={setSettingsLang}>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Select a language" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">English Only</SelectItem>
                        <SelectItem value="french">French</SelectItem>
                        <SelectItem value="german">German</SelectItem>
                        <SelectItem value="spanish">Spanish</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button 
                    onClick={handleSaveSettings} 
                    disabled={isSaving}
                    className="rounded-xl brand-gradient text-white w-full"
                  >
                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                    Save Changes
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Button variant="outline" size="sm" className="rounded-full px-6 text-destructive hover:bg-destructive/10" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" /> Logout
            </Button>
          </div>
        </header>

        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Streak", value: `${profile?.streak || 0} Days`, icon: Flame, color: "text-orange-500", bg: "bg-orange-500/10" },
            { label: "Points", value: profile?.points || 0, icon: Star, color: "text-yellow-600", bg: "bg-yellow-500/10" },
            { label: "Words", value: wordCount, icon: BookOpen, color: "text-primary", bg: "bg-primary/10" },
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

        <section className="space-y-4">
          <div className="flex items-center space-x-2 px-1">
            <Award className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold">Your Achievements</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {badges.map((badge, i) => {
              const isEarned = (badge.name === "First Steps" && wordCount >= 1) || 
                               (badge.name === "Vocabulary 10" && wordCount >= 10);
                               
              return (
                <div 
                  key={i} 
                  className={cn(
                    "flex items-center space-x-4 p-5 rounded-3xl border border-border bg-white shadow-sm transition-all",
                    !isEarned && "opacity-50 grayscale bg-muted/50"
                  )}
                >
                  <div className="w-14 h-14 rounded-2xl bg-muted/50 flex items-center justify-center text-3xl shadow-inner">
                    {badge.icon}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-lg leading-tight">{badge.name}</p>
                    <p className="text-sm text-muted-foreground leading-tight">{badge.description}</p>
                  </div>
                  {isEarned && <Award className="w-6 h-6 text-green-500" />}
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </ProtectedLayout>
  );
}
