import { createContext, useContext, useEffect, useState, ReactNode } from "react";

type Language = "en" | "fr" | "ar";

interface Translations {
  [key: string]: string;
}

const en: Translations = {
  "app.title": "Mizan",
  "nav.dashboard": "Dashboard",
  "nav.expenses": "Expenses",
  "nav.analytics": "Analytics",
  "nav.goals": "Goals",
  "nav.settings": "Settings",
  "dashboard.balance": "Current Balance",
  "dashboard.income": "Monthly Income",
  "dashboard.spent": "Total Spent",
  "dashboard.remaining": "Remaining",
  "dashboard.add_expense": "Add Expense",
  "dashboard.recent_activity": "Recent Activity",
  "dashboard.score": "Financial Score",
  "score.excellent": "Excellent",
  "score.good": "Good",
  "score.warning": "Warning",
  "score.dangerous": "Dangerous",
};

const fr: Translations = {
  "app.title": "Mizan",
  "nav.dashboard": "Tableau de bord",
  "nav.expenses": "Dépenses",
  "nav.analytics": "Analytique",
  "nav.goals": "Objectifs",
  "nav.settings": "Paramètres",
  "dashboard.balance": "Solde Actuel",
  "dashboard.income": "Revenu Mensuel",
  "dashboard.spent": "Total Dépensé",
  "dashboard.remaining": "Restant",
  "dashboard.add_expense": "Ajouter Dépense",
  "dashboard.recent_activity": "Activité Récente",
  "dashboard.score": "Score Financier",
  "score.excellent": "Excellent",
  "score.good": "Bon",
  "score.warning": "Avertissement",
  "score.dangerous": "Dangereux",
};

const ar: Translations = {
  "app.title": "ميزان",
  "nav.dashboard": "لوحة القيادة",
  "nav.expenses": "المصاريف",
  "nav.analytics": "التحليلات",
  "nav.goals": "الأهداف",
  "nav.settings": "الإعدادات",
  "dashboard.balance": "الرصيد الحالي",
  "dashboard.income": "الدخل الشهري",
  "dashboard.spent": "إجمالي المصروفات",
  "dashboard.remaining": "المتبقي",
  "dashboard.add_expense": "إضافة مصروف",
  "dashboard.recent_activity": "النشاط الأخير",
  "dashboard.score": "التقييم المالي",
  "score.excellent": "ممتاز",
  "score.good": "جيد",
  "score.warning": "تحذير",
  "score.dangerous": "خطير",
};

const dictionaries: Record<Language, Translations> = { en, fr, ar };

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem("mizan_lang") as Language) || "en";
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("mizan_lang", lang);
  };

  useEffect(() => {
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = language;
  }, [language]);

  const t = (key: string) => {
    return dictionaries[language][key] || key;
  };

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useI18n must be used within I18nProvider");
  return context;
};