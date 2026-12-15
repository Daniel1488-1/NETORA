
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Crown,
  X,
  Check,
  ArrowLeft,
  ShieldCheck,
  Activity,
  Zap,
  Star,
} from "lucide-react";
import "./Premium.css";

type Language = "en" | "ru" | "et";

const content = {
  en: {
    premium: "PREMIUM MEMBERSHIP",
    title: "Unlock the full power of NETORA",
    subtitle: "Take control of your internet connection with advanced tools, detailed analytics and powerful insights.",
    monthly: "Monthly",
    yearly: "Yearly",
    free: "Free",
    premiumPlan: "Premium",
    freeDescription: "Everything you need to test your connection.",
    premiumDescription: "Advanced tools for complete internet control.",
    month: "/ month",
    year: "/ year",
    trial: "7-day free trial",
    recommended: "BEST VALUE",
    freeFeatures: [
      "Internet speed tests",
      "Basic connection information",
      "Standard diagnostics",
    ],
    features: [
      "Unlimited test history",
      "Advanced connection analytics",
      "Detailed performance charts",
      "PDF test reports",
      "Extended network diagnostics",
      "Multiple device support",
    ],
    currentPlan: "Your current plan",
    start: "Start free trial",
    soon: "Coming soon",
    back: "Back to NETORA",
    secure: "Your connection and data remain private",
    note: "Premium is currently a preview. Accounts, subscriptions and payments are not connected yet.",
  },
  ru: {
    premium: "ПРЕМИУМ-ПОДПИСКА",
    title: "Открой все возможности NETORA",
    subtitle: "Полный контроль над интернетом с расширенными инструментами, подробной аналитикой и полезной статистикой.",
    monthly: "Месяц",
    yearly: "Год",
    free: "Бесплатный",
    premiumPlan: "Premium",
    freeDescription: "Всё необходимое для проверки соединения.",
    premiumDescription: "Расширенные инструменты для полного контроля интернета.",
    month: "/ месяц",
    year: "/ год",
    trial: "7 дней бесплатно",
    recommended: "ВЫГОДНЕЕ",
    freeFeatures: [
      "Тестирование скорости интернета",
      "Основная информация о соединении",
      "Стандартная диагностика",
    ],
    features: [
      "Неограниченная история тестов",
      "Расширенная аналитика соединения",
      "Подробные графики производительности",
      "PDF-отчёты о тестах",
      "Расширенная диагностика сети",
      "Поддержка нескольких устройств",
    ],
    currentPlan: "Текущий тариф",
    start: "Начать бесплатный период",
    soon: "Скоро",
    back: "Вернуться в NETORA",
    secure: "Ваше соединение и данные остаются конфиденциальными",
    note: "Сейчас это только предварительный интерфейс. Аккаунты, подписки и платежи ещё не подключены.",
  },
  et: {
    premium: "PREMIUM TELLIMUS",
    title: "Ava NETORA kõik võimalused",
    subtitle: "Täielik kontroll internetiühenduse üle täiustatud tööriistade ja üksikasjaliku analüütikaga.",
    monthly: "Kuu",
    yearly: "Aasta",
    free: "Tasuta",
    premiumPlan: "Premium",
    freeDescription: "Kõik vajalik ühenduse testimiseks.",
    premiumDescription: "Täiustatud tööriistad interneti täielikuks kontrollimiseks.",
    month: "/ kuu",
    year: "/ aasta",
    trial: "7 päeva tasuta",
    recommended: "PARIM VALIK",
    freeFeatures: [
      "Interneti kiiruse testid",
      "Ühenduse põhiteave",
      "Tavaline diagnostika",
    ],
    features: [
      "Piiramatu testide ajalugu",
      "Täpsem ühenduse analüüs",
      "Üksikasjalikud jõudlusgraafikud",
      "PDF-testid",
      "Laiendatud võrgudiagnostika",
      "Mitme seadme tugi",
    ],
    currentPlan: "Sinu praegune pakett",
    start: "Alusta tasuta perioodi",
    soon: "Peagi",
    back: "Tagasi NETORA-sse",
    secure: "Sinu ühendus ja andmed jäävad privaatseks",
    note: "See on praegu eelvaade. Kontod, tellimused ja maksed pole veel ühendatud.",
  },
};

