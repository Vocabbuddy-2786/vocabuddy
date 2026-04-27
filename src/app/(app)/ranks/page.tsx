import { Trophy, Medal, Star, ArrowUp } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const leaderboardData = [
  { name: "Alex Chen", points: 2840, level: "Advanced", rank: 1, avatar: "https://picsum.photos/seed/alex/100/100" },
  { name: "Elena Rossi", points: 2450, level: "Advanced", rank: 2, avatar: "https://picsum.photos/seed/elena/100/100" },
  { name: "Jamie Smith", points: 2100, level: "Intermediate", rank: 3, avatar: "https://picsum.photos/seed/jamie/100/100" },
  { name: "You", points: 450, level: "Beginner", rank: 14, avatar: "https://picsum.photos/seed/user123/100/100", isUser: true },
  { name: "Marcus Brown", points: 1950, level: "Intermediate", rank: 4, avatar: "https://picsum.photos/seed/marcus/100/100" },
  { name: "Sarah Miller", points: 1820, level: "Intermediate", rank: 5, avatar: "https://picsum.photos/seed/sarah/100/100" },
  { name: "Kevin V", points: 1710, level: "Intermediate", rank: 6, avatar: "https://picsum.photos/seed/kevin/100/100" },
];

export default function LeaderboardPage() {
  const topThree = leaderboardData.slice(0, 3);
  const others = leaderboardData.slice(3).sort((a,b) => (a.rank || 0) - (b.rank || 0));

  return (
    <div className="space-y-10 pb-20">
      <header className="text-center space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Leaderboard</h1>
        <p className="text-muted-foreground">See how you rank against the VocaBuddy community.</p>
      </header>

      {/* Top 3 Podium */}
      <div className="flex justify-center items-end space-x-4 px-2 pt-10 h-64">
        {/* Rank 2 */}
        <div className="flex flex-col items-center space-y-3 w-1/3">
           <div className="relative">
             <Avatar className="w-16 h-16 border-4 border-slate-300 shadow-lg">
               <AvatarImage src={topThree[1].avatar} />
               <AvatarFallback>ER</AvatarFallback>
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

        {/* Rank 1 */}
        <div className="flex flex-col items-center space-y-3 w-1/3">
           <div className="relative">
             <Avatar className="w-20 h-20 border-4 border-yellow-400 shadow-xl scale-110">
               <AvatarImage src={topThree[0].avatar} />
               <AvatarFallback>AC</AvatarFallback>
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

        {/* Rank 3 */}
        <div className="flex flex-col items-center space-y-3 w-1/3">
           <div className="relative">
             <Avatar className="w-16 h-16 border-4 border-amber-600 shadow-lg">
               <AvatarImage src={topThree[2].avatar} />
               <AvatarFallback>JS</AvatarFallback>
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
      </div>

      {/* Other Ranks List */}
      <div className="bg-white rounded-3xl shadow-sm border border-border overflow-hidden">
        {leaderboardData.slice(0).sort((a,b) => a.rank - b.rank).map((player, i) => {
          if (player.rank <= 3) return null;
          return (
            <div 
              key={i} 
              className={cn(
                "flex items-center justify-between p-4 border-b border-border last:border-0",
                player.isUser && "bg-primary/5 border-primary/20"
              )}
            >
              <div className="flex items-center space-x-4">
                <span className="w-6 text-center font-black text-muted-foreground">{player.rank}</span>
                <Avatar className="w-12 h-12 border-2 border-muted shadow-sm">
                  <AvatarImage src={player.avatar} />
                  <AvatarFallback>{player.name[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className={cn("font-bold text-lg", player.isUser && "text-primary")}>
                    {player.name} {player.isUser && "(You)"}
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
  );
}
