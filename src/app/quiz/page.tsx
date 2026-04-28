
"use client"

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Loader2, CheckCircle2, XCircle, ChevronRight, Trophy, RotateCcw, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, doc, setDoc, updateDoc, increment } from "firebase/firestore";
import Link from "next/link";
import { getFullVocabulary, getPredefinedQuizzes, QuizQuestion } from "@/lib/data-loader";
import { ProtectedLayout } from "@/components/protected-layout";

export default function QuizPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const userWordsRef = useMemoFirebase(() => user ? collection(db, "users", user.uid, "userWords") : null, [db, user]);
  const { data: userWords, isLoading: isWordsLoading } = useCollection(userWordsRef);

  const generateQuiz = useCallback(() => {
    if (isWordsLoading || !userWords) return;

    setLoading(true);
    setFinished(false);
    setCurrentIdx(0);
    setScore(0);
    setSelectedOption(null);
    setIsCorrect(null);

    // If user has learned enough words, generate an adaptive quiz from their collection
    if (userWords && userWords.length >= 3) {
      const selected = [...userWords].sort(() => 0.5 - Math.random()).slice(0, 5);
      const fullVocab = getFullVocabulary();
      
      const generated: QuizQuestion[] = selected.map(uw => {
        const correctWordData = uw.wordData;
        const distractors = fullVocab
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
    } else {
      // Fallback to predefined quizzes if they haven't learned enough words yet
      const predefined = getPredefinedQuizzes();
      const randomQuiz = predefined[Math.floor(Math.random() * predefined.length)];
      setQuestions(randomQuiz.questions);
    }
    
    setQuizStarted(true);
    setLoading(false);
  }, [isWordsLoading, userWords]);

  // Only auto-generate the quiz once when data is ready
  useEffect(() => {
    if (!isWordsLoading && userWords && !quizStarted) {
      generateQuiz();
    }
  }, [isWordsLoading, userWords, quizStarted, generateQuiz]);

  const handleOptionClick = async (option: string) => {
    if (selectedOption !== null || !user) return;
    
    setSelectedOption(option);
    const q = questions[currentIdx];
    const correct = option === q.correctAnswer;
    setIsCorrect(correct);
    
    if (correct) {
      setScore(s => s + 1);
    }

    // Update word progress in the background
    try {
      const wordId = q.word.toLowerCase();
      const wordRef = doc(db, "users", user.uid, "userWords", wordId);
      await updateDoc(wordRef, {
        correctAttempts: increment(correct ? 1 : 0),
        incorrectAttempts: increment(correct ? 0 : 1),
        masteryLevel: increment(correct ? 0.5 : -0.25),
        lastReviewedAt: new Date().toISOString(),
      });
    } catch (err) {
      console.error("Failed to update word progress:", err);
    }
  };

  const handleNext = async () => {
    if (!user) return;

    if (currentIdx < questions.length - 1) {
      setCurrentIdx(i => i + 1);
      setSelectedOption(null);
      setIsCorrect(null);
    } else {
      setFinished(true);
      
      try {
        // Save the final attempt
        const quizRef = doc(collection(db, "users", user.uid, "quizAttempts"));
        await setDoc(quizRef, {
          id: quizRef.id,
          userId: user.uid,
          score: score,
          totalQuestions: questions.length,
          quizDate: new Date().toISOString(),
        });

        // Award points
        const profileRef = doc(db, "users", user.uid);
        const leaderboardRef = doc(db, "leaderboard_entries", user.uid);
        
        const updateData = {
          points: increment(score * 20),
          updatedAt: new Date().toISOString(),
        };

        await updateDoc(profileRef, updateData);
        await updateDoc(leaderboardRef, updateData);
      } catch (err) {
        console.error("Failed to save final quiz results:", err);
      }
    }
  };

  if (loading || (isWordsLoading && !quizStarted)) {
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

  return (
    <ProtectedLayout>
      <div className="max-w-2xl mx-auto space-y-8 pb-20 pt-4">
        {finished ? (
          <div className="space-y-8 animate-in zoom-in duration-300">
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
                   <span>{Math.round((score / questions.length) * 100)}%</span>
                 </div>
                 <Progress value={(score / questions.length) * 100} className="h-4 rounded-full" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-green-50 text-green-700 border border-green-100 text-center">
                   <p className="text-2xl font-black">{score}</p>
                   <p className="text-xs uppercase font-bold">Correct</p>
                </div>
                <div className="p-4 rounded-2xl bg-blue-50 text-blue-700 border border-blue-100 text-center">
                   <p className="text-2xl font-black">+{score * 20}</p>
                   <p className="text-xs uppercase font-bold">Points Earned</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col space-y-3">
              <Button onClick={() => { setQuizStarted(false); generateQuiz(); }} className="h-14 rounded-2xl brand-gradient text-white font-bold text-lg shadow-lg">
                <RotateCcw className="mr-2 h-5 w-5" /> Retake Quiz
              </Button>
              <Button variant="outline" className="h-14 rounded-2xl font-bold text-lg" asChild>
                <Link href="/dashboard">Back to Home</Link>
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm font-bold text-muted-foreground uppercase tracking-widest">
                <span>Question {currentIdx + 1} of {questions.length}</span>
                <span>{score} Score</span>
              </div>
              <Progress value={((currentIdx + 1) / questions.length) * 100} className="h-2" />
            </div>

            <div className="space-y-6">
              <h2 className="text-3xl font-bold text-foreground leading-tight">
                {questions[currentIdx]?.questionText}
              </h2>
              <div className="grid gap-3">
                {questions[currentIdx]?.options.map((option, i) => {
                  const isSelected = selectedOption === option;
                  const isCorrectOption = option === questions[currentIdx]?.correctAnswer;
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
              <div className="animate-in slide-in-from-bottom-4 duration-300 pt-4">
                <Button onClick={handleNext} className="w-full h-16 rounded-2xl text-xl font-bold brand-gradient text-white shadow-xl">
                  {currentIdx === questions.length - 1 ? "Finish Quiz" : "Continue"} <ChevronRight className="ml-2 h-6 w-6" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </ProtectedLayout>
  );
}
