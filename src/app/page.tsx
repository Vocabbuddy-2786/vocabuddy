"use client"

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Sparkles, Trophy, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  const router = useRouter();

  // In a real app, check auth state here
  // For this scaffold, let's just make a pretty landing and a "Enter App" button
  
  return (
    <div className="min-h-screen flex flex-col font-body">
      <header className="p-6 flex items-center justify-between bg-white border-b">
        <div className="flex items-center space-x-2 text-primary">
          <div className="w-10 h-10 rounded-xl brand-gradient flex items-center justify-center shadow-lg">
            <BookOpen className="text-white w-6 h-6" />
          </div>
          <span className="text-2xl font-black tracking-tighter">VocaBuddy</span>
        </div>
        <Button variant="outline" className="rounded-full px-8 font-bold" onClick={() => router.push('/dashboard')}>
          Login
        </Button>
      </header>

      <main className="flex-1 flex flex-col">
        {/* Hero Section */}
        <section className="bg-white py-20 px-6 text-center space-y-8">
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center space-x-2 bg-primary/10 text-primary px-4 py-2 rounded-full font-bold text-sm uppercase tracking-widest">
              <Sparkles className="w-4 h-4" />
              <span>AI-Powered Learning</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-black text-foreground leading-[1.1]">
              Master Vocabulary with your <span className="text-primary">AI Buddy.</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-xl mx-auto font-medium">
              VocaBuddy uses cutting-edge AI to generate personalized vocabulary words and adaptive quizzes tailored to your progress.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Button onClick={() => router.push('/')} className="h-16 px-10 rounded-2xl text-xl font-bold brand-gradient text-white shadow-xl w-full sm:w-auto">
                Start Learning Free
              </Button>
              <Button variant="outline" className="h-16 px-10 rounded-2xl text-xl font-bold w-full sm:w-auto">
                How it Works
              </Button>
            </div>
          </div>
        </section>

        {/* Features Row */}
        <section className="bg-muted/30 py-20 px-6">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-border space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold">Daily AI Missions</h3>
              <p className="text-muted-foreground leading-relaxed">
                Receive 5 fresh vocabulary words every morning, hand-picked by our AI to match your current level.
              </p>
            </div>
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-border space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center">
                <Trophy className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold">Adaptive Quizzing</h3>
              <p className="text-muted-foreground leading-relaxed">
                AI analyzes your weak spots and builds custom MCQ quizzes to help you master challenging words.
              </p>
            </div>
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-border space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-green-100 text-green-600 flex items-center justify-center">
                <Globe className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold">Multi-Language</h3>
              <p className="text-muted-foreground leading-relaxed">
                Get instant translations in French, German, and Spanish for every word you learn.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white py-10 px-6 border-t border-border text-center">
        <p className="text-muted-foreground font-medium">© 2024 VocaBuddy AI. Built for modern learners.</p>
      </footer>
    </div>
  );
}
