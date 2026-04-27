
"use client"

import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import { Trophy, Medal, Star, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { ProtectedLayout } from "@/components/protected-layout";

export default function LeaderboardPage() {
  const { user } = useUser();
  const db = useFirestore();

  const leaderboardQuery = useMemoFirebase(() => 
    query(collection(db, "leaderboard_entries"), orderBy("points", "desc"), limit(50)), 
  [db]);
  
  const { data: leaderboard, isLoading } = useCollection(leaderboardQuery);

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  const topThree = leaderboard?.slice(0, 3) || [];

  return (
    <ProtectedLayout>
      <div className="space-y-10 pb-20 pt-4">
        <header className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Leaderboard</h1>
          <p className="text-muted-foreground">See how you rank against the VocaBuddy community.</p>
        </header>

        {topThree.length > 0 && (
          <div className="flex justify-center items-end space-x-4 px-2 pt-10 h-64">
            {topThree[1] && (
              <div className="flex flex-col items-center space-y-3 w-1/3">
                 <div className="relative">
                   <Avatar className="w-16 h-16 border-4 border-slate-300 shadow-lg">
                     <AvatarImage src={topThree[1].avatarUrl} />
                     <AvatarFallback>{topThree[1].name[0]}</AvatarFallback>
                   </Avatar>
                   <div className="absolute -bottom-2 -right-2 bg-slate-300 rounded-full p-1 border-2 border-white">
                      <Medal className="w-4 h-4 text-slate-700" />
                   </div>
                 </div>
                 <p className="font-bold text-sm text-center truncate w-full">{topThree[1].name}</p>
                 <div className="bg-slate-300/40 w-full rounded-t-2xl h-24 flex items-center justify-center">
                   <span className="text-2xl font-black text-slate-700">2</span>
                 </div>
              </div>
            )}

            {topThree[0] && (
              <div className="flex flex-col items-center space-y-3 w-1/3">
                 <div className="relative">
                   <Avatar className="w-20 h-20 border-4 border-yellow-400 shadow-xl scale-110">
                     <AvatarImage src={topThree[0].avatarUrl} />
                     <AvatarFallback>{topThree[0].name[0]}</AvatarFallback>
                   </Avatar>
                   <div className="absolute -bottom-2 -right-2 bg-yellow-400 rounded-full p-1.5 border-2 border-white">
                      <Trophy className="w-5 h-5 text-yellow-800" />
                   </div>
                 </div>
                 <p className="font-bold text-base text-center truncate w-full">{topThree[0].name}</p>
                 <div className="brand-gradient w-full rounded-t-3xl h-32 flex items-center justify-center shadow-lg">
                   <span className="text-4xl font-black text-white">1</span>
                 </div>
              </div>
            )}

            {topThree[2] && (
              <div className="flex flex-col items-center space-y-3 w-1/3">
                 <div className="relative">
                   <Avatar className="w-16 h-16 border-4 border-amber-600 shadow-lg">
                     <AvatarImage src={topThree[2].avatarUrl} />
                     <AvatarFallback>{topThree[2].name[0]}</AvatarFallback>
                   </Avatar>
                   <div className="absolute -bottom-2 -right-2 bg-amber-600 rounded-full p-1 border-2 border-white">
                      <Medal className="w-4 h-4 text-white" />
                   </div>
                 </div>
                 <p className="font-bold text-sm text-center truncate w-full">{topThree[2].name}</p>
                 <div className="bg-amber-600/20 w-full rounded-t-2xl h-20 flex items-center justify-center">
                   <span className="text-2xl font-black text-amber-800">3</span>
                 </div>
              </div>
            )}
          </div>
        )}

        <div className="bg-white rounded-3xl shadow-sm border border-border overflow-hidden">
          {leaderboard?.map((player, i) => {
            const rank = i + 1;
            const isCurrentUser = player.id === user?.uid;
            
            return (
              <div 
                key={player.id} 
                className={cn(
                  "flex items-center justify-between p-4 border-b border-border last:border-0",
                  isCurrentUser && "bg-primary/5 border-primary/20"
                )}
              >
                <div className="flex items-center space-x-4">
                  <span className="w-6 text-center font-black text-muted-foreground">{rank}</span>
                  <Avatar className="w-12 h-12 border-2 border-muted shadow-sm">
                    <AvatarImage src={player.avatarUrl} />
                    <AvatarFallback>{player.name[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className={cn("font-bold text-lg", isCurrentUser && "text-primary")}>
                      {player.name} {isCurrentUser && "(You)"}
                    </p>
                    <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">{player.level}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 text-primary font-bold">
                  <Star className="w-4 h-4 fill-current" />
                  <span>{player.points}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ProtectedLayout>
  );
}
