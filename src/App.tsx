
import { useEffect, useRef, useState } from "react";
import SpeedTest from "@cloudflare/speedtest";
import {
  Activity, ArrowDown, ArrowUp, Globe2, Gauge, Radio, Zap, MapPin,
  Wifi, CheckCircle2, RotateCcw, Gamepad2, Video, MonitorPlay, Phone,
  Server, Network, ShieldCheck, Eye, EyeOff, Moon, Sun, Settings,
  Info, Signal, Clock3, GaugeCircle, Copy, ExternalLink,
} from "lucide-react";
import "./App.css";

type Metrics = {
  download: number | null;
  upload: number | null;
  ping: number | null;
  jitter: number | null;
  downloadPing: number | null;
  uploadPing: number | null;
};

type ResultsReader = {
  getDownloadBandwidth: () => number | null | undefined;
  getUploadBandwidth: () => number | null | undefined;
  getUnloadedLatency: () => number | null | undefined;
  getUnloadedJitter: () => number | null | undefined;
  getDownLoadedLatency?: () => number | null | undefined;
  getUpLoadedLatency?: () => number | null | undefined;
};

type NetworkInfo = {
  ip: string;
  isp: string;
  location: string;
  connectionType: string;
  ipVersion: string;
};

type TestPhase = "ready" | "ping" | "download" | "upload" | "done";
type TaskType = "gaming" | "calls" | "streaming" | "video";
type Theme = "light" | "dark";
type Language = "EN" | "RU" | "ET";
type Unit = "Mbps" | "MB/s";

const emptyMetrics: Metrics = {
  download: null,
  upload: null,
  ping: null,
  jitter: null,
  downloadPing: null,
  uploadPing: null,
};

const emptyNetwork: NetworkInfo = {
  ip: "Detecting...",
  isp: "Detecting...",
  location: "Detecting...",
  connectionType: "Detecting...",
  ipVersion: "Detecting...",
};

