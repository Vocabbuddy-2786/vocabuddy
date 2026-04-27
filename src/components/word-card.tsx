
"use client"

import { Volume2, Plus, Check, Globe } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { speak } from "@/lib/speech";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface WordCardProps {
  wordData: {
    word: string;
    meaning: string;
    example: string;
    pronunciation: string;
    translations: {
      french: string;
      german: string;
      spanish: string;
    };
    difficulty: string;
    category: string;
  };
  isSaved?: boolean;
  onSave?: () => void;
  targetLanguage?: string;
}

export function WordCard({ wordData, isSaved = false, onSave, targetLanguage }: WordCardProps) {
  const [saved, setSaved] = useState(isSaved);

  const handleSave = () => {
    setSaved(true);
    if (onSave) onSave();
  };

  const getTargetTranslation = () => {
    if (!targetLanguage || targetLanguage === "none") return null;
    return wordData.translations[targetLanguage as keyof typeof wordData.translations];
  };

  const targetTranslation = getTargetTranslation();

  return (
    <Card className="overflow-hidden border-none shadow-md hover:shadow-lg transition-all duration-300 group">
      <CardContent className="p-0">
        <div className="p-6 brand-gradient text-white flex justify-between items-start">
          <div className="space-y-1">
            <div className="flex items-center space-x-3">
              <h2 className="text-3xl font-bold tracking-tight">{wordData.word}</h2>
              <Button 
                variant="ghost" 
                size="icon" 
                className="text-white hover:bg-white/20 h-8 w-8 rounded-full"
                onClick={() => speak(wordData.word)}
              >
                <Volume2 className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex items-center space-x-2">
              <p className="text-white/80 font-mono text-sm">{wordData.pronunciation}</p>
              {targetTranslation && (
                <>
                  <span className="text-white/40">•</span>
                  <div className="flex items-center space-x-1 text-white/90 font-bold bg-white/10 px-2 py-0.5 rounded-md text-xs">
                    <Globe className="w-3 h-3" />
                    <span>{targetTranslation}</span>
                  </div>
                </>
              )}
            </div>
          </div>
          <Button 
            variant="secondary" 
            size="icon"
            onClick={handleSave}
            disabled={saved}
            className={cn(
              "rounded-full h-10 w-10 transition-all",
              saved ? "bg-green-500 text-white opacity-100" : "bg-white text-primary"
            )}
          >
            {saved ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
          </Button>
        </div>

        <div className="p-6 space-y-6 bg-white">
          <div className="space-y-2">
            <p className="text-xs uppercase font-bold text-muted-foreground tracking-widest">Meaning</p>
            <p className="text-lg leading-relaxed text-foreground font-medium">{wordData.meaning}</p>
          </div>

          <div className="space-y-2">
            <p className="text-xs uppercase font-bold text-muted-foreground tracking-widest">Example</p>
            <p className="text-muted-foreground italic leading-relaxed font-serif">"{wordData.example}"</p>
          </div>

          <div className="grid grid-cols-3 gap-2 py-2">
             <div className={cn(
               "text-center p-2 rounded-xl transition-all",
               targetLanguage === "french" ? "bg-primary/10 border-2 border-primary/20 scale-105" : "bg-muted/50"
             )}>
                <p className="text-[10px] text-muted-foreground uppercase font-bold">FR</p>
                <p className={cn("text-sm font-semibold", targetLanguage === "french" && "text-primary")}>{wordData.translations.french}</p>
             </div>
             <div className={cn(
               "text-center p-2 rounded-xl transition-all",
               targetLanguage === "german" ? "bg-primary/10 border-2 border-primary/20 scale-105" : "bg-muted/50"
             )}>
                <p className="text-[10px] text-muted-foreground uppercase font-bold">DE</p>
                <p className={cn("text-sm font-semibold", targetLanguage === "german" && "text-primary")}>{wordData.translations.german}</p>
             </div>
             <div className={cn(
               "text-center p-2 rounded-xl transition-all",
               targetLanguage === "spanish" ? "bg-primary/10 border-2 border-primary/20 scale-105" : "bg-muted/50"
             )}>
                <p className="text-[10px] text-muted-foreground uppercase font-bold">ES</p>
                <p className={cn("text-sm font-semibold", targetLanguage === "spanish" && "text-primary")}>{wordData.translations.spanish}</p>
             </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-border">
            <Badge variant="outline" className="rounded-full px-3 py-1 font-semibold border-primary/20 text-primary">
              {wordData.category}
            </Badge>
            <Badge variant="secondary" className="rounded-full px-3 py-1 font-semibold bg-accent/20 text-accent-foreground">
              {wordData.difficulty}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
