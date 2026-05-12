import { useMizanData, formatCurrency } from "@/lib/storage";
import { getCategoryTotals, getMonthlyTotals } from "@/lib/analytics";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ResponsiveContainer, PieChart, Pie, Cell,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";
import { format, subMonths } from "date-fns";
import { arDZ } from "date-fns/locale";

const COLORS = ['#059669', '#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#fbbf24', '#f59e0b', '#d97706'];

export default function Analytics() {
  const { expenses } = useMizanData();
  const { t, language } = useI18n();

  const currentMonth = new Date().toISOString().slice(0, 7);
  const categoryTotals = getCategoryTotals(expenses, currentMonth).map(c => ({
    ...c,
    name: t(`category.${c.name}`),
  }));

  const last4Months = Array.from({ length: 4 })
    .map((_, i) => format(subMonths(new Date(), i), 'yyyy-MM'))
    .reverse();

  const monthlyTotals = getMonthlyTotals(expenses, last4Months).map(m => ({
    ...m,
    monthLabel: language === "ar"
      ? format(new Date(m.month + '-01'), 'MMM', { locale: arDZ })
      : format(new Date(m.month + '-01'), 'MMM'),
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border rounded-lg shadow-lg p-3 text-sm">
          <p className="font-semibold mb-1">{payload[0].name || payload[0].payload.monthLabel}</p>
          <p className="text-primary">{formatCurrency(payload[0].value)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">{t("nav.analytics")}</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("analytics.category_chart")}</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {categoryTotals.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryTotals}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryTotals.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                {t("analytics.no_data")}
              </div>
            )}
          </CardContent>
          {categoryTotals.length > 0 && (
            <div className="px-6 pb-6 grid grid-cols-2 gap-2 text-sm">
              {categoryTotals.map((c, i) => (
                <div key={c.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="truncate">{c.name}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("analytics.monthly_chart")}</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTotals} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="monthLabel" tickLine={false} axisLine={false} />
                <YAxis tickFormatter={(val) => `${val / 1000}k`} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted))' }} />
                <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