const translations = {
  EN: {
    speedTest: "Speed test", diagnostics: "Diagnostics", network: "Network",
    about: "About", settings: "Settings", heroEyebrow: "INTERNET PERFORMANCE",
    heroTitle: "Know your", heroAccent: "speed.",
    heroDescription: "A simple way to understand your internet connection.",
    measure: "Measure your connection with NETORA.",
    yourConnection: "YOUR CONNECTION", ready: "Ready to test",
    connecting: "Connecting to test server...", measuring: "Measuring your connection...",
    completed: "Test completed", live: "LIVE TEST", downloadSpeed: "DOWNLOAD SPEED",
    testing: "TESTING...", testAgain: "TEST AGAIN", startTest: "START SPEED TEST",
    measuringReal: "Measuring real network performance",
    completedAgain: "Test completed. You can run it again.",
    pressToMeasure: "Press to measure your internet speed",
    results: "TEST RESULTS", download: "Download", upload: "Upload",
    ping: "Ping", jitter: "Jitter", quality: "CONNECTION QUALITY",
    notTested: "Not tested", qualityNotTested: "Run a speed test to see your connection quality.",
    excellent: "Excellent", good: "Good", average: "Average",
    needsImprovement: "Needs improvement",
    excellentDesc: "Your connection is performing very well.",
    goodDesc: "Your connection should handle most everyday tasks.",
    averageDesc: "Your connection may be limited for demanding tasks.",
    poorDesc: "Your connection may feel slow or unstable.",
    smartDiagnostics: "SMART DIAGNOSTICS",
    diagnosticsTitle: "How well does your internet perform?",
    diagnosticsDesc: "Check whether your connection is suitable for different online activities.",
    gaming: "Online gaming", gamingSub: "Latency and stability",
    calls: "Video calls", callsSub: "Download and upload",
    streaming: "Streaming", streamingSub: "Download speed",
    video: "Video downloads", videoSub: "Download capacity",
    assessment: "ACTIVITY ASSESSMENT", waiting: "Waiting for test",
    waitingDesc: "Complete a speed test to get your assessment.",
    mayBeLimited: "May be limited", limited: "Limited",
    gamingExcellent: "Low latency and stable connection for online games.",
    gamingGood: "Suitable for many online games.",
    gamingLimited: "High latency or jitter may affect online gameplay.",
    callsExcellent: "Your connection looks suitable for video calls.",
    callsGood: "Most standard video calls should work.",
    callsLimited: "Video calls may experience quality issues.",
    streamingExcellent: "Good download capacity for high-resolution streaming.",
    streamingGood: "Suitable for many HD streaming services.",
    streamingAverage: "Lower video quality may be needed.",
    streamingLimited: "Your download speed may be too low for smooth streaming.",
    videoExcellent: "Good download capacity for large video files.",
    videoGood: "Suitable for many everyday video downloads.",
    videoLimited: "Large video files may take longer to download.",
    approximateNote: "These are approximate assessments based on measured speeds and latency. Actual performance also depends on the service and its requirements.",
    networkInfo: "NETWORK INFORMATION", networkTitle: "Your connection details.",
    networkDesc: "Information detected using your public IP address and browser.",
    publicIp: "Public IP address", provider: "Internet provider",
    location: "Approximate location", connectionType: "Connection type",
    ipVersion: "IP version", testServer: "TEST SERVER",
    cloudflare: "Cloudflare global network",
    serverDescription: "Cloudflare automatically routes the test to an available nearby network location. Manual server selection is not supported by this test engine.",
    automatic: "Automatic", fast: "Fast", accurate: "Accurate", simple: "Simple",
    fastDesc: "Simple testing experience", accurateDesc: "Real connection measurements",
    simpleDesc: "Everything in one place",
    privacy: "Speed measurements use Cloudflare's network. Provider, public IP and approximate location are detected through ipwho.is. Your IP address is hidden on screen by default. Connection type depends on browser support.",
    created: "Created by Bestygen Squad", settingsTitle: "NETORA settings",
    appearance: "Appearance", light: "Light", dark: "Dark",
    language: "Language", speedUnits: "Speed units",
    detailed: "DETAILED STATISTICS", detailedTitle: "A closer look at your connection.",
    detailedDesc: "Additional latency measurements collected during the test.",
    downloadLatency: "Download latency", uploadLatency: "Upload latency",
    packetLoss: "Packet loss", notAvailable: "Not available",
    notMeasured: "Not measured by this test engine",
    aboutTitle: "About NETORA", aboutSubtitle: "Understand your internet. Make better decisions.",
    aboutText: "NETORA is a simple internet speed testing tool designed to help you understand your connection performance.",
    howTitle: "How the test works", howText: "NETORA uses Cloudflare's global network to measure download speed, upload speed, latency and jitter. Results can vary depending on your device, Wi-Fi signal, network traffic and test server routing.",
    privacyTitle: "Privacy and data", privacyText: "Your public IP address and approximate location are used to identify your internet provider and connection region. The IP address is hidden in the interface by default. Speed measurements are processed using Cloudflare's testing network.",
    teamTitle: "Created by", teamText: "Bestygen Squad",
    backToTest: "Back to speed test", copied: "Copied",
    showIp: "Show IP address", hideIp: "Hide IP address",
    browserUnknown: "Not reported by browser", unavailable: "Unavailable",
    providerUnknown: "Unknown provider", locationUnknown: "Unknown location",
    testFailed: "Test failed", startError: "Could not start the speed test. Please try again.",
    adLabel: "ADVERTISEMENT", adPlaceholder: "Advertisement space",
    privacyLink: "Privacy Policy", termsLink: "Terms of Use", contactLink: "Contact",
  },
  RU: {
    speedTest: "Тест скорости", diagnostics: "Диагностика", network: "Сеть",
    about: "О проекте", settings: "Настройки", heroEyebrow: "ПРОИЗВОДИТЕЛЬНОСТЬ ИНТЕРНЕТА",
    heroTitle: "Узнай свою", heroAccent: "скорость.",
    heroDescription: "Простой способ проверить качество интернет-соединения.",
    measure: "Измерь своё соединение с NETORA.",
    yourConnection: "ВАШЕ СОЕДИНЕНИЕ", ready: "Готов к тестированию",
    connecting: "Подключение к тестовому серверу...", measuring: "Измерение соединения...",
    completed: "Тест завершён", live: "ТЕСТ В РЕАЛЬНОМ ВРЕМЕНИ", downloadSpeed: "СКОРОСТЬ ЗАГРУЗКИ",
    testing: "ТЕСТИРОВАНИЕ...", testAgain: "ПОВТОРИТЬ ТЕСТ", startTest: "НАЧАТЬ ТЕСТ",
    measuringReal: "Измеряем реальную производительность сети",
    completedAgain: "Тест завершён. Можно запустить снова.",
    pressToMeasure: "Нажми, чтобы измерить скорость интернета",
    results: "РЕЗУЛЬТАТЫ ТЕСТА", download: "Загрузка", upload: "Отдача",
    ping: "Пинг", jitter: "Джиттер", quality: "КАЧЕСТВО СОЕДИНЕНИЯ",
    notTested: "Не проверено", qualityNotTested: "Запусти тест, чтобы узнать качество соединения.",
    excellent: "Отличное", good: "Хорошее", average: "Среднее",
    needsImprovement: "Требует улучшения",
    excellentDesc: "Соединение работает очень хорошо.",
    goodDesc: "Соединение подходит для большинства повседневных задач.",
    averageDesc: "Для требовательных задач скорости может быть недостаточно.",
    poorDesc: "Соединение может работать медленно или нестабильно.",
    smartDiagnostics: "УМНАЯ ДИАГНОСТИКА",
    diagnosticsTitle: "Для чего подходит твой интернет?",
    diagnosticsDesc: "Проверь, насколько соединение подходит для разных задач.",
    gaming: "Онлайн-игры", gamingSub: "Задержка и стабильность",
    calls: "Видеозвонки", callsSub: "Загрузка и отдача",
    streaming: "Стриминг", streamingSub: "Скорость загрузки",
    video: "Скачивание видео", videoSub: "Скорость загрузки файлов",
    assessment: "ОЦЕНКА ДЛЯ ЗАДАЧИ", waiting: "Ожидание теста",
    waitingDesc: "Заверши тест скорости, чтобы получить оценку.",
    mayBeLimited: "Могут быть проблемы", limited: "Ограничено",
    gamingExcellent: "Низкая задержка и стабильное соединение для онлайн-игр.",
    gamingGood: "Подходит для многих онлайн-игр.",
    gamingLimited: "Высокий пинг или джиттер могут мешать игре.",
    callsExcellent: "Соединение подходит для видеозвонков.",
    callsGood: "Большинство обычных видеозвонков должны работать нормально.",
    callsLimited: "Во время видеозвонков возможны проблемы с качеством.",
    streamingExcellent: "Хорошая скорость для потокового видео высокого качества.",
    streamingGood: "Подходит для многих HD-сервисов.",
    streamingAverage: "Возможно, придётся снизить качество видео.",
    streamingLimited: "Скорости загрузки может не хватить для плавного видео.",
    videoExcellent: "Хорошая скорость для скачивания больших видеофайлов.",
    videoGood: "Подходит для большинства обычных загрузок видео.",
    videoLimited: "Скачивание больших видеофайлов может занимать больше времени.",
    approximateNote: "Оценка приблизительная и основана на измеренной скорости и задержке. Реальная работа зависит также от конкретного сервиса.",
    networkInfo: "ИНФОРМАЦИЯ О СЕТИ", networkTitle: "Параметры соединения.",
    networkDesc: "Информация определяется по публичному IP и данным браузера.",
    publicIp: "Публичный IP-адрес", provider: "Интернет-провайдер",
    location: "Примерное местоположение", connectionType: "Тип соединения",
    ipVersion: "Версия IP", testServer: "ТЕСТОВЫЙ СЕРВЕР",
    cloudflare: "Глобальная сеть Cloudflare",
    serverDescription: "Cloudflare автоматически выбирает доступную ближайшую точку сети. Ручной выбор сервера этим движком не поддерживается.",
    automatic: "Автоматически", fast: "Быстрый", accurate: "Точный", simple: "Простой",
    fastDesc: "Простое тестирование", accurateDesc: "Реальные измерения соединения",
    simpleDesc: "Всё в одном месте",
    privacy: "Измерения скорости выполняются через сеть Cloudflare. Провайдер, публичный IP и примерное местоположение определяются через ipwho.is. IP скрыт на экране по умолчанию. Определение типа соединения зависит от браузера.",
    created: "Создано Bestygen Squad", settingsTitle: "Настройки NETORA",
    appearance: "Оформление", light: "Светлая", dark: "Тёмная",
    language: "Язык", speedUnits: "Единицы скорости",
    detailed: "ПОДРОБНАЯ СТАТИСТИКА", detailedTitle: "Подробнее о соединении.",
    detailedDesc: "Дополнительные показатели задержки во время теста.",
    downloadLatency: "Задержка при загрузке", uploadLatency: "Задержка при отдаче",
    packetLoss: "Потеря пакетов", notAvailable: "Нет данных",
    notMeasured: "Не измеряется этим тестовым движком",
    aboutTitle: "О NETORA", aboutSubtitle: "Понимай свой интернет. Принимай лучшие решения.",
    aboutText: "NETORA — простой инструмент для проверки скорости интернета, который помогает понять качество соединения.",
    howTitle: "Как работает тест", howText: "NETORA использует глобальную сеть Cloudflare для измерения скорости загрузки, отдачи, задержки и джиттера. Результаты могут зависеть от устройства, сигнала Wi-Fi, нагрузки сети и маршрутизации тестового сервера.",
    privacyTitle: "Конфиденциальность", privacyText: "Публичный IP и примерное местоположение используются для определения провайдера и региона. IP скрыт в интерфейсе по умолчанию. Измерения скорости выполняются через тестовую сеть Cloudflare.",
    teamTitle: "Создатель", teamText: "Bestygen Squad",
    backToTest: "Вернуться к тесту", copied: "Скопировано",
    showIp: "Показать IP", hideIp: "Скрыть IP",
    browserUnknown: "Браузер не сообщает", unavailable: "Недоступно",
    providerUnknown: "Неизвестный провайдер", locationUnknown: "Местоположение неизвестно",
    testFailed: "Ошибка теста", startError: "Не удалось запустить тест. Попробуй ещё раз.",
    adLabel: "РЕКЛАМНОЕ МЕСТО", adPlaceholder: "Здесь будет реклама",
    privacyLink: "Политика конфиденциальности", termsLink: "Условия использования", contactLink: "Контакты",
  },
  ET: {
    speedTest: "Kiirustest", diagnostics: "Diagnostika", network: "Võrk",
    about: "Teave", settings: "Seaded", heroEyebrow: "INTERNETI JÕUDLUS",
    heroTitle: "Tea oma", heroAccent: "kiirust.",
    heroDescription: "Lihtne viis internetiühenduse mõistmiseks.",
    measure: "Mõõda ühendust NETORA abil.",
    yourConnection: "SINU ÜHENDUS", ready: "Valmis testimiseks",
    connecting: "Ühenduse loomine testserveriga...", measuring: "Ühenduse mõõtmine...",
    completed: "Test lõpetatud", live: "REAALAJAS TEST", downloadSpeed: "ALLALAADIMISE KIIRUS",
    testing: "TESTIMINE...", testAgain: "TESTI UUESTI", startTest: "ALUSTA KIIRUSTESTI",
    measuringReal: "Võrgu tegeliku jõudluse mõõtmine",
    completedAgain: "Test lõpetatud. Võid uuesti proovida.",
    pressToMeasure: "Interneti kiiruse mõõtmiseks vajuta",
    results: "TESTI TULEMUSED", download: "Allalaadimine", upload: "Üleslaadimine",
    ping: "Ping", jitter: "Jitter", quality: "ÜHENDUSE KVALITEET",
    notTested: "Testimata", qualityNotTested: "Ühenduse kvaliteedi nägemiseks käivita kiirustest.",
    excellent: "Suurepärane", good: "Hea", average: "Keskmine",
    needsImprovement: "Vajab parandamist",
    excellentDesc: "Sinu ühendus töötab väga hästi.",
    goodDesc: "Ühendus sobib enamiku igapäevaste toimingute jaoks.",
    averageDesc: "Nõudlikumate toimingute jaoks võib kiirus olla piiratud.",
    poorDesc: "Ühendus võib olla aeglane või ebastabiilne.",
    smartDiagnostics: "NUTIKAS DIAGNOSTIKA",
    diagnosticsTitle: "Kui hästi sinu internet töötab?",
    diagnosticsDesc: "Kontrolli, kas ühendus sobib erinevateks veebitegevusteks.",
    gaming: "Võrgumängud", gamingSub: "Viivitus ja stabiilsus",
    calls: "Videokõned", callsSub: "Alla- ja üleslaadimine",
    streaming: "Voogedastus", streamingSub: "Allalaadimise kiirus",
    video: "Videote allalaadimine", videoSub: "Failide allalaadimise võimekus",
    assessment: "TEGEVUSE HINNANG", waiting: "Testi ootel",
    waitingDesc: "Hinnangu saamiseks lõpeta kiirustest.",
    mayBeLimited: "Võib olla piiratud", limited: "Piiratud",
    gamingExcellent: "Madal viivitus ja stabiilne ühendus võrgumängude jaoks.",
    gamingGood: "Sobib paljude võrgumängude jaoks.",
    gamingLimited: "Kõrge viivitus või jitter võib mängimist mõjutada.",
    callsExcellent: "Sinu ühendus sobib videokõnedeks.",
    callsGood: "Enamik tavalisi videokõnesid peaks toimima.",
    callsLimited: "Videokõnede kvaliteedis võib esineda probleeme.",
    streamingExcellent: "Hea allalaadimiskiirus kõrge kvaliteediga videote jaoks.",
    streamingGood: "Sobib paljude HD-voogedastusteenuste jaoks.",
    streamingAverage: "Võib olla vajalik madalam videokvaliteet.",
    streamingLimited: "Allalaadimiskiirus võib sujuvaks videoks liiga väike olla.",
    videoExcellent: "Hea kiirus suurte videofailide allalaadimiseks.",
    videoGood: "Sobib paljude igapäevaste videote allalaadimiseks.",
    videoLimited: "Suurte videofailide allalaadimine võib võtta kauem aega.",
    approximateNote: "Hinnang põhineb mõõdetud kiirusel ja viivitusel. Tegelik jõudlus sõltub ka teenusest ja selle nõuetest.",
    networkInfo: "VÕRGUINFO", networkTitle: "Sinu ühenduse andmed.",
    networkDesc: "Teave tuvastatakse avaliku IP-aadressi ja brauseri abil.",
    publicIp: "Avalik IP-aadress", provider: "Interneti-teenuse pakkuja",
    location: "Ligikaudne asukoht", connectionType: "Ühenduse tüüp",
    ipVersion: "IP versioon", testServer: "TESTSERVER",
    cloudflare: "Cloudflare'i ülemaailmne võrk",
    serverDescription: "Cloudflare suunab testi automaatselt saadaolevasse lähedalasuvasse võrgupunkti. Serveri käsitsi valimine pole toetatud.",
    automatic: "Automaatne", fast: "Kiire", accurate: "Täpne", simple: "Lihtne",
    fastDesc: "Lihtne testimiskogemus", accurateDesc: "Tegelikud ühenduse mõõtmised",
    simpleDesc: "Kõik ühes kohas",
    privacy: "Kiiruse mõõtmiseks kasutatakse Cloudflare'i võrku. Teenusepakkuja, avalik IP ja ligikaudne asukoht tuvastatakse ipwho.is abil. IP-aadress on vaikimisi peidetud. Ühenduse tüübi tuvastamine sõltub brauseri toest.",
    created: "Loonud Bestygen Squad", settingsTitle: "NETORA seaded",
    appearance: "Välimus", light: "Hele", dark: "Tume",
    language: "Keel", speedUnits: "Kiiruse ühikud",
    detailed: "ÜKSIKASJALIK STATISTIKA", detailedTitle: "Vaata ühendust lähemalt.",
    detailedDesc: "Täiendavad viivituse mõõtmised testi ajal.",
    downloadLatency: "Allalaadimise viivitus", uploadLatency: "Üleslaadimise viivitus",
    packetLoss: "Pakettide kadu", notAvailable: "Pole saadaval",
    notMeasured: "See testimootor ei mõõda seda",
    aboutTitle: "NETORA kohta", aboutSubtitle: "Mõista oma internetti. Tee paremaid otsuseid.",
    aboutText: "NETORA on lihtne interneti kiiruse testimise tööriist, mis aitab mõista ühenduse jõudlust.",
    howTitle: "Kuidas test töötab", howText: "NETORA kasutab Cloudflare'i ülemaailmset võrku allalaadimiskiiruse, üleslaadimiskiiruse, viivituse ja jitteri mõõtmiseks. Tulemused sõltuvad seadmest, Wi-Fi signaalist, võrgukoormusest ja serveri marsruutimisest.",
    privacyTitle: "Privaatsus ja andmed", privacyText: "Avalikku IP-aadressi ja ligikaudset asukohta kasutatakse internetiteenuse pakkuja ning piirkonna tuvastamiseks. IP on vaikimisi peidetud. Kiiruse mõõtmine toimub Cloudflare'i testvõrgu kaudu.",
    teamTitle: "Loonud", teamText: "Bestygen Squad",
    backToTest: "Tagasi kiirustesti juurde", copied: "Kopeeritud",
    showIp: "Näita IP-aadressi", hideIp: "Peida IP-aadress",
    browserUnknown: "Brauser ei teavita", unavailable: "Pole saadaval",
    providerUnknown: "Tundmatu teenusepakkuja", locationUnknown: "Tundmatu asukoht",
    testFailed: "Test ebaõnnestus", startError: "Kiirustesti ei saanud käivitada. Proovi uuesti.",
    adLabel: "REKLAAMIPIND", adPlaceholder: "Siia tuleb reklaam",
    privacyLink: "Privaatsuspoliitika", termsLink: "Kasutustingimused", contactLink: "Kontakt",
  },
};

