
"use client"

import { useState } from "react";
import { Search as SearchIcon, Info } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { WordCard } from "@/components/word-card";
import { toast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { doc, setDoc, collection } from "firebase/firestore";
import vocabularyData from "@/lib/vocabulary-data.json";

export default function SearchPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<any | null>(null);

  // Check if result is already in collection
  const userWordsRef = useMemoFirebase(() => user ? collection(db, "users", user.uid, "userWords") : null, [db, user]);
  const { data: userWords } = useCollection(userWordsRef);

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    const searchTerm = query.trim().toLowerCase();
    if (!searchTerm) return;

    const found = vocabularyData.words.find(w => w.word.toLowerCase() === searchTerm);
    
    if (found) {
      setResult(found);
    } else {
      setResult(null);
      toast({
        title: "Word Not Found",
        description: "This word isn't in our current library. Try 'Ephemeral' or 'Resilient'!",
        variant: "destructive",
      });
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
        <h1 className="text-3xl font-bold tracking-tight">Explore the Library</h1>
        <p className="text-muted-foreground">Search our curated list of linguistic gems.</p>
      </header>

      <form onSubmit={handleSearch} className="flex space-x-2">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a word (e.g., Eloquent)..." 
            className="pl-10 h-14 rounded-2xl text-lg shadow-sm focus-visible:ring-primary"
          />
        </div>
        <Button type="submit" className="h-14 rounded-2xl px-8 font-bold brand-gradient text-white">
          Search
        </Button>
      </form>

      <div className="space-y-6">
        {result && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <WordCard 
              wordData={result} 
              isSaved={isAlreadySaved}
              onSave={handleSaveWord}
            />
          </div>
        )}

        {!result && (
           <Alert variant="default" className="border-accent/20 bg-accent/5">
             <Info className="h-4 w-4 text-accent" />
             <AlertTitle className="text-accent font-bold">Find your next favorite word</AlertTitle>
             <AlertDescription>
               VocaBuddy library contains many academic, business, and everyday English terms.
             </AlertDescription>
           </Alert>
        )}
      </div>
    </div>
  );
}
