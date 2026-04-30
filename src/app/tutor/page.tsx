"use client"

import { useState, useRef, useEffect } from "react";
import { Send, GraduationCap, Loader2, User, Sparkles, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import { ProtectedLayout } from "@/components/protected-layout";
import { aiTutorChat } from "@/ai/flows/ai-tutor-chat";
import { cn } from "@/lib/utils";

interface Message {
  role: 'user' | 'model';
  content: string;
}

export default function TutorPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: "Hi! I'm your VocaBuddy AI Tutor. Want to practice the words you've learned today or learn something new?" }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const userProfileRef = useMemoFirebase(() => user ? doc(db, "users", user.uid) : null, [db, user]);
  const { data: profile } = useDoc(userProfileRef);

  const userWordsRef = useMemoFirebase(() => user ? collection(db, "users", user.uid, "userWords") : null, [db, user]);
  const { data: userWords } = useCollection(userWordsRef);

  const learnedWordTerms = userWords?.map(uw => uw.wordData.word) || [];

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsTyping(true);

    try {
      const response = await aiTutorChat({
        message: userMessage,
        history: messages,
        learnedWords: learnedWordTerms,
      });

      if (response && response.reply) {
        setMessages(prev => [...prev, { role: 'model', content: response.reply }]);
      }
    } catch (error) {
      console.error("Tutor error:", error);
      setMessages(prev => [...prev, { role: 'model', content: "Sorry, I'm having a little trouble connecting right now. Can we try that again?" }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <ProtectedLayout>
      <div className="flex flex-col h-[calc(100vh-12rem)] space-y-4">
        <header className="flex items-center justify-between px-1">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight">AI Tutor</h1>
            <p className="text-muted-foreground">Practice and master your vocabulary with AI.</p>
          </div>
          <div className="bg-primary/10 p-3 rounded-2xl">
            <GraduationCap className="w-8 h-8 text-primary" />
          </div>
        </header>

        <Card className="flex-1 overflow-hidden border-none shadow-xl rounded-3xl flex flex-col bg-white/50 backdrop-blur-sm">
          <CardContent className="flex-1 p-0 flex flex-col overflow-hidden">
            <ScrollArea className="flex-1 p-4 md:p-6">
              <div className="space-y-6">
                {messages.map((msg, i) => (
                  <div key={i} className={cn(
                    "flex w-full items-start space-x-3 animate-in fade-in slide-in-from-bottom-2",
                    msg.role === 'user' ? "flex-row-reverse space-x-reverse" : ""
                  )}>
                    <Avatar className={cn(
                      "w-10 h-10 border-2",
                      msg.role === 'user' ? "border-primary/20" : "border-accent/20"
                    )}>
                      {msg.role === 'user' ? (
                        <>
                          <AvatarImage src={profile?.avatarUrl} />
                          <AvatarFallback><User className="w-5 h-5" /></AvatarFallback>
                        </>
                      ) : (
                        <AvatarFallback className="bg-accent/10"><Sparkles className="w-5 h-5 text-accent" /></AvatarFallback>
                      )}
                    </Avatar>
                    
                    <div className={cn(
                      "max-w-[80%] p-4 rounded-3xl text-sm md:text-base shadow-sm",
                      msg.role === 'user' 
                        ? "bg-primary text-white rounded-tr-none" 
                        : "bg-white border border-border text-foreground rounded-tl-none"
                    )}>
                      {msg.content}
                    </div>
                  </div>
                ))}
                
                {isTyping && (
                  <div className="flex w-full items-start space-x-3 animate-pulse">
                    <Avatar className="w-10 h-10 border-2 border-accent/20">
                      <AvatarFallback className="bg-accent/10"><Sparkles className="w-5 h-5 text-accent" /></AvatarFallback>
                    </Avatar>
                    <div className="bg-white border border-border p-4 rounded-3xl rounded-tl-none flex space-x-1">
                      <div className="w-2 h-2 bg-muted-foreground/30 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-muted-foreground/30 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-muted-foreground/30 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                )}
                <div ref={scrollRef} />
              </div>
            </ScrollArea>

            <div className="p-4 bg-white border-t border-border">
              <form onSubmit={handleSend} className="flex space-x-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask me anything about English words..."
                  className="flex-1 h-12 rounded-2xl border-none bg-muted/50 focus-visible:ring-primary text-base px-5"
                  disabled={isTyping}
                />
                <Button 
                  type="submit" 
                  size="icon" 
                  className="h-12 w-12 rounded-2xl brand-gradient text-white shadow-lg"
                  disabled={!input.trim() || isTyping}
                >
                  {isTyping ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>
      </div>
    </ProtectedLayout>
  );
}
