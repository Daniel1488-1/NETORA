
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Activity,
  CheckCircle2,
  Download,
  Globe2,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  XCircle,
  Zap,
} from "lucide-react";

type Language = "EN" | "RU" | "ET";
type ProbeState = "idle" | "online" | "offline";

type ProbeResult = {
  name: string;
  state: ProbeState;
  latency: number | null;
};

type StabilityResult = {
  average: number;
  jitter: number;
  failed: number;
  total: number;
  loss: number;
};

const serviceTargets = [
  { name: "Google", url: "https://www.google.com/generate_204" },
  { name: "YouTube", url: "https://www.youtube.com/generate_204" },
  { name: "Discord", url: "https://discord.com/api/v9/gateway" },
  { name: "Telegram", url: "https://telegram.org/" },
  { name: "GitHub", url: "https://github.com/" },
];

const copy = {
  EN: {
    eyebrow: "NETWORK LAB",
    title: "Go beyond a speed test.",
    description: "Check connection stability, test access to popular services and save your results.",
    stabilityTitle: "Connection stability",
    stabilityDescription: "A short series of HTTPS requests to estimate response consistency.",
    runStability: "RUN STABILITY CHECK",
    checking: "CHECKING...",
    average: "Average response",
    variation: "Response variation",
    failed: "Failed requests",
    notRun: "Run the check to see your connection stability.",
    servicesTitle: "Popular services",
    servicesDescription: "Check whether these services respond from your browser.",
    checkServices: "CHECK SERVICES",
    checkingServices: "CHECKING SERVICES...",
    reachable: "Reachable",
    noResponse: "No response",
    notChecked: "Not checked",
    export: "EXPORT RESULTS (PNG)",
    exporting: "CREATING IMAGE...",
    exportNote: "The exported image does not include your IP address.",
    probeNote: "This is an HTTPS request test, not an ICMP ping. Failed requests are an estimate and are not the same as router-level packet loss.",
    serviceNote: "A service may block browser checks or respond differently by region. This is a basic reachability check, not a full uptime guarantee.",
    saved: "PNG result card created.",
    noDashboard: "Run the speed test first, then export your result.",
    visualTitle: "NETORA 3D EXPERIENCE",
    visualDescription: "A new dimension of your connection.",
    orbLabel: "NETWORK CORE",
    gaugeLabel: "YOUR SPEED",
    liveLabel: "LIVE RESULT",
  },
  RU: {
    eyebrow: "СЕТЕВАЯ ЛАБОРАТОРИЯ",
    title: "Больше, чем тест скорости.",
    description: "Проверь стабильность соединения, доступность популярных сервисов и сохрани результаты.",
    stabilityTitle: "Стабильность соединения",
    stabilityDescription: "Короткая серия HTTPS-запросов для оценки стабильности ответа.",
    runStability: "ПРОВЕРИТЬ СТАБИЛЬНОСТЬ",
    checking: "ПРОВЕРКА...",
    average: "Среднее время ответа",
    variation: "Разброс ответа",
    failed: "Неудачные запросы",
    notRun: "Запусти проверку, чтобы увидеть стабильность соединения.",
    servicesTitle: "Популярные сервисы",
    servicesDescription: "Проверь, отвечают ли эти сервисы из твоего браузера.",
    checkServices: "ПРОВЕРИТЬ СЕРВИСЫ",
    checkingServices: "ПРОВЕРКА СЕРВИСОВ...",
    reachable: "Доступен",
    noResponse: "Нет ответа",
    notChecked: "Не проверен",
    export: "СОХРАНИТЬ РЕЗУЛЬТАТ (PNG)",
    exporting: "СОЗДАНИЕ ИЗОБРАЖЕНИЯ...",
    exportNote: "В сохранённое изображение не добавляется твой IP-адрес.",
    probeNote: "Это проверка HTTPS-запросами, а не ICMP-ping. Неудачные запросы дают приблизительную оценку и не равны потере пакетов на уровне роутера.",
    serviceNote: "Сервис может ограничивать проверки из браузера или отвечать по-разному в разных регионах. Это базовая проверка доступности, а не гарантия полной работоспособности.",
    saved: "Карточка результата PNG создана.",
    noDashboard: "Сначала запусти тест скорости, затем сохрани результат.",
    visualTitle: "3D-ОПЫТ NETORA",
    visualDescription: "Новое измерение твоего интернет-соединения.",
    orbLabel: "ЯДРО СЕТИ",
    gaugeLabel: "ТВОЯ СКОРОСТЬ",
    liveLabel: "ТЕКУЩИЙ РЕЗУЛЬТАТ",
  },
  ET: {
    eyebrow: "VÕRGULABOR",
    title: "Rohkem kui kiirustest.",
    description: "Kontrolli ühenduse stabiilsust, populaarsete teenuste kättesaadavust ja salvesta tulemused.",
    stabilityTitle: "Ühenduse stabiilsus",
    stabilityDescription: "Lühike HTTPS-päringute seeria vastuse järjepidevuse hindamiseks.",
    runStability: "KONTROLLI STABIILSUST",
    checking: "KONTROLLIMINE...",
    average: "Keskmine vastusaeg",
    variation: "Vastuse kõikumine",
    failed: "Ebaõnnestunud päringud",
    notRun: "Ühenduse stabiilsuse nägemiseks käivita kontroll.",
    servicesTitle: "Populaarsed teenused",
    servicesDescription: "Kontrolli, kas need teenused vastavad sinu brauserile.",
    checkServices: "KONTROLLI TEENUSEID",
    checkingServices: "TEENUSTE KONTROLL...",
    reachable: "Kättesaadav",
    noResponse: "Vastus puudub",
    notChecked: "Kontrollimata",
    export: "SALVESTA TULEMUS (PNG)",
    exporting: "PILDI LOOMINE...",
    exportNote: "Salvestatud pilt ei sisalda sinu IP-aadressi.",
    probeNote: "See on HTTPS-päringute test, mitte ICMP-ping. Ebaõnnestunud päringud annavad hinnangu ega võrdu ruuteri taseme paketikadudega.",
    serviceNote: "Teenus võib brauserikontrolle piirata või piirkonniti erinevalt vastata. See on lihtne kättesaadavuse kontroll, mitte täielik töökindluse garantii.",
    saved: "PNG-tulemuste kaart on loodud.",
    noDashboard: "Käivita esmalt kiirustest ja seejärel salvesta tulemus.",
    visualTitle: "NETORA 3D-KOGEMUS",
    visualDescription: "Sinu internetiühenduse uus mõõde.",
    orbLabel: "VÕRGU TUUM",
    gaugeLabel: "SINU KIIRUS",
    liveLabel: "REAALAJAS TULEMUS",
  },
} satisfies Record<Language, Record<string, string>>;

