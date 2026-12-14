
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
  Gamepad2,
  Video,
  MonitorPlay,
  Phone,
  Server,
  Network,
  ShieldCheck,
  Eye,
  EyeOff,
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
};

type TestPhase = "ready" | "ping" | "download" | "upload" | "done";

type TaskType = "gaming" | "calls" | "streaming" | "video";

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
};

function formatValue(value: number | null, digits = 1) {
  return value === null || !Number.isFinite(value)
    ? "--"
    : value.toFixed(digits);
}

function getQuality(metrics: Metrics) {
  if (metrics.download === null || metrics.ping === null) {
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

function getTaskResult(metrics: Metrics, task: TaskType) {
  if (
    metrics.download === null ||
    metrics.upload === null ||
    metrics.ping === null
  ) {
    return {
      label: "Waiting for test",
      description: "Complete a speed test to get your assessment.",
      color: "#94a3b8",
    };
  }

  const download = metrics.download;
  const upload = metrics.upload;
  const ping = metrics.ping;
  const jitter = metrics.jitter ?? 0;

  if (task === "gaming") {
    if (ping <= 30 && jitter <= 10 && download >= 10) {
      return {
        label: "Excellent",
        description: "Low latency and stable connection for online games.",
        color: "#16a36a",
      };
    }

    if (ping <= 60 && jitter <= 20 && download >= 5) {
      return {
        label: "Good",
        description: "Suitable for many online games.",
        color: "#2563eb",
      };
    }

    return {
      label: "May be limited",
      description: "High latency or jitter may affect online gameplay.",
      color: "#d97706",
    };
  }

  if (task === "calls") {
    if (download >= 10 && upload >= 5 && ping <= 60 && jitter <= 20) {
      return {
        label: "Excellent",
        description: "Your connection looks suitable for video calls.",
        color: "#16a36a",
      };
    }

    if (download >= 3 && upload >= 2 && ping <= 100) {
      return {
        label: "Good",
        description: "Most standard video calls should work.",
        color: "#2563eb",
      };
    }

    return {
      label: "May be limited",
      description: "Video calls may experience quality issues.",
      color: "#d97706",
    };
  }

  if (task === "streaming") {
    if (download >= 25) {
      return {
        label: "Excellent",
        description: "Good download capacity for high-resolution streaming.",
        color: "#16a36a",
      };
    }

    if (download >= 10) {
      return {
        label: "Good",
        description: "Suitable for many HD streaming services.",
        color: "#2563eb",
      };
    }

    if (download >= 5) {
      return {
        label: "Average",
        description: "Lower video quality may be needed.",
        color: "#d97706",
      };
    }

    return {
      label: "Limited",
      description: "Your download speed may be too low for smooth streaming.",
      color: "#dc5555",
    };
  }

  if (download >= 50) {
    return {
      label: "Excellent",
      description: "Good download capacity for large video files.",
      color: "#16a36a",
    };
  }

  if (download >= 15) {
    return {
      label: "Good",
      description: "Suitable for many everyday video downloads.",
      color: "#2563eb",
    };
  }

  return {
    label: "Limited",
    description: "Large video files may take longer to download.",
    color: "#d97706",
  };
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

        const connection = (
          navigator as Navigator & {
            connection?: {
              type?: string;
              effectiveType?: string;
            };
          }
        ).connection;

        const browserConnection = connection?.type;
        const effectiveType = connection?.effectiveType;

        let connectionType = "Not reported by browser";

        if (browserConnection) {
          connectionType = browserConnection.toUpperCase();
        } else if (effectiveType) {
          connectionType = effectiveType.toUpperCase();
        } else if (data.connection?.type) {
          connectionType = data.connection.type;
        }

        if (data.success) {
          setNetworkInfo({
            ip: data.ip || "Unavailable",
            isp: data.connection?.isp || "Unknown provider",
            location:
              [data.city, data.region, data.country]
                .filter(Boolean)
                .join(", ") || "Unknown location",
            connectionType,
          });
        } else {
          setNetworkInfo({
            ...emptyNetwork,
            ip: "Unavailable",
            isp: "Unavailable",
            location: "Unavailable",
            connectionType,
          });
        }
      } catch {
        if (!active) return;

        setNetworkInfo({
          ip: "Unavailable",
          isp: "Unavailable",
          location: "Unavailable",
          connectionType: "Unavailable",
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
    const downloadPing = results.getDownLoadedLatency?.();
    const uploadPing = results.getUpLoadedLatency?.();

    const nextMetrics: Metrics = {
      download: download != null ? download / 1_000_000 : null,
      upload: upload != null ? upload / 1_000_000 : null,
      ping: ping ?? null,
      jitter: jitter ?? null,
      downloadPing: downloadPing ?? null,
      uploadPing: uploadPing ?? null,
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
      setError(code ? `${message} (HTTP ${code})` : message);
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
  const taskResult = getTaskResult(metrics, selectedTask);

  const phases = [
    { id: "ping", label: "PING" },
    { id: "download", label: "DOWNLOAD" },
    { id: "upload", label: "UPLOAD" },
  ];

  const phaseOrder = ["ready", "ping", "download", "upload", "done"];
  const currentPhaseIndex = phaseOrder.indexOf(phase);

  const tasks = [
    {
      id: "gaming" as const,
      label: "Online gaming",
      icon: Gamepad2,
      description: "Latency and stability",
    },
    {
      id: "calls" as const,
      label: "Video calls",
      icon: Phone,
      description: "Download and upload",
    },
    {
      id: "streaming" as const,
      label: "Streaming",
      icon: MonitorPlay,
      description: "Download speed",
    },
    {
      id: "video" as const,
      label: "Video downloads",
      icon: Video,
      description: "Download capacity",
    },
  ];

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
          <a href="#diagnostics">Diagnostics</a>
          <a href="#network">Network</a>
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
                <svg viewBox="0 0 300 190" className="speed-svg">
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
                  <strong>{formatValue(metrics.download)}</strong>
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

              <div className="phase-list">
                {phases.map((item) => {
                  const itemIndex = phaseOrder.indexOf(item.id);
                  const completed =
                    phase === "done" ||
                    currentPhaseIndex > itemIndex;

                  const active = phase === item.id;

                  return (
                    <div
                      key={item.id}
                      className={`phase-chip ${
                        active ? "active" : completed ? "completed" : ""
                      }`}
                    >
                      {completed ? (
                        <CheckCircle2 size={13} />
                      ) : (
                        <span className="phase-dot" />
                      )}
                      {item.label}
                    </div>
                  );
                })}
              </div>

              {error && <div className="error-message">{error}</div>}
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

              <div className="quality-card">
                <div className="quality-heading">
                  CONNECTION QUALITY
                </div>
                <div className="quality-value" style={{ color: quality.color }}>
                  {quality.label}
                </div>
                <div className="quality-description">
                  {quality.description}
                </div>
              </div>
            </div>
          </div>

          <div className="dashboard-footer">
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
              <Server size={16} />
              <span>Test server</span>
              <strong>Cloudflare automatic edge</strong>
            </div>

            <span className="footer-tag">NETORA ENGINE</span>
          </div>
        </section>

        <section className="diagnostics-section" id="diagnostics">
          <div className="section-heading">
            <div className="section-label">SMART DIAGNOSTICS</div>
            <h2>How well does your internet perform?</h2>
            <p>
              Check whether your connection is suitable for different online
              activities.
            </p>
          </div>

          <div className="task-layout">
            <div className="task-list">
              {tasks.map((task) => {
                const Icon = task.icon;

                return (
                  <button
                    key={task.id}
                    className={`task-button ${
                      selectedTask === task.id ? "selected" : ""
                    }`}
                    onClick={() => setSelectedTask(task.id)}
                  >
                    <span className="task-icon">
                      <Icon size={20} />
                    </span>
                    <span className="task-text">
                      <strong>{task.label}</strong>
                      <small>{task.description}</small>
                    </span>
                    <span className="task-arrow">›</span>
                  </button>
                );
              })}
            </div>

            <div className="task-result-card">
              <div className="task-result-top">
                <span>ACTIVITY ASSESSMENT</span>
                <ShieldCheck size={19} />
              </div>

              <h3>
                {tasks.find((task) => task.id === selectedTask)?.label}
              </h3>

              <div
                className="task-result-status"
                style={{ color: taskResult.color }}
              >
                {taskResult.label}
              </div>

              <p>{taskResult.description}</p>

              <div className="task-result-metrics">
                <div>
                  <span>Download</span>
                  <strong>{formatValue(metrics.download)} Mbps</strong>
                </div>
                <div>
                  <span>Upload</span>
                  <strong>{formatValue(metrics.upload)} Mbps</strong>
                </div>
                <div>
                  <span>Ping</span>
                  <strong>{formatValue(metrics.ping)} ms</strong>
                </div>
              </div>

              <div className="assessment-note">
                These are approximate assessments based on measured speeds
                and latency. Actual performance also depends on the service
                and its requirements.
              </div>
            </div>
          </div>
        </section>

        <section className="network-section" id="network">
          <div className="section-heading">
            <div className="section-label">NETWORK INFORMATION</div>
            <h2>Your connection details.</h2>
            <p>
              Information detected using your public IP address and browser.
            </p>
          </div>

          <div className="network-grid">
            <div className="network-card">
              <div className="network-card-icon">
                <Globe2 size={20} />
              </div>
              <span>Public IP address</span>
              <div className="network-card-value ip-value">
                {showIp ? networkInfo.ip : "•••.•••.•••.•••"}
                <button
                  className="ip-toggle"
                  onClick={() => setShowIp((value) => !value)}
                  aria-label={showIp ? "Hide IP address" : "Show IP address"}
                >
                  {showIp ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="network-card">
              <div className="network-card-icon">
                <Wifi size={20} />
              </div>
              <span>Internet provider</span>
              <strong className="network-card-value">{networkInfo.isp}</strong>
            </div>

            <div className="network-card">
              <div className="network-card-icon">
                <MapPin size={20} />
              </div>
              <span>Approximate location</span>
              <strong className="network-card-value">
                {networkInfo.location}
              </strong>
            </div>

            <div className="network-card">
              <div className="network-card-icon">
                <Network size={20} />
              </div>
              <span>Connection type</span>
              <strong className="network-card-value">
                {networkInfo.connectionType}
              </strong>
            </div>
          </div>

          <div className="server-card">
            <div className="server-card-icon">
              <Server size={21} />
            </div>
            <div className="server-card-content">
              <span>TEST SERVER</span>
              <strong>Cloudflare global network</strong>
              <p>
                Cloudflare automatically routes the test to an available
                nearby network location. Manual server selection is not
                supported by this test engine.
              </p>
            </div>
            <span className="server-status">
              <span className="online-dot" />
              Automatic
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

        <p className="privacy-note">
          Speed measurements use Cloudflare's network. Cloudflare may collect
          completed measurements for aggregated internet connection quality
          insights. Provider, public IP and approximate location are detected
          through ipwho.is. Your IP address is hidden on screen by default.
          Connection type depends on browser support.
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
