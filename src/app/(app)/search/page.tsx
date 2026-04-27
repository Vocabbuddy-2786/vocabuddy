
"use client"

import { useState } from "react";
import { Search as SearchIcon, Loader2, Info } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { lookupWordDetails, type LookupWordDetailsOutput } from "@/ai/flows/lookup-word-details";
import { WordCard } from "@/components/word-card";
import { toast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { doc, setDoc, collection } from "firebase/firestore";

export default function SearchPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<LookupWordDetailsOutput | null>(null);
  const [loading, setLoading] = useState(false);

  // Check if result is already in collection
  const userWordsRef = useMemoFirebase(() => user ? collection(db, "users", user.uid, "userWords") : null, [db, user]);
  const { data: userWords } = useCollection(userWordsRef);

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setResult(null);
    try {
      const data = await lookupWordDetails({ word: query.trim() });
      setResult(data);
    } catch (error) {
      console.error(error);
      toast({
        title: "Search Failed",
        description: "Could not find details for this word. Please try another.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveWord = () => {
    if (!user || !result) return;
    
    const wordId = result.word.toLowerCase();
    const saveRef = doc(db, "users", user.uid, "userWords", wordId);
    
    setDoc(saveRef, {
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

  const isAlreadySaved = result ? userWords?.some(w => w.id === result.word.toLowerCase()) : false;

  return (
    <div className="space-y-8 pb-20">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Expand Your Lexicon</h1>
        <p className="text-muted-foreground">Search for any word and let AI reveal its secrets.</p>
      </header>

      <form onSubmit={handleSearch} className="flex space-x-2">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a word..." 
            className="pl-10 h-14 rounded-2xl text-lg shadow-sm focus-visible:ring-primary"
          />
        </div>
        <Button type="submit" className="h-14 rounded-2xl px-8 font-bold brand-gradient text-white" disabled={loading}>
          {loading ? <Loader2 className="animate-spin h-5 w-5" /> : "Search"}
        </Button>
      </form>

      <div className="space-y-6">
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <Loader2 className="h-12 w-12 text-primary animate-spin" />
            <p className="text-lg font-medium animate-pulse">Consulting the linguistic AI...</p>
          </div>
        )}

        {result && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <WordCard 
              wordData={result} 
              isSaved={isAlreadySaved}
              onSave={handleSaveWord}
            />
          </div>
        )}

        {!loading && !result && (
           <Alert variant="default" className="border-accent/20 bg-accent/5">
             <Info className="h-4 w-4 text-accent" />
             <AlertTitle className="text-accent font-bold">Try searching for something!</AlertTitle>
             <AlertDescription>
               VocaBuddy can provide definitions, examples, and translations for almost any English word.
             </AlertDescription>
           </Alert>
        )}
      </div>
    </div>
  );
}
