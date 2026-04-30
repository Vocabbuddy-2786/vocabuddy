"use client"

import { useState, useEffect, useCallback } from "react";
import { Flame, Star, Zap, Info, Trophy, Globe, RotateCcw, GraduationCap, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { WordCard } from "@/components/word-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { toast } from "@/hooks/use-toast";
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase, setDocumentNonBlocking } from "@/firebase";
import { doc, collection } from "firebase/firestore";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Link from "next/link";
import { getFullVocabulary } from "@/lib/data-loader";
import { ProtectedLayout } from "@/components/protected-layout";
import { Card, CardContent } from "@/components/ui/card";

export default function DashboardPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [dailyWords, setDailyWords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const userProfileRef = useMemoFirebase(() => user ? doc(db, "users", user.uid) : null, [db, user]);
  const { data: profile } = useDoc(userProfileRef);

  const userWordsRef = useMemoFirebase(() => user ? collection(db, "users", user.uid, "userWords") : null, [db, user]);
  const { data: userWords } = useCollection(userWordsRef);

  const loadWords = useCallback(() => {
    setLoading(true);
    setTimeout(() => {
      const fullVocab = getFullVocabulary();
      const shuffled = [...fullVocab].sort(() => 0.5 - Math.random());
      setDailyWords(shuffled.slice(0, 5));
      setLoading(false);
    }, 400);
  }, []);

  useEffect(() => {
    loadWords();
  }, [loadWords]);

  const handleSaveWord = (wordData: any) => {
    if (!user) return;
    
    const wordId = wordData.word.toLowerCase();
    const saveRef = doc(db, "users", user.uid, "userWords", wordId);
    
    setDocumentNonBlocking(saveRef, {
      id: wordId,
      userId: user.uid,
      wordData: wordData,
      learnedAt: new Date().toISOString(),
      masteryLevel: 0,
      correctAttempts: 0,
      incorrectAttempts: 0,
      lastReviewedAt: null,
    }, { merge: true });

    toast({
      title: "Word Added!",
      description: `${wordData.word} is now in your collection.`,
    });
  };

  const handleLanguageChange = (value: string) => {
    if (!user) return;
    const userRef = doc(db, "users", user.uid);
    
    setDocumentNonBlocking(userRef, {
      targetLanguage: value,
      updatedAt: new Date().toISOString()
    }, { merge: true });

    toast({
      title: "Language Updated",
      description: `Target language set to ${value === "none" ? "English Only" : value}.`,
    });
  };

  const todayString = new Date().toDateString();
  const learnedToday = userWords?.filter(w => new Date(w.learnedAt).toDateString() === todayString).length || 0;
  const progress = Math.min((learnedToday / 5) * 100, 100);

  return (
    <ProtectedLayout>
      <div className="space-y-8 animate-in fade-in duration-700">
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-3xl font-bold tracking-tight text-foreground">
                Hi, {profile?.name || "Learner"}!
              </h1>
              <p className="text-muted-foreground font-medium">Ready for your linguistic workout?</p>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 bg-white/50 border border-border px-3 py-1.5 rounded-full shadow-sm">
                <Globe className="w-4 h-4 text-primary" />
                <Select value={profile?.targetLanguage || "none"} onValueChange={handleLanguageChange}>
                  <SelectTrigger className="border-none bg-transparent h-auto p-0 focus:ring-0 text-xs font-bold uppercase tracking-wider">
                    <SelectValue placeholder="Language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">English Only</SelectItem>
                    <SelectItem value="french">French</SelectItem>
                    <SelectItem value="german">German</SelectItem>
                    <SelectItem value="spanish">Spanish</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center space-x-1 bg-orange-500/10 text-orange-600 px-3 py-1.5 rounded-full font-bold">
                <Flame className="w-4 h-4" />
                <span>{profile?.streak || 0}</span>
              </div>
              <div className="flex items-center space-x-1 bg-yellow-500/10 text-yellow-600 px-3 py-1.5 rounded-full font-bold">
                <Star className="w-4 h-4" />
                <span>{profile?.points || 0}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-6 rounded-3xl bg-white shadow-sm border border-border relative overflow-hidden">
              <div className="relative z-10 space-y-4">
                <div className="flex items-center space-x-2 text-primary font-bold">
                  <Zap className="w-5 h-5 fill-current" />
                  <span className="uppercase tracking-widest text-xs">Today's Mission</span>
                </div>
                <h2 className="text-2xl font-bold">Learn 5 Fresh Words</h2>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm font-medium">
                    <span>Mission Progress</span>
                    <span>{learnedToday}/5 Words</span>
                  </div>
                  <Progress value={progress} className="h-3 rounded-full bg-muted" />
                </div>
              </div>
              <div className="absolute top-0 right-0 w-32 h-32 brand-gradient opacity-10 rounded-full -mr-16 -mt-16" />
            </div>

            <Link href="/tutor" className="block group">
              <Card className="h-full border-none shadow-sm rounded-3xl overflow-hidden hover:shadow-md transition-all duration-300">
                <CardContent className="p-6 flex flex-col justify-between h-full bg-accent/5">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-accent font-bold">
                      <GraduationCap className="w-5 h-5" />
                      <span className="uppercase tracking-widest text-xs">AI Support</span>
                    </div>
                    <h2 className="text-2xl font-bold">Chat with Tutor</h2>
                    <p className="text-sm text-muted-foreground">Practice your learned words in a natural conversation.</p>
                  </div>
                  <div className="mt-4 flex items-center text-accent font-bold text-sm group-hover:translate-x-1 transition-transform">
                    Start Chatting <ArrowRight className="ml-2 w-4 h-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold">Daily Vocabulary</h3>
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={loadWords} 
                className="rounded-full text-muted-foreground hover:text-primary transition-colors"
                disabled={loading}
              >
                <RotateCcw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh Words
              </Button>
              <p className="text-sm text-muted-foreground hidden sm:block">Handpicked for your growth</p>
            </div>
          </div>

          <div className="space-y-6">
            {loading ? (
              Array(3).fill(0).map((_, i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="h-[200px] w-full rounded-3xl" />
                  <Skeleton className="h-24 w-full rounded-3xl" />
                </div>
              ))
            ) : dailyWords.length > 0 ? (
              dailyWords.map((wordData, i) => {
                const isAlreadySaved = userWords?.some(w => w.id === wordData.word.toLowerCase());
                return (
                  <WordCard 
                    key={i} 
                    wordData={wordData} 
                    isSaved={isAlreadySaved}
                    onSave={() => handleSaveWord(wordData)}
                    targetLanguage={profile?.targetLanguage}
                  />
                )
              })
            ) : (
               <Alert>
                 <Info className="h-4 w-4" />
                 <AlertTitle>No words found</AlertTitle>
                 <AlertDescription>
                   Something went wrong loading the library.
                 </AlertDescription>
               </Alert>
            )}
          </div>
        </section>

        {progress >= 100 && (
          <section className="text-center py-12 px-6 rounded-3xl brand-gradient text-white space-y-4 animate-in fade-in zoom-in duration-500 shadow-xl mb-12">
            <div className="mx-auto w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
              <Trophy className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold">Mission Accomplished!</h2>
            <p className="opacity-90">You've learned your 5 words for today. Ready for a quiz?</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button variant="secondary" className="rounded-full px-8 py-6 h-auto text-lg font-bold w-full sm:w-auto" asChild>
                <Link href="/quiz">Start Adaptive Quiz</Link>
              </Button>
              <Button variant="ghost" className="rounded-full px-8 py-6 h-auto text-lg font-bold text-white hover:bg-white/10 w-full sm:w-auto" asChild>
                <Link href="/tutor">Chat with Tutor</Link>
              </Button>
            </div>
          </section>
        )}
      </div>
    </ProtectedLayout>
  );
}
