import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { ThemeProvider } from "@/components/theme-provider";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { AppLayout } from "@/components/layout";
import Dashboard from "@/pages/dashboard";
import Expenses from "@/pages/expenses";
import Analytics from "@/pages/analytics";
import Goals from "@/pages/goals";
import Settings from "@/pages/settings";
import { useEffect, useState } from "react";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component }: { component: any }) {
  const [hasData, setHasData] = useState<boolean | null>(null);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const hasIncome = !!localStorage.getItem("mizan_seeded") || !!localStorage.getItem("mizan_income");
    if (!hasIncome) {
      setLocation("/welcome");
    }
    setHasData(hasIncome);
  }, [setLocation]);

  if (hasData === null) return null;

  return (
    <AppLayout>
      <Component />
    </AppLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/welcome" component={Welcome} />
      <Route path="/" component={() => <ProtectedRoute component={Dashboard} />} />
      <Route path="/expenses" component={() => <ProtectedRoute component={Expenses} />} />
      <Route path="/analytics" component={() => <ProtectedRoute component={Analytics} />} />
      <Route path="/goals" component={() => <ProtectedRoute component={Goals} />} />
      <Route path="/settings" component={() => <ProtectedRoute component={Settings} />} />
      <Route component={NotFound} />
    </Switch>
  );
}

function Welcome() {
  const [, setLocation] = useLocation();
  const { t } = useI18n();
  return (
    <div className="min-h-screen flex items-center justify-center p-4 text-center bg-background text-foreground">
      <div className="max-w-md w-full space-y-8">
        <div className="space-y-2">
          <h1 className="text-6xl font-bold font-serif text-primary tracking-tight">ميزان</h1>
          <p className="text-sm font-medium text-muted-foreground tracking-widest uppercase">Mizan</p>
        </div>
        <p className="text-lg text-muted-foreground leading-relaxed">{t("welcome.tagline")}</p>
        <button
          data-testid="button-get-started"
          className="w-full bg-primary text-primary-foreground text-lg font-medium px-6 py-4 rounded-xl shadow-lg hover:opacity-90 transition-opacity"
          onClick={() => {
            localStorage.setItem("mizan_seeded", "true");
            window.dispatchEvent(new Event('mizan_data_change'));
            setLocation("/");
          }}
        >
          {t("welcome.cta")}
        </button>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="system" storageKey="mizan-theme">
        <I18nProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </I18nProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
