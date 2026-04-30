"use client"

import { useState } from "react";
import { Search as SearchIcon, Info, Globe, Loader2, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { WordCard } from "@/components/word-card";
import { toast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase, setDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase";
import { doc, collection } from "firebase/firestore";
import { findWordByTerm } from "@/lib/data-loader";
import { ProtectedLayout } from "@/components/protected-layout";
import { lookupWordDetails } from "@/ai/flows/lookup-word-details";

export default function SearchPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<any | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const userProfileRef = useMemoFirebase(() => user ? doc(db, "users", user.uid) : null, [db, user]);
  const { data: profile } = useDoc(userProfileRef);

  const userWordsRef = useMemoFirebase(() => user ? collection(db, "users", user.uid, "userWords") : null, [db, user]);
  const { data: userWords } = useCollection(userWordsRef);

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const searchTerm = query.trim().toLowerCase();
    if (!searchTerm) return;

    setIsSearching(true);
    setResult(null);

    try {
      // 1. Try local library first for speed
      const found = findWordByTerm(searchTerm);
      
      if (found) {
        setResult(found);
      } else {
        // 2. Fallback to VocaBuddy AI (Gemini) if not found locally
        const aiResult = await lookupWordDetails({ word: searchTerm });
        if (aiResult) {
          setResult(aiResult);
        } else {
          toast({
            title: "Word Not Found",
            description: "Even VocaBuddy couldn't find details for that one. Try something else!",
            variant: "destructive",
          });
        }
      }
    } catch (error) {
      console.error("Search failed:", error);
      toast({
        title: "Search Error",
        description: "Something went wrong with the AI search. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleSaveWord = () => {
    if (!user || !result) return;
    
    const wordId = result.word.toLowerCase();
    const saveRef = doc(db, "users", user.uid, "userWords", wordId);
    
    setDocumentNonBlocking(saveRef, {
      id: wordId,
      userId: user.uid,
      wordData: result,
      learnedAt: new Date().toISOString(),
      masteryLevel: 0,
      correctAttempts: 0,
      incorrectAttempts: 0,
      lastReviewedAt: null,
    }, { merge: true });

    toast({
      title: "Word Saved",
      description: `${result.word} added to your collection.`,
    });
  };

  const handleLanguageChange = (value: string) => {
    if (!user) return;
    const userRef = doc(db, "users", user.uid);
    updateDocumentNonBlocking(userRef, {
      targetLanguage: value,
      updatedAt: new Date().toISOString()
    });
  };

  const isAlreadySaved = result ? userWords?.some(w => w.id === result.word.toLowerCase()) : false;

  return (
    <ProtectedLayout>
      <div className="space-y-8 pb-20 pt-4">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight">Explore the Library</h1>
            <p className="text-muted-foreground">Search our curated list or ask VocaBuddy to define a new word.</p>
          </div>
          
          <div className="flex items-center space-x-2 bg-white/50 border border-border px-3 py-1.5 rounded-full shadow-sm self-start sm:self-center">
            <Globe className="w-4 h-4 text-primary" />
            <Select value={profile?.targetLanguage || "none"} onValueChange={handleLanguageChange}>
              <SelectTrigger className="border-none bg-transparent h-auto p-0 focus:ring-0 text-xs font-bold uppercase tracking-wider min-w-[100px]">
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
        </header>

        <form onSubmit={handleSearch} className="flex space-x-2">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type any word (e.g., Serendipity)..." 
              className="pl-10 h-14 rounded-2xl text-lg shadow-sm focus-visible:ring-primary"
              disabled={isSearching}
            />
          </div>
          <Button type="submit" className="h-14 rounded-2xl px-8 font-bold brand-gradient text-white flex items-center space-x-2" disabled={isSearching}>
            {isSearching ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Search</span>
              </>
            )}
          </Button>
        </form>

        <div className="space-y-6">
          {isSearching && (
            <div className="flex flex-col items-center justify-center py-20 space-y-4 animate-in fade-in">
              <div className="p-4 rounded-full bg-primary/10 animate-pulse">
                <Sparkles className="w-8 h-8 text-primary" />
              </div>
              <p className="text-lg font-bold text-muted-foreground">VocaBuddy is analyzing the word...</p>
            </div>
          )}

          {result && !isSearching && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <WordCard 
                wordData={result} 
                isSaved={isAlreadySaved}
                onSave={handleSaveWord}
                targetLanguage={profile?.targetLanguage}
              />
            </div>
          )}

          {!result && !isSearching && (
             <Alert variant="default" className="border-accent/20 bg-accent/5">
               <Info className="h-4 w-4 text-accent" />
               <AlertTitle className="text-accent font-bold">Powered by VocaBuddy AI</AlertTitle>
               <AlertDescription>
                 Search for any word in the English language. If it's not in our library, VocaBuddy will generate details for you instantly.
               </AlertDescription>
             </Alert>
          )}
        </div>
      </div>
    </ProtectedLayout>
  );
}
