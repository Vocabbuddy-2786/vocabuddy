"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, BookOpen, BarChart3, TrendingUp, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const dummyUsers = [
  { name: "Alex Chen", email: "alex@example.com", points: 2840, joined: "2024-01-15" },
  { name: "Elena Rossi", email: "elena@example.com", points: 2450, joined: "2024-01-22" },
  { name: "Jamie Smith", email: "jamie@example.com", points: 2100, joined: "2024-02-05" },
  { name: "John Learner", email: "john@voca.com", points: 450, joined: "2024-03-01" },
];

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-muted/30 p-4 sm:p-8 md:p-12 space-y-8">
      <header className="flex items-center justify-between max-w-6xl mx-auto">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-primary">
            <ShieldIcon className="w-5 h-5" />
            <span className="font-bold tracking-widest text-xs uppercase">Admin Console</span>
          </div>
          <h1 className="text-4xl font-black text-foreground">Analytics Overview</h1>
        </div>
        <Button variant="ghost" className="rounded-xl" asChild>
          <Link href="/profile"><ArrowLeft className="mr-2 h-4 w-4" /> Exit Admin</Link>
        </Button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
        {[
          { label: "Total Users", value: "1,248", icon: Users, color: "text-blue-600", bg: "bg-blue-100" },
          { label: "Words Learned", value: "15,820", icon: BookOpen, color: "text-purple-600", bg: "bg-purple-100" },
          { label: "Active Today", value: "432", icon: TrendingUp, color: "text-green-600", bg: "bg-green-100" },
          { label: "Avg. Accuracy", value: "76%", icon: BarChart3, color: "text-orange-600", bg: "bg-orange-100" },
        ].map((stat, i) => (
          <Card key={i} className="border-none shadow-sm rounded-3xl overflow-hidden">
            <CardContent className="p-6 flex items-center space-x-4">
              <div className={cn("p-4 rounded-2xl", stat.bg, stat.color)}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-3xl font-black">{stat.value}</p>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="max-w-6xl mx-auto border-none shadow-sm rounded-3xl overflow-hidden">
        <CardHeader className="bg-white px-8 py-6 border-b border-border">
          <CardTitle className="text-xl font-bold">User Management</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="px-8 py-4 font-bold text-xs uppercase tracking-widest">Name</TableHead>
                <TableHead className="py-4 font-bold text-xs uppercase tracking-widest">Email</TableHead>
                <TableHead className="py-4 font-bold text-xs uppercase tracking-widest">Points</TableHead>
                <TableHead className="py-4 font-bold text-xs uppercase tracking-widest text-right px-8">Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="bg-white">
              {dummyUsers.map((user, i) => (
                <TableRow key={i} className="hover:bg-muted/30 transition-colors">
                  <TableCell className="px-8 py-5 font-bold text-lg">{user.name}</TableCell>
                  <TableCell className="py-5 text-muted-foreground font-medium">{user.email}</TableCell>
                  <TableCell className="py-5 font-bold text-primary">{user.points}</TableCell>
                  <TableCell className="py-5 text-right px-8 text-muted-foreground">{user.joined}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function ShieldIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
    </svg>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}
