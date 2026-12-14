
import { useEffect, useRef, useState } from "react";
import SpeedTest from "@cloudflare/speedtest";
import {
  Activity,
  ArrowDown,
  ArrowUp,
  Globe2,
  Gauge,
  Radio,
  Zap,
  MapPin,
  Wifi,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";
import "./App.css";

type Metrics = {
  download: number | null;
  upload: number | null;
  ping: number | null;
  jitter: number | null;
};

type ResultsReader = {
  getDownloadBandwidth: () => number | null | undefined;
  getUploadBandwidth: () => number | null | undefined;
  getUnloadedLatency: () => number | null | undefined;
  getUnloadedJitter: () => number | null | undefined;
};

type NetworkInfo = {
  isp: string;
  location: string;
};

type TestPhase = "ready" | "ping" | "download" | "upload" | "done";

const emptyMetrics: Metrics = {
  download: null,
  upload: null,
  ping: null,
  jitter: null,
};

function formatValue(value: number | null, digits = 1) {
  return value === null || !Number.isFinite(value)
    ? "--"
    : value.toFixed(digits);
}

function getQuality(metrics: Metrics) {
  if (
    metrics.download === null ||
    metrics.ping === null
  ) {
    return {
      label: "Not tested",
      description: "Run a speed test to see your connection quality.",
      color: "#94a3b8",
    };
  }

  const download = metrics.download;
  const ping = metrics.ping;
  const jitter = metrics.jitter ?? 0;

  if (download >= 100 && ping <= 30 && jitter <= 10) {
    return {
      label: "Excellent",
      description: "Your connection is performing very well.",
      color: "#16a36a",
    };
  }

  if (download >= 25 && ping <= 60 && jitter <= 20) {
    return {
      label: "Good",
      description: "Your connection should handle most everyday tasks.",
      color: "#2563eb",
    };
  }

  if (download >= 5 && ping <= 100) {
    return {
      label: "Average",
      description: "Your connection may be limited for demanding tasks.",
      color: "#d97706",
    };
  }

  return {
    label: "Needs improvement",
    description: "Your connection may feel slow or unstable.",
    color: "#dc5555",
  };
}

function App() {
  const [testing, setTesting] = useState(false);
  const [metrics, setMetrics] = useState<Metrics>(emptyMetrics);
  const [status, setStatus] = useState("Ready to test");
  const [error, setError] = useState("");
  const [phase, setPhase] = useState<TestPhase>("ready");

  const [networkInfo, setNetworkInfo] = useState<NetworkInfo>({
    isp: "Detecting...",
    location: "Detecting...",
  });

  const engineRef = useRef<SpeedTest | null>(null);

  useEffect(() => {
    let active = true;

    async function detectNetwork() {
      try {
        const response = await fetch("https://ipwho.is/");

        if (!response.ok) {
          throw new Error("Network lookup failed");
        }

        const data = await response.json();

        if (!active) return;

        if (data.success) {
          setNetworkInfo({
            isp: data.connection?.isp || "Unknown provider",
            location: [data.city, data.country]
              .filter(Boolean)
              .join(", ") || "Unknown location",
          });
        } else {
          setNetworkInfo({
            isp: "Unavailable",
            location: "Unavailable",
          });
        }
      } catch {
        if (!active) return;

        setNetworkInfo({
          isp: "Unavailable",
          location: "Unavailable",
        });
      }
    }

    detectNetwork();

    return () => {
      active = false;
    };
  }, []);

  const updateMetrics = (results: ResultsReader) => {
    const download = results.getDownloadBandwidth();
    const upload = results.getUploadBandwidth();
    const ping = results.getUnloadedLatency();
    const jitter = results.getUnloadedJitter();

    const nextMetrics: Metrics = {
      download: download != null ? download / 1_000_000 : null,
      upload: upload != null ? upload / 1_000_000 : null,
      ping: ping ?? null,
      jitter: jitter ?? null,
    };

    setMetrics(nextMetrics);

    if (nextMetrics.upload !== null) {
      setPhase("upload");
    } else if (nextMetrics.download !== null) {
      setPhase("download");
    } else if (nextMetrics.ping !== null) {
      setPhase("download");
    }
  };

  const startTest = () => {
    if (testing) return;

    setMetrics(emptyMetrics);
    setError("");
    setStatus("Connecting to test server...");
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

      if (running) {
        setStatus("Measuring your connection...");
      }
    };

    engine.onResultsChange = () => {
      updateMetrics(engine.results);
    };

    engine.onError = (message, code) => {
      setError(
        code ? `${message} (HTTP ${code})` : message
      );
    };

    engine.onFinish = (results) => {
      updateMetrics(results);
      setTesting(false);
      setPhase("done");
      setStatus("Test completed");
      engineRef.current = null;
    };

    try {
      engine.play();
    } catch {
      setTesting(false);
      setPhase("ready");
      setStatus("Test failed");
      setError("Could not start the speed test. Please try again.");
      engineRef.current = null;
    }
  };

  const progress =
    metrics.download === null
      ? 0
      : Math.min(metrics.download / 1000, 1) * 100;

  const quality = getQuality(metrics);

  const phases = [
    { id: "ping", label: "PING" },
    { id: "download", label: "DOWNLOAD" },
    { id: "upload", label: "UPLOAD" },
  ];

  const phaseOrder = ["ready", "ping", "download", "upload", "done"];
  const currentPhaseIndex = phaseOrder.indexOf(phase);

  return (
    <div className="app">
      <header className="navbar">
        <a href="#" className="brand">
          <span className="brand-icon">
            <Activity size={21} />
          </span>
          NETORA<span className="brand-dot">.</span>
        </a>

        <nav>
          <a className="nav-active" href="#">Speed test</a>
          <a href="#about">About</a>
        </nav>

        <div className="language">EN</div>
      </header>

      <main>
        <section className="hero">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            INTERNET PERFORMANCE
          </div>

          <h1>
            Know your <span>speed.</span>
          </h1>

          <p className="hero-description">
            A simple way to understand your internet connection.
            <br className="desktop-break" />
            Measure your connection with NETORA.
          </p>
        </section>

        <section className="dashboard">
          <div className="dashboard-header">
            <div>
              <div className="section-label">
                YOUR CONNECTION
              </div>

              <div className="connection-status">
                <span className="online-dot" />
                {status}
              </div>
            </div>

            <div className="connection-type">
              <Radio size={16} />
              LIVE TEST
            </div>
          </div>

          <div className="dashboard-content">
            <div className="speed-section">
              <div className="speed-label">
                DOWNLOAD SPEED
              </div>

              <div className="speedometer">
                <svg
                  viewBox="0 0 300 190"
                  className="speed-svg"
                >
                  <defs>
                    <linearGradient
                      id="speedGradient"
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="0"
                    >
                      <stop offset="0%" stopColor="#2563eb" />
                      <stop offset="100%" stopColor="#60a5fa" />
                    </linearGradient>
                  </defs>

                  <path
                    d="M 35 165 A 115 115 0 1 1 265 165"
                    className="speed-track"
                  />

                  <path
                    d="M 35 165 A 115 115 0 1 1 265 165"
                    className="speed-progress"
                    style={{
                      strokeDasharray: `${progress * 3.61} 500`,
                      transition: "stroke-dasharray 0.5s ease",
                    }}
                  />
                </svg>

                <div className="speed-value">
                  <Gauge size={23} />
                  <strong>
                    {formatValue(metrics.download)}
                  </strong>
                  <span>Mbps</span>
                </div>
              </div>

              <button
                className="start-button"
                onClick={startTest}
                disabled={testing}
              >
                {testing ? (
                  <Activity size={19} />
                ) : phase === "done" ? (
                  <RotateCcw size={19} />
                ) : (
                  <Zap size={19} />
                )}

                {testing
                  ? "TESTING..."
                  : phase === "done"
                    ? "TEST AGAIN"
                    : "START SPEED TEST"}
              </button>

              <div className="speed-note">
                <Activity size={13} />
                {testing
                  ? "Measuring real network performance"
                  : phase === "done"
                    ? "Test completed. You can run it again."
                    : "Press to measure your internet speed"}
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  gap: "8px",
                  marginTop: "24px",
                  flexWrap: "wrap",
                }}
              >
                {phases.map((item) => {
                  const itemIndex = phaseOrder.indexOf(item.id);
                  const completed =
                    phase === "done" ||
                    currentPhaseIndex > itemIndex;

                  const active = phase === item.id;

                  return (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "5px",
                        padding: "8px 10px",
                        borderRadius: "8px",
                        background: active
                          ? "#eaf1ff"
                          : completed
                            ? "#eaf8f0"
                            : "#f4f6fa",
                        color: active
                          ? "#2563eb"
                          : completed
                            ? "#16a36a"
                            : "#94a3b8",
                        fontSize: "10px",
                        fontWeight: 700,
                      }}
                    >
                      {completed ? (
                        <CheckCircle2 size={13} />
                      ) : (
                        <span
                          style={{
                            width: "7px",
                            height: "7px",
                            borderRadius: "50%",
                            background: "currentColor",
                          }}
                        />
                      )}
                      {item.label}
                    </div>
                  );
                })}
              </div>

              {error && (
                <div
                  style={{
                    color: "#d34b4b",
                    fontSize: "11px",
                    marginTop: "12px",
                    overflowWrap: "anywhere",
                  }}
                >
                  {error}
                </div>
              )}
            </div>

            <div className="divider-vertical" />

            <div className="results-section">
              <div className="section-label">
                TEST RESULTS
              </div>

              <div className="result-item">
                <div className="result-icon download-icon">
                  <ArrowDown size={20} />
                </div>

                <div className="result-info">
                  <span>Download</span>
                  <strong>
                    {formatValue(metrics.download)}
                    <small> Mbps</small>
                  </strong>
                </div>
              </div>

              <div className="result-item">
                <div className="result-icon upload-icon">
                  <ArrowUp size={20} />
                </div>

                <div className="result-info">
                  <span>Upload</span>
                  <strong>
                    {formatValue(metrics.upload)}
                    <small> Mbps</small>
                  </strong>
                </div>
              </div>

              <div className="result-item">
                <div className="result-icon ping-icon">
                  <Globe2 size={20} />
                </div>

                <div className="result-info">
                  <span>Ping</span>
                  <strong>
                    {formatValue(metrics.ping)}
                    <small> ms</small>
                  </strong>
                </div>
              </div>

              <div className="result-item">
                <div className="result-icon jitter-icon">
                  <Activity size={20} />
                </div>

                <div className="result-info">
                  <span>Jitter</span>
                  <strong>
                    {formatValue(metrics.jitter)}
                    <small> ms</small>
                  </strong>
                </div>
              </div>

              <div
                style={{
                  marginTop: "20px",
                  padding: "15px",
                  background: "#f7f9fc",
                  borderRadius: "12px",
                  border: "1px solid #edf0f5",
                }}
              >
                <div
                  style={{
                    fontSize: "10px",
                    color: "#929eb1",
                    fontWeight: 700,
                    letterSpacing: "1px",
                    marginBottom: "8px",
                  }}
                >
                  CONNECTION QUALITY
                </div>

                <div
                  style={{
                    color: quality.color,
                    fontSize: "19px",
                    fontWeight: 800,
                    marginBottom: "5px",
                  }}
                >
                  {quality.label}
                </div>

                <div
                  style={{
                    fontSize: "11px",
                    color: "#8491a5",
                    lineHeight: 1.5,
                  }}
                >
                  {quality.description}
                </div>
              </div>
            </div>
          </div>

          <div
            className="dashboard-footer"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "18px",
              justifyContent: "space-between",
            }}
          >
            <div>
              <Wifi size={16} />
              <span>Provider</span>
              <strong>{networkInfo.isp}</strong>
            </div>

            <div>
              <MapPin size={16} />
              <span>Location</span>
              <strong>{networkInfo.location}</strong>
            </div>

            <div>
              <Globe2 size={16} />
              <span>Test server</span>
              <strong>Cloudflare Network</strong>
            </div>

            <span className="footer-tag">
              NETORA ENGINE
            </span>
          </div>
        </section>

        <section className="features" id="about">
          <div className="feature">
            <div className="feature-icon">
              <Zap size={20} />
            </div>

            <div>
              <strong>Fast</strong>
              <span>Simple testing experience</span>
            </div>
          </div>

          <div className="feature">
            <div className="feature-icon">
              <Gauge size={20} />
            </div>

            <div>
              <strong>Accurate</strong>
              <span>Real connection measurements</span>
            </div>
          </div>

          <div className="feature">
            <div className="feature-icon">
              <Activity size={20} />
            </div>

            <div>
              <strong>Simple</strong>
              <span>Everything in one place</span>
            </div>
          </div>
        </section>

        <p
          style={{
            maxWidth: "700px",
            margin: "0 auto 35px",
            textAlign: "center",
            color: "#929eb1",
            fontSize: "10px",
            lineHeight: 1.7,
          }}
        >
          Speed measurements use Cloudflare's network.
          Cloudflare may collect completed measurements for
          aggregated internet connection quality insights.
          Provider and approximate location are detected
          through ipwho.is using your public IP address.
        </p>
      </main>

      <footer className="footer">
        <a href="#" className="footer-brand">
          NETORA<span>.</span>
        </a>

        <span>Created by Bestygen Squad</span>
        <span>© 2026 NETORA</span>
      </footer>
    </div>
  );
}

export default App;
