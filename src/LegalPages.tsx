import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  ShieldCheck,
  FileText,
  Mail,
  ArrowLeft,
  ExternalLink,
} from "lucide-react";
import "./LegalPages.css";

type Language = "EN" | "RU" | "ET";
type Page = "privacy" | "terms" | "contact" | null;

const content = {
  EN: {
    privacy: "Privacy Policy",
    terms: "Terms of Use",
    contact: "Contact",
    back: "Back to NETORA",
    updated: "Last updated: 15 December 2026",
    privacyIntro:
      "This Privacy Policy explains how NETORA handles information when you use the website.",
    privacySections: [
      {
        title: "1. Speed test data",
        text: "NETORA uses Cloudflare Speed Test to measure internet performance, including download speed, upload speed, latency and jitter. These measurements require network requests to Cloudflare infrastructure. Cloudflare may process technical information such as your IP address as part of providing the service.",
      },
      {
        title: "2. IP address and network information",
        text: "NETORA uses the ipwho.is service to retrieve information about your public IP address, internet provider and approximate location. Your IP address is hidden on the NETORA interface by default. Hiding it visually does not prevent the browser or third-party services from processing it during network requests.",
      },
      {
        title: "3. Local preferences",
        text: "NETORA stores selected preferences in your browser's localStorage. These include theme (netora-theme), language (netora-language) and speed unit (netora-unit). This information is stored locally in your browser to remember your settings.",
      },
      {
        title: "4. Third-party services",
        text: "NETORA relies on third-party services, including Cloudflare and ipwho.is. Their services may process technical information under their own privacy policies. Please review their policies for further details.",
      },
      {
        title: "5. Advertising",
        text: "NETORA currently displays advertising placeholders. These are not live advertisements. If advertising services such as Google AdSense are introduced, this policy will be updated to explain relevant data processing, cookies and advertising technologies.",
      },
      {
        title: "6. Changes",
        text: "This policy may be updated as NETORA develops. The latest version will be published on this page.",
      },
    ],
    termsIntro:
      "By using NETORA, you agree to the following terms.",
    termsSections: [
      {
        title: "1. Purpose of the service",
        text: "NETORA is an informational tool designed to help users estimate their internet connection performance. It is not a telecommunications provider or a guarantee of internet service quality.",
      },
      {
        title: "2. Accuracy of results",
        text: "All speed test results are estimates. Actual performance may vary depending on your device, Wi-Fi signal, router, internet provider, network congestion, routing and test server conditions.",
      },
      {
        title: "3. Use of the website",
        text: "You agree not to use NETORA for unlawful purposes, automated abuse, attempts to disrupt the service or activities that interfere with its normal operation.",
      },
      {
        title: "4. No warranty",
        text: "NETORA is provided on an \"as is\" and \"as available\" basis. We do not guarantee uninterrupted availability, error-free operation or the accuracy of every measurement.",
      },
      {
        title: "5. Internet costs",
        text: "You are responsible for your own internet connection, data usage and any fees charged by your internet provider when using NETORA.",
      },
      {
        title: "6. Changes to these terms",
        text: "These terms may be updated from time to time. Continued use of NETORA after changes are published means you accept the updated terms.",
      },
    ],
    contactTitle: "Get in touch",
    contactText:
      "For questions, suggestions, bug reports or other enquiries about NETORA, contact us by email.",
    emailLabel: "Email address",
    emailButton: "Send an email",
    footer: "NETORA — Internet Speed Test",
  },
  RU: {
    privacy: "Политика конфиденциальности",
    terms: "Условия использования",
    contact: "Контакты",
    back: "Вернуться в NETORA",
    updated: "Последнее обновление: 15 декабря 2026",
    privacyIntro:
      "Эта политика объясняет, как NETORA обрабатывает информацию при использовании сайта.",
    privacySections: [
      {
        title: "1. Данные тестирования скорости",
        text: "NETORA использует Cloudflare Speed Test для измерения скорости загрузки и отдачи, задержки (ping) и jitter. Для измерений выполняются сетевые запросы к инфраструктуре Cloudflare. Cloudflare может обрабатывать техническую информацию, включая IP-адрес, в рамках предоставления сервиса.",
      },
      {
        title: "2. IP-адрес и информация о сети",
        text: "NETORA использует сервис ipwho.is для получения информации о публичном IP-адресе, интернет-провайдере и примерном местоположении. По умолчанию IP-адрес скрыт в интерфейсе NETORA. Скрытие на экране не означает, что браузер или сторонние сервисы не обрабатывают его при сетевых запросах.",
      },
      {
        title: "3. Локальные настройки",
        text: "NETORA сохраняет выбранные настройки в localStorage браузера: тему (netora-theme), язык (netora-language) и единицы измерения скорости (netora-unit). Эти данные хранятся локально в браузере, чтобы запоминать ваши настройки.",
      },
      {
        title: "4. Сторонние сервисы",
        text: "NETORA использует сторонние сервисы, включая Cloudflare и ipwho.is. Они могут обрабатывать техническую информацию в соответствии со своими политиками конфиденциальности. Ознакомьтесь с их политиками для получения подробностей.",
      },
      {
        title: "5. Реклама",
        text: "В настоящее время NETORA отображает заглушки рекламных блоков. Это не настоящая реклама. Если будут подключены рекламные сервисы, например Google AdSense, политика будет обновлена с описанием обработки данных, cookies и рекламных технологий.",
      },
      {
        title: "6. Изменения",
        text: "Политика может обновляться по мере развития NETORA. Актуальная версия будет опубликована на этой странице.",
      },
    ],
    termsIntro: "Используя NETORA, вы соглашаетесь со следующими условиями.",
    termsSections: [
      {
        title: "1. Назначение сервиса",
        text: "NETORA — информационный инструмент, предназначенный для примерной оценки производительности интернет-соединения. Сервис не является интернет-провайдером и не гарантирует качество интернет-услуг.",
      },
      {
        title: "2. Точность результатов",
        text: "Все результаты тестирования являются приблизительными. Реальная производительность зависит от устройства, сигнала Wi-Fi, роутера, провайдера, нагрузки на сеть, маршрутизации и состояния тестового сервера.",
      },
      {
        title: "3. Использование сайта",
        text: "Запрещается использовать NETORA для незаконных целей, автоматизированных злоупотреблений, попыток нарушить работу сервиса или действий, мешающих его нормальному функционированию.",
      },
      {
        title: "4. Отсутствие гарантий",
        text: "NETORA предоставляется на условиях «как есть» и «по мере доступности». Мы не гарантируем бесперебойную работу, отсутствие ошибок или абсолютную точность каждого измерения.",
      },
      {
        title: "5. Расходы на интернет",
        text: "Пользователь самостоятельно отвечает за своё интернет-соединение, использование трафика и возможные платежи своему интернет-провайдеру.",
      },
      {
        title: "6. Изменение условий",
        text: "Условия могут периодически обновляться. Продолжение использования NETORA после публикации изменений означает согласие с обновлёнными условиями.",
      },
    ],
    contactTitle: "Свяжитесь с нами",
    contactText:
      "По вопросам, предложениям, сообщениям об ошибках и другим обращениям, связанным с NETORA, напишите нам на электронную почту.",
    emailLabel: "Электронная почта",
    emailButton: "Написать письмо",
    footer: "NETORA — Тест скорости интернета",
  },
  ET: {
    privacy: "Privaatsuspoliitika",
    terms: "Kasutustingimused",
    contact: "Kontakt",
    back: "Tagasi NETORA-sse",
    updated: "Viimati uuendatud: 15. detsember 2026",
    privacyIntro:
      "See privaatsuspoliitika selgitab, kuidas NETORA töötleb teavet veebisaidi kasutamisel.",
    privacySections: [
      {
        title: "1. Kiirustesti andmed",
        text: "NETORA kasutab Cloudflare Speed Test teenust allalaadimiskiiruse, üleslaadimiskiiruse, latentsuse ja jitteri mõõtmiseks. Mõõtmised nõuavad võrgupäringuid Cloudflare'i infrastruktuuri. Cloudflare võib teenuse osutamiseks töödelda tehnilist teavet, sealhulgas IP-aadressi.",
      },
      {
        title: "2. IP-aadress ja võrguteave",
        text: "NETORA kasutab ipwho.is teenust avaliku IP-aadressi, internetiteenuse pakkuja ja ligikaudse asukoha teabe saamiseks. IP-aadress on NETORA kasutajaliideses vaikimisi peidetud. Selle peitmine ekraanil ei takista brauseril ega kolmandate osapoolte teenustel seda võrgupäringute ajal töötlemast.",
      },
      {
        title: "3. Kohalikud eelistused",
        text: "NETORA salvestab valitud eelistused brauseri localStorage'i: teema (netora-theme), keel (netora-language) ja kiiruse ühik (netora-unit). Neid andmeid hoitakse kohalikult brauseris, et sinu seadeid meeles pidada.",
      },
      {
        title: "4. Kolmandate osapoolte teenused",
        text: "NETORA kasutab kolmandate osapoolte teenuseid, sealhulgas Cloudflare'i ja ipwho.is-i. Need võivad töödelda tehnilist teavet vastavalt oma privaatsuspoliitikatele.",
      },
      {
        title: "5. Reklaam",
        text: "Praegu kuvab NETORA reklaamiplokkide kohatäitjaid. Need ei ole päris reklaamid. Kui lisatakse reklaamiteenused, näiteks Google AdSense, uuendatakse seda poliitikat andmetöötluse, küpsiste ja reklaamitehnoloogiate selgitamiseks.",
      },
      {
        title: "6. Muudatused",
        text: "Seda poliitikat võidakse NETORA arenedes uuendada. Kehtiv versioon avaldatakse sellel lehel.",
      },
    ],
    termsIntro: "NETORA kasutamisel nõustud järgmiste tingimustega.",
    termsSections: [
      {
        title: "1. Teenuse eesmärk",
        text: "NETORA on teabeteenus, mis aitab hinnata internetiühenduse jõudlust. See ei ole internetiteenuse pakkuja ega taga internetiteenuse kvaliteeti.",
      },
      {
        title: "2. Tulemuste täpsus",
        text: "Kõik kiirustesti tulemused on hinnangulised. Tegelik jõudlus sõltub seadmest, Wi-Fi signaalist, ruuterist, teenusepakkujast, võrgu koormusest, marsruutimisest ja testserveri tingimustest.",
      },
      {
        title: "3. Veebisaidi kasutamine",
        text: "NETORA kasutamine ebaseaduslikel eesmärkidel, automatiseeritud kuritarvitamiseks või teenuse tavapärase töö häirimiseks on keelatud.",
      },
      {
        title: "4. Garantiide puudumine",
        text: "NETORA pakutakse põhimõttel „nagu on” ja „vastavalt saadavusele”. Me ei taga katkestusteta tööd, vigadeta toimimist ega iga mõõtmise absoluutset täpsust.",
      },
      {
        title: "5. Internetikulud",
        text: "Kasutaja vastutab oma internetiühenduse, andmekasutuse ja internetiteenuse pakkuja võimalike tasude eest.",
      },
      {
        title: "6. Tingimuste muudatused",
        text: "Neid tingimusi võidakse aeg-ajalt uuendada. NETORA kasutamise jätkamine pärast muudatuste avaldamist tähendab uuendatud tingimustega nõustumist.",
      },
    ],
    contactTitle: "Võta ühendust",
    contactText:
      "NETORA-ga seotud küsimuste, ettepanekute või veateadete korral kirjuta meile e-posti teel.",
    emailLabel: "E-posti aadress",
    emailButton: "Saada e-kiri",
    footer: "NETORA — Interneti kiirustest",
  },
};