function formatValue(value: number | null, digits = 1) {
  return value === null || !Number.isFinite(value) ? "--" : value.toFixed(digits);
}

function AdSlot({ language }: { language: Language }) {
  const labels = {
    EN: { label: "ADVERTISEMENT", placeholder: "Advertisement space" },
    RU: { label: "РЕКЛАМНОЕ МЕСТО", placeholder: "Здесь будет реклама" },
    ET: { label: "REKLAAMIPIND", placeholder: "Siia tuleb reklaam" },
  };
  const text = labels[language];

  return (
    <aside aria-label={text.label} style={{
      width: "100%", maxWidth: "850px", minHeight: "112px",
      margin: "30px auto", padding: "20px", boxSizing: "border-box",
      display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", gap: "10px",
      border: "1px dashed var(--border)", borderRadius: "15px",
      background: "var(--surface)", color: "var(--muted)", textAlign: "center",
    }}>
      <span style={{ fontSize: "9px", fontWeight: 800, letterSpacing: "1.5px" }}>{text.label}</span>
      <span style={{ fontSize: "12px" }}>{text.placeholder}</span>
    </aside>
  );
}

function App() {
  const [testing, setTesting] = useState(false);
  const [metrics, setMetrics] = useState<Metrics>(emptyMetrics);
  const [status, setStatus] = useState("Ready to test");
  const [error, setError] = useState("");
  const [phase, setPhase] = useState<TestPhase>("ready");
  const [selectedTask, setSelectedTask] = useState<TaskType>("gaming");
  const [showIp, setShowIp] = useState(false);
  const [networkInfo, setNetworkInfo] = useState<NetworkInfo>(emptyNetwork);
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem("netora-theme") as Theme) || "light");
  const [language, setLanguage] = useState<Language>(() => (localStorage.getItem("netora-language") as Language) || "EN");
  const [unit, setUnit] = useState<Unit>(() => (localStorage.getItem("netora-unit") as Unit) || "Mbps");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const engineRef = useRef<SpeedTest | null>(null);
  const t = translations[language];

  useEffect(() => {
    localStorage.setItem("netora-theme", theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("netora-language", language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem("netora-unit", unit);
  }, [unit]);

  useEffect(() => {
    let active = true;

    async function detectNetwork() {
      try {
        const response = await fetch("https://ipwho.is/");
        if (!response.ok) throw new Error("Network lookup failed");
        const data = await response.json();
        if (!active) return;

        const connection = (navigator as Navigator & {
          connection?: { type?: string; effectiveType?: string };
        }).connection;

        let connectionType = t.browserUnknown;
        if (connection?.type) connectionType = connection.type.toUpperCase();
        else if (connection?.effectiveType) connectionType = connection.effectiveType.toUpperCase();
        else if (data.connection?.type) connectionType = data.connection.type;

        if (data.success) {
          const ip = data.ip || t.unavailable;
          setNetworkInfo({
            ip,
            isp: data.connection?.isp || t.providerUnknown,
            location: [data.city, data.region, data.country].filter(Boolean).join(", ") || t.locationUnknown,
            connectionType,
            ipVersion: ip.includes(":") ? "IPv6" : ip.includes(".") ? "IPv4" : t.unavailable,
          });
        } else {
          setNetworkInfo({
            ip: t.unavailable, isp: t.unavailable, location: t.unavailable,
            connectionType, ipVersion: t.unavailable,
          });
        }
      } catch {
        if (!active) return;
        setNetworkInfo({
          ip: t.unavailable, isp: t.unavailable, location: t.unavailable,
          connectionType: t.unavailable, ipVersion: t.unavailable,
        });
      }
    }

    detectNetwork();
    return () => { active = false; };
  }, [language, t.browserUnknown, t.locationUnknown, t.providerUnknown, t.unavailable]);

  const updateMetrics = (results: ResultsReader) => {
    const download = results.getDownloadBandwidth();
    const upload = results.getUploadBandwidth();
    const ping = results.getUnloadedLatency();
    const jitter = results.getUnloadedJitter();

    const next: Metrics = {
      download: download != null ? download / 1_000_000 : null,
      upload: upload != null ? upload / 1_000_000 : null,
      ping: ping ?? null,
      jitter: jitter ?? null,
      downloadPing: results.getDownLoadedLatency?.() ?? null,
      uploadPing: results.getUpLoadedLatency?.() ?? null,
    };

    setMetrics(next);
    if (next.upload !== null) setPhase("upload");
    else if (next.download !== null || next.ping !== null) setPhase("download");
  };

  const startTest = () => {
    if (testing) return;

    setMetrics(emptyMetrics);
    setError("");
    setStatus(t.connecting);
    setPhase("ping");
    setTesting(true);

    const engine = new SpeedTest({
      autoStart: false,
      bandwidthFinishRequestDuration: 800,
      abortTestDuration: 60000,
      measurements: [
        { type: "latency", numPackets: 10 },
        { type: "download", bytes: 100000, count: 3 },
        { type: "download", bytes: 1000000, count: 3 },
        { type: "download", bytes: 10000000, count: 2 },
        { type: "upload", bytes: 100000, count: 2 },
        { type: "upload", bytes: 1000000, count: 2 },
        { type: "upload", bytes: 10000000, count: 1 },
      ],
    });

    engineRef.current = engine;
    engine.onRunningChange = (running) => {
      setTesting(running);
      if (running) setStatus(t.measuring);
    };
    engine.onResultsChange = () => updateMetrics(engine.results);
    engine.onError = (message, code) => {
      setError(code ? `${message} (HTTP ${code})` : message);
    };
    engine.onFinish = (results) => {
      updateMetrics(results);
      setTesting(false);
      setPhase("done");
      setStatus(t.completed);
      engineRef.current = null;
    };

    try {
      engine.play();
    } catch {
      setTesting(false);
      setPhase("ready");
      setStatus(t.testFailed);
      setError(t.startError);
      engineRef.current = null;
    }
  };

  const convertSpeed = (value: number | null) => {
    if (value === null) return "--";
    return formatValue(unit === "MB/s" ? value / 8 : value);
  };

  const speedUnit = unit;
  const progress = metrics.download === null ? 0 : Math.min(metrics.download / 1000, 1) * 100;
  const phaseOrder = ["ready", "ping", "download", "upload", "done"];
  const currentPhaseIndex = phaseOrder.indexOf(phase);
  const phases = [
    { id: "ping", label: t.ping.toUpperCase() },
    { id: "download", label: t.download.toUpperCase() },
    { id: "upload", label: t.upload.toUpperCase() },
  ];

  const quality = (() => {
    if (metrics.download === null || metrics.ping === null) {
      return { label: t.notTested, description: t.qualityNotTested, color: "#94a3b8" };
    }
    const jitter = metrics.jitter ?? 0;
    if (metrics.download >= 100 && metrics.ping <= 30 && jitter <= 10) {
      return { label: t.excellent, description: t.excellentDesc, color: "#16a36a" };
    }
    if (metrics.download >= 25 && metrics.ping <= 60 && jitter <= 20) {
      return { label: t.good, description: t.goodDesc, color: "#2563eb" };
    }
    if (metrics.download >= 5 && metrics.ping <= 100) {
      return { label: t.average, description: t.averageDesc, color: "#d97706" };
    }
    return { label: t.needsImprovement, description: t.poorDesc, color: "#dc5555" };
  })();

  const taskResult = (() => {
    if (metrics.download === null || metrics.upload === null || metrics.ping === null) {
      return { label: t.waiting, description: t.waitingDesc, color: "#94a3b8" };
    }
    const d = metrics.download;
    const u = metrics.upload;
    const p = metrics.ping;
    const j = metrics.jitter ?? 0;

    if (selectedTask === "gaming") {
      if (p <= 30 && j <= 10 && d >= 10) return { label: t.excellent, description: t.gamingExcellent, color: "#16a36a" };
      if (p <= 60 && j <= 20 && d >= 5) return { label: t.good, description: t.gamingGood, color: "#2563eb" };
      return { label: t.mayBeLimited, description: t.gamingLimited, color: "#d97706" };
    }
    if (selectedTask === "calls") {
      if (d >= 10 && u >= 5 && p <= 60 && j <= 20) return { label: t.excellent, description: t.callsExcellent, color: "#16a36a" };
      if (d >= 3 && u >= 2 && p <= 100) return { label: t.good, description: t.callsGood, color: "#2563eb" };
      return { label: t.mayBeLimited, description: t.callsLimited, color: "#d97706" };
    }
    if (selectedTask === "streaming") {
      if (d >= 25) return { label: t.excellent, description: t.streamingExcellent, color: "#16a36a" };
      if (d >= 10) return { label: t.good, description: t.streamingGood, color: "#2563eb" };
      if (d >= 5) return { label: t.average, description: t.streamingAverage, color: "#d97706" };
      return { label: t.limited, description: t.streamingLimited, color: "#dc5555" };
    }
    if (d >= 50) return { label: t.excellent, description: t.videoExcellent, color: "#16a36a" };
    if (d >= 15) return { label: t.good, description: t.videoGood, color: "#2563eb" };
    return { label: t.limited, description: t.videoLimited, color: "#d97706" };
  })();

  const tasks = [
    { id: "gaming" as const, label: t.gaming, description: t.gamingSub, icon: Gamepad2 },
    { id: "calls" as const, label: t.calls, description: t.callsSub, icon: Phone },
    { id: "streaming" as const, label: t.streaming, description: t.streamingSub, icon: MonitorPlay },
    { id: "video" as const, label: t.video, description: t.videoSub, icon: Video },
  ];

  const copyIp = async () => {
    if (!networkInfo.ip || networkInfo.ip === t.unavailable) return;
    try {
      await navigator.clipboard.writeText(networkInfo.ip);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className={`app ${theme}`}>
      <header className="navbar">
        <a href="#top" className="brand">
          <span className="brand-icon"><Activity size={21} /></span>
          NETORA<span className="brand-dot">.</span>
        </a>

        <nav>
          <a className="nav-active" href="#top">{t.speedTest}</a>
          <a href="#diagnostics">{t.diagnostics}</a>
          <a href="#network">{t.network}</a>
          <a href="#about">{t.about}</a>
        </nav>

        <div className="nav-actions">
          <button className="icon-button" onClick={() => setSettingsOpen(!settingsOpen)} aria-label={t.settings}>
            <Settings size={18} />
          </button>
          <button className="theme-button" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label="Toggle theme">
            {theme === "light" ? <Moon size={17} /> : <Sun size={17} />}
          </button>
          <select className="language-select" value={language} onChange={(e) => setLanguage(e.target.value as Language)} aria-label={t.language}>
            <option value="EN">EN</option>
            <option value="RU">RU</option>
            <option value="ET">ET</option>
          </select>
        </div>

        {settingsOpen && (
          <div className="settings-popover">
            <div className="settings-title"><Settings size={17} /> {t.settingsTitle}</div>
            <label>{t.appearance}</label>
            <div className="setting-options">
              <button className={theme === "light" ? "chosen" : ""} onClick={() => setTheme("light")}><Sun size={15} /> {t.light}</button>
              <button className={theme === "dark" ? "chosen" : ""} onClick={() => setTheme("dark")}><Moon size={15} /> {t.dark}</button>
            </div>
            <label>{t.language}</label>
            <select value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
              <option value="EN">English</option>
              <option value="RU">Русский</option>
              <option value="ET">Eesti</option>
            </select>
            <label>{t.speedUnits}</label>
            <div className="setting-options">
              <button className={unit === "Mbps" ? "chosen" : ""} onClick={() => setUnit("Mbps")}>Mbps</button>
              <button className={unit === "MB/s" ? "chosen" : ""} onClick={() => setUnit("MB/s")}>MB/s</button>
            </div>
          </div>
        )}
      </header>

      <main id="top">
        <section className="hero">
          <div className="eyebrow"><span className="eyebrow-dot" />{t.heroEyebrow}</div>
          <h1>{t.heroTitle} <span>{t.heroAccent}</span></h1>
          <p className="hero-description">{t.heroDescription}<br />{t.measure}</p>
        </section>

        <section className="dashboard">
          <div className="dashboard-header">
            <div>
              <div className="section-label">{t.yourConnection}</div>
              <div className="connection-status"><span className="online-dot" />{status === "Ready to test" ? t.ready : status}</div>
            </div>
            <div className="connection-type"><Radio size={16} />{t.live}</div>
          </div>

          <div className="dashboard-content">
            <div className="speed-section">
              <div className="speed-label">{t.downloadSpeed}</div>
              <div className="speedometer">
                <svg viewBox="0 0 300 190" className="speed-svg" role="img" aria-label="Download speed gauge">
                  <defs>
                    <linearGradient id="speedGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#2563eb" />
                      <stop offset="100%" stopColor="#60a5fa" />
                    </linearGradient>
                  </defs>
                  <path d="M 35 165 A 115 115 0 1 1 265 165" className="speed-track" />
                  <path d="M 35 165 A 115 115 0 1 1 265 165" className="speed-progress" style={{ strokeDasharray: `${progress * 3.61} 500` }} />
                  <circle cx="150" cy="50" r="4" className="gauge-center-dot" />
                </svg>
                <div className="speed-value">
                  <Gauge size={23} />
                  <strong>{convertSpeed(metrics.download)}</strong>
                  <span>{speedUnit}</span>
                </div>
              </div>

              <button className="start-button" onClick={startTest} disabled={testing}>
                {testing ? <Activity size={19} /> : phase === "done" ? <RotateCcw size={19} /> : <Zap size={19} />}
                {testing ? t.testing : phase === "done" ? t.testAgain : t.startTest}
              </button>
              <div className="speed-note"><Activity size={13} />{testing ? t.measuringReal : phase === "done" ? t.completedAgain : t.pressToMeasure}</div>

              <div className="phase-list">
                {phases.map((item) => {
                  const itemIndex = phaseOrder.indexOf(item.id);
                  const completed = phase === "done" || currentPhaseIndex > itemIndex;
                  const active = phase === item.id;
                  return (
                    <div key={item.id} className={`phase-chip ${active ? "active" : completed ? "completed" : ""}`}>
                      {completed ? <CheckCircle2 size={13} /> : <span className="phase-dot" />}
                      {item.label}
                    </div>
                  );
                })}
              </div>
              {error && <div className="error-message">{error}</div>}
            </div>

            <div className="divider-vertical" />

            <div className="results-section">
              <div className="section-label">{t.results}</div>
              {[
                { label: t.download, value: convertSpeed(metrics.download), unit: speedUnit, icon: ArrowDown, className: "download-icon" },
                { label: t.upload, value: convertSpeed(metrics.upload), unit: speedUnit, icon: ArrowUp, className: "upload-icon" },
                { label: t.ping, value: formatValue(metrics.ping), unit: "ms", icon: Globe2, className: "ping-icon" },
                { label: t.jitter, value: formatValue(metrics.jitter), unit: "ms", icon: Activity, className: "jitter-icon" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div className="result-item" key={item.label}>
                    <div className={`result-icon ${item.className}`}><Icon size={20} /></div>
                    <div className="result-info">
                      <span>{item.label}</span>
                      <strong>{item.value}<small> {item.unit}</small></strong>
                    </div>
                  </div>
                );
              })}
              <div className="quality-card">
                <div className="quality-heading">{t.quality}</div>
                <div className="quality-value" style={{ color: quality.color }}>{quality.label}</div>
                <div className="quality-description">{quality.description}</div>
              </div>
            </div>
          </div>

          <div className="dashboard-footer">
            <div><Wifi size={16} /><span>{t.provider}</span><strong>{networkInfo.isp}</strong></div>
            <div><MapPin size={16} /><span>{t.location}</span><strong>{networkInfo.location}</strong></div>
            <div><Server size={16} /><span>{t.testServer}</span><strong>Cloudflare automatic edge</strong></div>
            <span className="footer-tag">NETORA ENGINE</span>
          </div>
        </section>

        <AdSlot language={language} />

        <section className="diagnostics-section" id="diagnostics">
          <div className="section-heading">
            <div className="section-label">{t.smartDiagnostics}</div>
            <h2>{t.diagnosticsTitle}</h2>
            <p>{t.diagnosticsDesc}</p>
          </div>
          <div className="task-layout">
            <div className="task-list">
              {tasks.map((task) => {
                const Icon = task.icon;
                return (
                  <button key={task.id} className={`task-button ${selectedTask === task.id ? "selected" : ""}`} onClick={() => setSelectedTask(task.id)}>
                    <span className="task-icon"><Icon size={20} /></span>
                    <span className="task-text"><strong>{task.label}</strong><small>{task.description}</small></span>
                    <span className="task-arrow">›</span>
                  </button>
                );
              })}
            </div>
            <div className="task-result-card">
              <div className="task-result-top"><span>{t.assessment}</span><ShieldCheck size={19} /></div>
              <h3>{tasks.find((task) => task.id === selectedTask)?.label}</h3>
              <div className="task-result-status" style={{ color: taskResult.color }}>{taskResult.label}</div>
              <p>{taskResult.description}</p>
              <div className="task-result-metrics">
                <div><span>{t.download}</span><strong>{convertSpeed(metrics.download)} {speedUnit}</strong></div>
                <div><span>{t.upload}</span><strong>{convertSpeed(metrics.upload)} {speedUnit}</strong></div>
                <div><span>{t.ping}</span><strong>{formatValue(metrics.ping)} ms</strong></div>
              </div>
              <div className="assessment-note">{t.approximateNote}</div>
            </div>
          </div>
        </section>

        <section className="detailed-section" id="details">
          <div className="section-heading">
            <div className="section-label">{t.detailed}</div>
            <h2>{t.detailedTitle}</h2>
            <p>{t.detailedDesc}</p>
          </div>
          <div className="details-grid">
            <div className="detail-card"><div className="detail-icon"><Clock3 size={20} /></div><span>{t.downloadLatency}</span><strong>{formatValue(metrics.downloadPing)} ms</strong></div>
            <div className="detail-card"><div className="detail-icon"><GaugeCircle size={20} /></div><span>{t.uploadLatency}</span><strong>{formatValue(metrics.uploadPing)} ms</strong></div>
            <div className="detail-card"><div className="detail-icon"><Activity size={20} /></div><span>{t.packetLoss}</span><strong>{t.notAvailable}</strong><small>{t.notMeasured}</small></div>
          </div>
        </section>

        <section className="network-section" id="network">
          <div className="section-heading">
            <div className="section-label">{t.networkInfo}</div>
            <h2>{t.networkTitle}</h2>
            <p>{t.networkDesc}</p>
          </div>
          <div className="network-grid">
            <div className="network-card">
              <div className="network-card-icon"><Globe2 size={20} /></div>
              <span>{t.publicIp}</span>
              <div className="network-card-value ip-value">
                {showIp ? networkInfo.ip : "•••.•••.•••.•••"}
                <div className="ip-actions">
                  <button className="ip-toggle" onClick={() => setShowIp((value) => !value)} aria-label={showIp ? t.hideIp : t.showIp}>
                    {showIp ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  <button className="ip-toggle" onClick={copyIp} aria-label="Copy IP"><Copy size={15} /></button>
                </div>
              </div>
              {copied && <small className="copied-label">{t.copied}</small>}
            </div>
            <div className="network-card"><div className="network-card-icon"><Wifi size={20} /></div><span>{t.provider}</span><strong className="network-card-value">{networkInfo.isp}</strong></div>
            <div className="network-card"><div className="network-card-icon"><MapPin size={20} /></div><span>{t.location}</span><strong className="network-card-value">{networkInfo.location}</strong></div>
            <div className="network-card"><div className="network-card-icon"><Network size={20} /></div><span>{t.connectionType}</span><strong className="network-card-value">{networkInfo.connectionType}</strong></div>
            <div className="network-card"><div className="network-card-icon"><Signal size={20} /></div><span>{t.ipVersion}</span><strong className="network-card-value">{networkInfo.ipVersion}</strong></div>
          </div>
          <div className="server-card">
            <div className="server-card-icon"><Server size={21} /></div>
            <div className="server-card-content">
              <span>{t.testServer}</span><strong>{t.cloudflare}</strong><p>{t.serverDescription}</p>
            </div>
            <span className="server-status"><span className="online-dot" />{t.automatic}</span>
          </div>
        </section>

        <section className="features">
          <div className="feature"><div className="feature-icon"><Zap size={20} /></div><div><strong>{t.fast}</strong><span>{t.fastDesc}</span></div></div>
          <div className="feature"><div className="feature-icon"><Gauge size={20} /></div><div><strong>{t.accurate}</strong><span>{t.accurateDesc}</span></div></div>
          <div className="feature"><div className="feature-icon"><Activity size={20} /></div><div><strong>{t.simple}</strong><span>{t.simpleDesc}</span></div></div>
        </section>

        <p className="privacy-note">{t.privacy}</p>

        <AdSlot language={language} />

        <section className="about-section" id="about">
          <div className="about-header">
            <div className="about-logo"><Activity size={28} /></div>
            <div className="section-label">NETORA / ABOUT</div>
            <h2>{t.aboutTitle}</h2>
            <p className="about-subtitle">{t.aboutSubtitle}</p>
            <p>{t.aboutText}</p>
          </div>
          <div className="about-grid">
            <article className="about-card"><div className="about-card-icon"><Gauge size={20} /></div><h3>{t.howTitle}</h3><p>{t.howText}</p></article>
            <article className="about-card"><div className="about-card-icon"><ShieldCheck size={20} /></div><h3>{t.privacyTitle}</h3><p>{t.privacyText}</p></article>
            <article className="about-card"><div className="about-card-icon"><Info size={20} /></div><h3>{t.teamTitle}</h3><p>{t.teamText}</p></article>
          </div>
          <a className="back-link" href="#top"><ExternalLink size={16} />{t.backToTest}</a>
        </section>
      </main>

      <footer className="footer">
        <a href="#top" className="footer-brand">NETORA<span>.</span></a>
        <span>{t.created}</span>
        <span>© 2026 NETORA</span>
        <nav className="legal-footer-links">
          <a href="#privacy">{t.privacyLink}</a>
          <a href="#terms">{t.termsLink}</a>
          <a href="#contact">{t.contactLink}</a>
        </nav>
      </footer>
    </div>
  );
}

export default App;