export default function PremiumLayer() {
  const [open, setOpen] = useState(false);
  const [yearly, setYearly] = useState(false);
  const [language, setLanguage] = useState<Language>("en");

  useEffect(() => {
    const saved = localStorage.getItem("netora-language");

    if (saved === "ru" || saved === "et" || saved === "en") {
      setLanguage(saved);
    }
  }, []);

  useEffect(() => {
    const host = document.querySelector<HTMLElement>(".nav-actions");

    if (!host) return;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "premium-nav-button";
    button.innerHTML = '<span>♛</span> Premium';

    const openPremium = () => setOpen(true);
    button.addEventListener("click", openPremium);
    host.appendChild(button);

    return () => {
      button.removeEventListener("click", openPremium);
      button.remove();
    };
  }, []);

  useEffect(() => {
    const updateLanguage = () => {
      const saved = localStorage.getItem("netora-language");

      if (saved === "ru" || saved === "et" || saved === "en") {
        setLanguage(saved);
      }
    };

    window.addEventListener("storage", updateLanguage);

    return () => window.removeEventListener("storage", updateLanguage);
  }, []);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const t = content[language];

  if (!open) return null;

  return createPortal(
    <div className="premium-overlay">
      <div className="premium-page">
        <header className="premium-header">
          <div className="premium-brand">
            <span className="premium-brand-icon">
              <Activity size={19} />
            </span>
            NETORA<span>.</span>
          </div>

          <button
            className="premium-close"
            onClick={() => setOpen(false)}
            aria-label="Close"
          >
            <X size={21} />
          </button>
        </header>

        <main className="premium-main">
          <section className="premium-hero">
            <div className="premium-badge">
              <Crown size={15} />
              {t.premium}
              <span>PRO</span>
            </div>

            <h1>{t.title}</h1>
            <p>{t.subtitle}</p>
          </section>

          <div className="premium-trial">
            <div className="premium-trial-icon">
              <ShieldCheck size={23} />
            </div>
            <div>
              <strong>{t.trial}</strong>
              <p>{t.note}</p>
            </div>
          </div>

          <section className="premium-pricing">
            <div className="premium-pricing-heading">
              <div>
                <span className="premium-section-label">NETORA PLANS</span>
                <h2>Choose your plan</h2>
              </div>

              <div className="premium-period-switch">
                <button
                  className={!yearly ? "active" : ""}
                  onClick={() => setYearly(false)}
                >
                  {t.monthly}
                </button>
                <button
                  className={yearly ? "active" : ""}
                  onClick={() => setYearly(true)}
                >
                  {t.yearly}
                </button>
              </div>
            </div>

            <div className="premium-plans">
              <article className="premium-plan">
                <div className="premium-plan-top">
                  <div className="premium-plan-icon">
                    <Zap size={20} />
                  </div>
                  <span className="premium-plan-name">{t.free}</span>
                </div>

                <div className="premium-price">
                  <strong>€0</strong>
                  <span>/ forever</span>
                </div>

                <p className="premium-plan-description">
                  {t.freeDescription}
                </p>

                <div className="premium-feature-list">
                  {t.freeFeatures.map((feature) => (
                    <div className="premium-feature" key={feature}>
                      <Check size={17} />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                <button
                  className="premium-free-button"
                  onClick={() => setOpen(false)}
                >
                  {t.currentPlan}
                </button>
              </article>

              <article className="premium-plan premium-plan-highlight">
                <div className="premium-recommended">
                  <Star size={12} />
                  {t.recommended}
                </div>

                <div className="premium-plan-top">
                  <div className="premium-plan-icon premium-crown-icon">
                    <Crown size={20} />
                  </div>
                  <span className="premium-plan-name">{t.premiumPlan}</span>
                </div>

                <div className="premium-price">
                  <strong>{yearly ? "€24.99" : "€2.99"}</strong>
                  <span>{yearly ? t.year : t.month}</span>
                </div>

                <p className="premium-plan-description">
                  {t.premiumDescription}
                </p>

                <div className="premium-feature-list">
                  {t.features.map((feature) => (
                    <div className="premium-feature" key={feature}>
                      <Check size={17} />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                <button
                  className="premium-trial-button"
                  onClick={() => alert(t.soon)}
                >
                  <Crown size={17} />
                  {t.start}
                </button>
              </article>
            </div>
          </section>

          <div className="premium-demo-notice">
            <ShieldCheck size={19} />
            <p>{t.note}</p>
          </div>

          <div className="premium-security">
            <ShieldCheck size={16} />
            {t.secure}
          </div>

          <button
            className="premium-back-button"
            onClick={() => setOpen(false)}
          >
            <ArrowLeft size={16} />
            {t.back}
          </button>
        </main>
      </div>
    </div>,
    document.body
  );
}