function getLanguage(): Language {
  const value = (
    document.querySelector<HTMLSelectElement>(".navbar .language-select")?.value ||
    localStorage.getItem("netora-language") ||
    "EN"
  ) as Language;

  return value === "RU" || value === "ET" ? value : "EN";
}

function delay(milliseconds: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds));
}

function createResultImage(
  language: Language,
  text: (typeof copy)[Language],
): Promise<boolean> {
  const dashboard = document.querySelector<HTMLElement>(".app .dashboard");

  if (!dashboard) {
    window.alert(text.noDashboard);
    return Promise.resolve(false);
  }

  const isDark = document.querySelector(".app")?.classList.contains("dark") ?? false;
  const canvas = document.createElement("canvas");

  canvas.width = 1200;
  canvas.height = 760;

  const context = canvas.getContext("2d");
  if (!context) return Promise.resolve(false);

  const background = isDark ? "#111827" : "#f4f7fc";
  const panel = isDark ? "#1b2638" : "#ffffff";
  const foreground = isDark ? "#edf3ff" : "#172033";
  const muted = isDark ? "#a2afc3" : "#718096";
  const accent = "#3478f6";

  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = panel;
  context.fillRect(42, 42, 1116, 676);

  context.fillStyle = accent;
  context.font = "800 42px Arial, sans-serif";
  context.fillText("NETORA.", 82, 112);

  context.fillStyle = muted;
  context.font = "700 17px Arial, sans-serif";
  context.fillText("INTERNET SPEED TEST", 82, 150);

  context.textAlign = "right";
  context.font = "15px Arial, sans-serif";
  context.fillText(
    new Date().toLocaleString(
      language === "RU" ? "ru-RU" : language === "ET" ? "et-EE" : "en-GB",
    ),
    1110,
    110,
  );

  context.textAlign = "left";

  const download =
    dashboard.querySelector(".speed-value strong")?.textContent?.trim() || "--";

  const unit =
    dashboard.querySelector(".speed-value span")?.textContent?.trim() || "Mbps";

  const resultRows = Array.from(
    dashboard.querySelectorAll<HTMLElement>(".result-item"),
  ).map((item) => ({
    label: item.querySelector(".result-info > span")?.textContent?.trim() || "",
    value: item.querySelector(".result-info strong")?.textContent?.trim() || "--",
  }));

  const quality =
    dashboard.querySelector(".quality-value")?.textContent?.trim() || "--";

  context.fillStyle = muted;
  context.font = "700 16px Arial, sans-serif";

  context.fillText(
    language === "RU"
      ? "СКОРОСТЬ ЗАГРУЗКИ"
      : language === "ET"
        ? "ALLALAADIMISE KIIRUS"
        : "DOWNLOAD SPEED",
    82,
    220,
  );

  context.fillStyle = foreground;
  context.font = "800 76px Arial, sans-serif";
  context.fillText(download, 82, 312);

  context.fillStyle = muted;
  context.font = "24px Arial, sans-serif";
  context.fillText(unit, 90 + context.measureText(download).width, 312);

  context.strokeStyle = isDark ? "#334155" : "#e4eaf3";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(82, 360);
  context.lineTo(1110, 360);
  context.stroke();

  const left = 82;
  const top = 420;
  const columnWidth = 500;

  resultRows.slice(0, 4).forEach((row, index) => {
    const column = index % 2;
    const rowIndex = Math.floor(index / 2);
    const x = left + column * columnWidth;
    const y = top + rowIndex * 100;

    context.fillStyle = muted;
    context.font = "17px Arial, sans-serif";
    context.fillText(row.label, x, y);

    context.fillStyle = foreground;
    context.font = "700 27px Arial, sans-serif";
    context.fillText(row.value, x, y + 39);
  });

  context.fillStyle = muted;
  context.font = "700 15px Arial, sans-serif";

  context.fillText(
    language === "RU"
      ? "КАЧЕСТВО СОЕДИНЕНИЯ"
      : language === "ET"
        ? "ÜHENDUSE KVALITEET"
        : "CONNECTION QUALITY",
    82,
    645,
  );

  context.fillStyle = accent;
  context.font = "700 25px Arial, sans-serif";
  context.fillText(quality, 330, 645);

  context.textAlign = "right";
  context.fillStyle = muted;
  context.font = "14px Arial, sans-serif";
  context.fillText("Created with NETORA · Bestygen Squad", 1110, 690);
  context.textAlign = "left";

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        resolve(false);
        return;
      }

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = objectUrl;
      link.download = `NETORA-result-${new Date().toISOString().slice(0, 10)}.png`;
      link.click();

      URL.revokeObjectURL(objectUrl);
      resolve(true);
    }, "image/png");
  });
}

