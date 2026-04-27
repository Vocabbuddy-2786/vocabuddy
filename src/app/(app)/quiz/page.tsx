
"use client"

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Loader2, CheckCircle2, XCircle, ChevronRight, Trophy, RotateCcw, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, doc, setDoc, updateDoc, increment } from "firebase/firestore";
import Link from "next/link";
import vocabularyData from "@/lib/vocabulary-data.json";

interface QuizQuestion {
  word: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
}

export default function QuizPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // Fetch real learned words
  const userWordsRef = useMemoFirebase(() => user ? collection(db, "users", user.uid, "userWords") : null, [db, user]);
  const { data: userWords, isLoading: isWordsLoading } = useCollection(userWordsRef);

  useEffect(() => {
    if (!isWordsLoading && userWords) {
      generateQuizLocally();
    }
  }, [isWordsLoading, userWords]);

  const generateQuizLocally = () => {
    if (!userWords || userWords.length < 3) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setFinished(false);
    setCurrentIdx(0);
    setScore(0);

    // Pick 5 words from user's learned words
    const selected = [...userWords].sort(() => 0.5 - Math.random()).slice(0, 5);
    
    const generated: QuizQuestion[] = selected.map(uw => {
      const correctWordData = uw.wordData;
      
      // Get 3 distractors from the rest of the library
      const distractors = vocabularyData.words
        .filter(w => w.word !== correctWordData.word)
        .sort(() => 0.5 - Math.random())
        .slice(0, 3)
        .map(w => w.meaning);

      const options = [correctWordData.meaning, ...distractors].sort(() => 0.5 - Math.random());

      return {
        word: correctWordData.word,
        questionText: `What is the meaning of "${correctWordData.word}"?`,
        correctAnswer: correctWordData.meaning,
        options: options
      };
    });

    setQuestions(generated);
    setLoading(false);
  };

  const handleOptionClick = (option: string) => {
    if (selectedOption !== null || !user) return;
    
    setSelectedOption(option);
    const q = questions[currentIdx];
    const correct = option === q.correctAnswer;
    setIsCorrect(correct);
    
    if (correct) {
      setScore(s => s + 1);
    }

    // Update individual word mastery in background
    const wordId = q.word.toLowerCase();
    const wordRef = doc(db, "users", user.uid, "userWords", wordId);
    updateDoc(wordRef, {
      correctAttempts: increment(correct ? 1 : 0),
      incorrectAttempts: increment(correct ? 0 : 1),
      masteryLevel: increment(correct ? 0.5 : -0.25),
      lastReviewedAt: new Date().toISOString(),
    }).catch(() => {});
  };

  const handleNext = async () => {
    if (!user) return;

    if (currentIdx < questions.length - 1) {
      setCurrentIdx(i => i + 1);
      setSelectedOption(null);
      setIsCorrect(null);
    } else {
      setFinished(true);
      
      // Save quiz result
      const quizRef = doc(collection(db, "users", user.uid, "quizAttempts"));
      setDoc(quizRef, {
        id: quizRef.id,
        userId: user.uid,
        score: score,
        totalQuestions: questions.length,
        quizDate: new Date().toISOString(),
      });

      // Update total points
      const profileRef = doc(db, "users", user.uid);
      updateDoc(profileRef, {
        points: increment(score * 20),
        updatedAt: new Date().toISOString(),
      });
      
      // Also update leaderboard
      updateDoc(doc(db, "leaderboard_entries", user.uid), {
        points: increment(score * 20),
        updatedAt: new Date().toISOString(),
      });
    }
  };

  if (loading || isWordsLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-6">
        <div className="relative">
           <Loader2 className="h-16 w-16 text-primary animate-spin" />
           <BookOpen className="h-8 w-8 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>
        <p className="text-xl font-bold animate-pulse">Setting up your quiz...</p>
      </div>
    );
  }

  if (!userWords || userWords.length < 3) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center space-y-6 px-6">
        <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center">
          <BookOpen className="w-10 h-10 text-muted-foreground" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold">Not Enough Words</h2>
          <p className="text-muted-foreground max-w-sm">You need to learn at least 3 words to generate an adaptive quiz. Head back to the dashboard to find more!</p>
        </div>
        <Button className="rounded-full px-8 h-12 font-bold brand-gradient text-white" asChild>
          <Link href="/dashboard">Explore Dashboard</Link>
        </Button>
      </div>
    );
  }

  if (finished) {
    const percentage = (score / questions.length) * 100;
    return (
      <div className="max-w-md mx-auto space-y-8 animate-in zoom-in duration-300">
        <div className="text-center space-y-4 pt-10">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full brand-gradient text-white mb-2 shadow-xl">
            <Trophy className="w-12 h-12" />
          </div>
          <h1 className="text-4xl font-extrabold text-foreground">Quiz Complete!</h1>
          <p className="text-xl text-muted-foreground">You scored {score} out of {questions.length}</p>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-border space-y-6">
          <div className="space-y-2">
             <div className="flex justify-between text-sm font-bold uppercase tracking-wider text-muted-foreground">
               <span>Accuracy</span>
               <span>{percentage}%</span>
             </div>
             <Progress value={percentage} className="h-4 rounded-full" />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-green-50 text-green-700 border border-green-100 text-center">
               <p className="text-2xl font-black">{score}</p>
               <p className="text-xs uppercase font-bold">Correct</p>
            </div>
            <div className="p-4 rounded-2xl bg-blue-50 text-blue-700 border border-blue-100 text-center">
               <p className="text-2xl font-black">+{score * 20}</p>
               <p className="text-xs uppercase font-bold">Points</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col space-y-3">
          <Button onClick={generateQuizLocally} className="h-14 rounded-2xl brand-gradient text-white font-bold text-lg shadow-lg">
            <RotateCcw className="mr-2 h-5 w-5" /> Retake Quiz
          </Button>
          <Button variant="outline" className="h-14 rounded-2xl font-bold text-lg" asChild>
            <Link href="/dashboard">Back to Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  const q = questions[currentIdx];
  if (!q) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-20">
      <div className="space-y-4">
        <div className="flex justify-between items-center text-sm font-bold text-muted-foreground uppercase tracking-widest">
          <span>Question {currentIdx + 1} of {questions.length}</span>
          <span>{score} Score</span>
        </div>
        <Progress value={((currentIdx + 1) / questions.length) * 100} className="h-2" />
      </div>

      <div className="space-y-6">
        <h2 className="text-3xl font-bold text-foreground leading-tight">{q.questionText}</h2>
        <div className="grid gap-3">
          {q.options.map((option, i) => {
            const isSelected = selectedOption === option;
            const isCorrectOption = option === q.correctAnswer;
            const showCorrection = selectedOption !== null;

            return (
              <button
                key={i}
                disabled={selectedOption !== null}
                onClick={() => handleOptionClick(option)}
                className={cn(
                  "flex items-center justify-between p-6 rounded-2xl border-2 text-left transition-all duration-200",
                  isSelected && !showCorrection && "border-primary bg-primary/5",
                  showCorrection && isCorrectOption && "border-green-500 bg-green-50 text-green-700",
                  showCorrection && isSelected && !isCorrectOption && "border-destructive bg-destructive/5 text-destructive",
                  !isSelected && !isCorrectOption && showCorrection && "border-border opacity-50",
                  !showCorrection && "border-border hover:border-primary/50 hover:bg-muted/50"
                )}
              >
                <span className="text-lg font-medium">{option}</span>
                {showCorrection && isCorrectOption && <CheckCircle2 className="h-6 w-6 text-green-500" />}
                {showCorrection && isSelected && !isCorrectOption && <XCircle className="h-6 w-6 text-destructive" />}
              </button>
            );
          })}
        </div>
      </div>

      {selectedOption !== null && (
        <div className="animate-in slide-in-from-bottom-4 duration-300">
          <Button onClick={handleNext} className="w-full h-16 rounded-2xl text-xl font-bold brand-gradient text-white shadow-xl">
            {currentIdx === questions.length - 1 ? "Finish Quiz" : "Continue"} <ChevronRight className="ml-2 h-6 w-6" />
          </Button>
        </div>
      )}
    </div>
  );
}
