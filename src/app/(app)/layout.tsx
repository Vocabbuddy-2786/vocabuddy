import { NavBar, SidebarNav } from "@/components/nav-bar";

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0 md:pl-64">
      <SidebarNav />
      <main className="max-w-4xl mx-auto p-4 sm:p-6 md:p-10">
        {children}
      </main>
      <NavBar />
    </div>
  );
}