export default function LegalPages() {
  const [page, setPage] = useState<Page>(null);
  const [language, setLanguage] = useState<Language>("EN");
  const [dark, setDark] = useState(false);
  const [footer, setFooter] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const readPage = () => {
      const hash = window.location.hash.replace("#", "").toLowerCase();

      if (hash === "privacy" || hash === "terms" || hash === "contact") {
        setPage(hash);
      } else {
        setPage(null);
      }
    };

    readPage();
    window.addEventListener("hashchange", readPage);

    return () => window.removeEventListener("hashchange", readPage);
  }, []);

  useEffect(() => {
    const readLanguage = () => {
      const select = document.querySelector<HTMLSelectElement>(
        ".language-select",
      );

      const value = select?.value?.toUpperCase();

      if (value === "EN" || value === "RU" || value === "ET") {
        setLanguage(value);
      }
    };

    readLanguage();

    document.addEventListener("change", readLanguage);

    return () => document.removeEventListener("change", readLanguage);
  }, []);

  useEffect(() => {
    const app = document.querySelector<HTMLElement>(".app");

    const updateTheme = () => {
      setDark(app?.classList.contains("dark") ?? false);
    };

    updateTheme();

    if (!app) return;

    const observer = new MutationObserver(updateTheme);
    observer.observe(app, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const findFooter = () => {
      setFooter(document.querySelector<HTMLElement>(".footer"));
    };

    findFooter();

    const observer = new MutationObserver(findFooter);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => observer.disconnect();
  }, []);

  if (typeof document === "undefined") return null;

  const t = content[language];

  const footerLinks = (
    <nav className="legal-footer-links" aria-label="Legal information">
      <a href="#privacy">{t.privacy}</a>
      <a href="#terms">{t.terms}</a>
      <a href="#contact">{t.contact}</a>
    </nav>
  );

  const overlay = page ? (
    <div className={`app ${dark ? "dark" : ""} netora-legal-shell`}>
      <header className="legal-header">
        <a className="legal-brand" href="#top">
          <span className="legal-brand-icon">
            <ShieldCheck size={19} />
          </span>
          NETORA<span>.</span>
        </a>

        <div className="legal-header-actions">
          <select
            className="legal-language"
            aria-label="Language"
            value={language}
            onChange={(event) =>
              setLanguage(event.target.value as Language)
            }
          >
            <option value="EN">EN</option>
            <option value="RU">RU</option>
            <option value="ET">ET</option>
          </select>

          <a className="legal-back" href="#top">
            <ArrowLeft size={16} />
            {t.back}
          </a>
        </div>
      </header>

      <main className="legal-main">
        {page === "privacy" && (
          <>
            <div className="legal-heading">
              <ShieldCheck size={25} />
              <div>
                <h1>{t.privacy}</h1>
                <p>{t.updated}</p>
              </div>
            </div>

            <div className="legal-content">
              <p>{t.privacyIntro}</p>

              {t.privacySections.map((section) => (
                <section className="legal-section" key={section.title}>
                  <h2>{section.title}</h2>
                  <p>{section.text}</p>
                </section>
              ))}
            </div>
          </>
        )}

        {page === "terms" && (
          <>
            <div className="legal-heading">
              <FileText size={25} />
              <div>
                <h1>{t.terms}</h1>
                <p>{t.updated}</p>
              </div>
            </div>

            <div className="legal-content">
              <p>{t.termsIntro}</p>

              {t.termsSections.map((section) => (
                <section className="legal-section" key={section.title}>
                  <h2>{section.title}</h2>
                  <p>{section.text}</p>
                </section>
              ))}
            </div>
          </>
        )}

        {page === "contact" && (
          <>
            <div className="legal-heading">
              <Mail size={25} />
              <div>
                <h1>{t.contact}</h1>
                <p>{t.updated}</p>
              </div>
            </div>

            <div className="legal-content">
              <section className="legal-section">
                <h2>{t.contactTitle}</h2>
                <p>{t.contactText}</p>

                <div className="legal-email-card">
                  <span>{t.emailLabel}</span>
                  <strong>netoraspeedtest@gmail.com</strong>
                  <a
                    className="legal-email-button"
                    href="mailto:netoraspeedtest@gmail.com"
                  >
                    <Mail size={17} />
                    {t.emailButton}
                    <ExternalLink size={15} />
                  </a>
                </div>
              </section>
            </div>
          </>
        )}

        <a className="legal-bottom-back" href="#top">
          <ArrowLeft size={16} />
          {t.back}
        </a>
      </main>

      <footer className="legal-page-footer">{t.footer} · © 2026</footer>
    </div>
  ) : null;

  return (
    <>
      {footer && createPortal(footerLinks, footer)}
      {overlay && createPortal(overlay, document.body)}
    </>
  );
}