export default function EnhancementLayer() {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [language, setLanguage] = useState<Language>("EN");

  const [checkingStability, setCheckingStability] = useState(false);
  const [stability, setStability] = useState<StabilityResult | null>(null);

  const [checkingServices, setCheckingServices] = useState(false);
  const [services, setServices] = useState<ProbeResult[]>(
    serviceTargets.map((service) => ({
      name: service.name,
      state: "idle",
      latency: null,
    })),
  );

  const [exporting, setExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState("");

  const [currentSpeed, setCurrentSpeed] = useState("--");
  const [currentUnit, setCurrentUnit] = useState("Mbps");

  useEffect(() => {
    const app = document.querySelector<HTMLElement>(".app");
    const about = app?.querySelector<HTMLElement>(".about-section");

    if (!app || !about || !about.parentElement) return;

    const sectionHost = document.createElement("div");
    sectionHost.className = "netora-extras-mount";

    about.parentElement.insertBefore(sectionHost, about);
    setHost(sectionHost);
    setLanguage(getLanguage());

    const languageObserver = new MutationObserver(() => {
      setLanguage(getLanguage());
    });

    languageObserver.observe(app, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    const dashboard = app.querySelector<HTMLElement>(".dashboard");

    const updateSpeed = () => {
      const value = dashboard?.querySelector(".speed-value strong")?.textContent?.trim();
      const unit = dashboard?.querySelector(".speed-value span")?.textContent?.trim();

      if (value) setCurrentSpeed(value);
      if (unit) setCurrentUnit(unit);
    };

    updateSpeed();

    const speedObserver = new MutationObserver(updateSpeed);

    if (dashboard) {
      speedObserver.observe(dashboard, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    }

    return () => {
      languageObserver.disconnect();
      speedObserver.disconnect();
      sectionHost.remove();
    };
  }, []);

  const text = copy[language];

  const runStabilityCheck = async () => {
    if (checkingStability) return;

    setCheckingStability(true);
    setStability(null);

    const samples: number[] = [];
    let failed = 0;
    const total = 12;

    for (let index = 0; index < total; index += 1) {
      const controller = new AbortController();

      const timeoutId = window.setTimeout(
        () => controller.abort(),
        4500,
      );

      const started = performance.now();

      try {
        await fetch(
          `https://speed.cloudflare.com/__down?bytes=0&netora=${Date.now()}-${index}`,
          {
            method: "GET",
            mode: "no-cors",
            cache: "no-store",
            signal: controller.signal,
          },
        );

        samples.push(performance.now() - started);
      } catch {
        failed += 1;
      } finally {
        window.clearTimeout(timeoutId);
      }

      if (index < total - 1) await delay(160);
    }

    const average =
      samples.length > 0
        ? samples.reduce((sum, value) => sum + value, 0) / samples.length
        : 0;

    const jitter =
      samples.length > 1
        ? samples
            .slice(1)
            .reduce(
              (sum, value, index) =>
                sum + Math.abs(value - samples[index]),
              0,
            ) /
          (samples.length - 1)
        : 0;

    setStability({
      average,
      jitter,
      failed,
      total,
      loss: (failed / total) * 100,
    });

    setCheckingStability(false);
  };

  const runServiceCheck = async () => {
    if (checkingServices) return;

    setCheckingServices(true);

    setServices(
      serviceTargets.map((service) => ({
        name: service.name,
        state: "idle",
        latency: null,
      })),
    );

    const results = await Promise.all(
      serviceTargets.map(async (service) => {
        const controller = new AbortController();

        const timeoutId = window.setTimeout(
          () => controller.abort(),
          6000,
        );

        const started = performance.now();

        try {
          await fetch(service.url, {
            method: "GET",
            mode: "no-cors",
            cache: "no-store",
            signal: controller.signal,
          });

          return {
            name: service.name,
            state: "online" as const,
            latency: Math.round(performance.now() - started),
          };
        } catch {
          return {
            name: service.name,
            state: "offline" as const,
            latency: null,
          };
        } finally {
          window.clearTimeout(timeoutId);
        }
      }),
    );

    setServices(results);
    setCheckingServices(false);
  };

  const exportImage = async () => {
    if (exporting) return;

    setExporting(true);
    setExportMessage("");

    try {
      const created = await createResultImage(language, text);

      if (created) setExportMessage(text.saved);
    } finally {
      setExporting(false);
    }
  };

  if (!host) return null;

  return createPortal(
    <section className="netora-extras-section" id="netora-tools">
      <div className="netora-extras-heading">
        <div>
          <div className="netora-extras-eyebrow">
            <Activity size={15} />
            {text.eyebrow}
          </div>

          <h2>{text.title}</h2>
          <p>{text.description}</p>
        </div>

        <div className="netora-export-control">
          <button
            className="netora-export-button"
            onClick={exportImage}
            disabled={exporting}
          >
            {exporting ? (
              <LoaderCircle className="netora-spin" size={17} />
            ) : (
              <Download size={17} />
            )}

            {exporting ? text.exporting : text.export}
          </button>

          <small className="netora-export-note">
            {text.exportNote}
          </small>
        </div>
      </div>

      {/* 3D VISUAL EXPERIENCE */}
      <div className="netora-3d-stage">
        <article className="netora-3d-orb-card">
          <div className="netora-orb-scene">
            <div className="netora-orb-halo" />

            <div className="netora-orb">
              <div className="netora-orb-inner">
                <div className="netora-orb-highlight" />
                <div className="netora-orb-core" />
              </div>
            </div>

            <div className="netora-orbit netora-orbit-one" />
            <div className="netora-orbit netora-orbit-two" />

            <span className="netora-orb-dot dot-one" />
            <span className="netora-orb-dot dot-two" />
            <span className="netora-orb-dot dot-three" />
          </div>

          <div className="netora-3d-card-copy">
            <span>{text.orbLabel}</span>
            <strong>NETORA.</strong>
            <p>{text.visualDescription}</p>
          </div>
        </article>

        <article className="netora-3d-gauge-card">
          <div className="netora-gauge-top">
            <span>{text.gaugeLabel}</span>
            <span className="netora-live-indicator">
              <i />
              LIVE
            </span>
          </div>

          <div className="netora-gauge-scene">
            <div className="netora-gauge-ring">
              <div className="netora-gauge-inner">
                <span>{text.liveLabel}</span>
                <strong>{currentSpeed}</strong>
                <small>{currentUnit}</small>
              </div>
            </div>
          </div>

          <div className="netora-gauge-bottom">
            <span>DOWNLOAD</span>
            <strong>NETORA SPEED TEST</strong>
          </div>
        </article>
      </div>

      <div className="netora-extras-grid">
        <article className="netora-extra-card">
          <div className="netora-extra-card-heading">
            <span className="netora-extra-icon">
              <Activity size={20} />
            </span>

            <div>
              <h3>{text.stabilityTitle}</h3>
              <p>{text.stabilityDescription}</p>
            </div>
          </div>

          {stability ? (
            <div className="netora-stability-stats">
              <div>
                <span>{text.average}</span>
                <strong>{stability.average.toFixed(1)} ms</strong>
              </div>

              <div>
                <span>{text.variation}</span>
                <strong>{stability.jitter.toFixed(1)} ms</strong>
              </div>

              <div>
                <span>{text.failed}</span>
                <strong>
                  {stability.failed}/{stability.total} ({stability.loss.toFixed(0)}%)
                </strong>
              </div>
            </div>
          ) : (
            <div className="netora-empty-state">
              <ShieldCheck size={23} />
              <span>{text.notRun}</span>
            </div>
          )}

          <button
            className="netora-action-button"
            onClick={runStabilityCheck}
            disabled={checkingStability}
          >
            {checkingStability ? (
              <LoaderCircle className="netora-spin" size={17} />
            ) : (
              <Zap size={17} />
            )}

            {checkingStability ? text.checking : text.runStability}
          </button>

          <small className="netora-disclaimer">
            {text.probeNote}
          </small>
        </article>

        <article className="netora-extra-card">
          <div className="netora-extra-card-heading">
            <span className="netora-extra-icon">
              <Globe2 size={20} />
            </span>

            <div>
              <h3>{text.servicesTitle}</h3>
              <p>{text.servicesDescription}</p>
            </div>
          </div>

          <div className="netora-service-list">
            {services.map((service) => (
              <div className="netora-service-row" key={service.name}>
                <span className="netora-service-name">
                  {service.name}
                </span>

                <span className={`netora-service-status ${service.state}`}>
                  {service.state === "online" ? (
                    <CheckCircle2 size={15} />
                  ) : service.state === "offline" ? (
                    <XCircle size={15} />
                  ) : (
                    <span className="netora-status-dot" />
                  )}

                  {service.state === "online"
                    ? `${text.reachable} · ${service.latency} ms`
                    : service.state === "offline"
                      ? text.noResponse
                      : text.notChecked}
                </span>
              </div>
            ))}
          </div>

          <button
            className="netora-action-button secondary"
            onClick={runServiceCheck}
            disabled={checkingServices}
          >
            {checkingServices ? (
              <LoaderCircle className="netora-spin" size={17} />
            ) : (
              <RefreshCw size={17} />
            )}

            {checkingServices
              ? text.checkingServices
              : text.checkServices}
          </button>

          <small className="netora-disclaimer">
            {text.serviceNote}
          </small>
        </article>
      </div>

      <div className="netora-export-feedback" aria-live="polite">
        {exportMessage}
      </div>
    </section>,
    host,
  );
}
