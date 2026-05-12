import { Link, useLocation } from "wouter";
import { LayoutDashboard, Receipt, PieChart, Target, Settings } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { ReactNode } from "react";

export function AppLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { t } = useI18n();

  const navItems = [
    { href: "/", icon: LayoutDashboard, label: "nav.dashboard" },
    { href: "/expenses", icon: Receipt, label: "nav.expenses" },
    { href: "/analytics", icon: PieChart, label: "nav.analytics" },
    { href: "/goals", icon: Target, label: "nav.goals" },
    { href: "/settings", icon: Settings, label: "nav.settings" },
  ];

  return (
    <div className="flex h-[100dvh] w-full flex-col md:flex-row bg-background text-foreground">
      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-card/50 backdrop-blur">
        <div className="p-6">
          <h1 className="text-2xl font-serif font-bold text-primary tracking-tight">Mizan</h1>
        </div>
        <nav className="flex-1 space-y-1 px-4">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}>
                <item.icon className="h-5 w-5" />
                {t(item.label)}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0 relative">
        <div className="mx-auto max-w-5xl p-4 md:p-8">
          {children}
        </div>
      </main>

      {/* Bottom Nav (Mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 border-t bg-background/80 backdrop-blur flex justify-around p-2 z-50">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href} className={`flex flex-col items-center p-2 rounded-xl min-w-[64px] ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
              <item.icon className={`h-5 w-5 mb-1 ${isActive ? 'fill-primary/20' : ''}`} />
              <span className="text-[10px] font-medium">{t(item.label)}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}