import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Activity,
  ArrowDown,
  ArrowUp,
  Gauge,
  Globe2,
  Network,
  Radio,
  ShieldCheck,
  Wifi,
  Zap,
} from "lucide-react";

export default function EnhancementLayer() {
  const [mounted, setMounted] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setMounted(true);

    const updateTheme = () => {
      const app = document.querySelector(".app");
      setDark(app?.classList.contains("dark") ?? false);
    };

    updateTheme();

    const app = document.querySelector(".app");

    if (!app) return;

    const observer = new MutationObserver(updateTheme);

    observer.observe(app, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  if (!mounted) return null;

  const aboutSection = document.querySelector(".about-section");

  const visual = (
    <div className={`netora-enhancement-layer ${dark ? "dark" : ""}`}>
      <div className="netora-visual-grid">
        <div className="netora-visual-card netora-globe-card">
          <div className="netora-visual-card-heading">
            <Globe2 size={18} />
            <span>GLOBAL NETWORK</span>
          </div>

          <div className="netora-globe">
            <div className="netora-globe-ring ring-one" />
            <div className="netora-globe-ring ring-two" />
            <div className="netora-globe-ring ring-three" />

            <div className="netora-globe-core">
              <Network size={38} />
            </div>

            <span className="netora-node node-one" />
            <span className="netora-node node-two" />
            <span className="netora-node node-three" />
            <span className="netora-node node-four" />
          </div>

          <div className="netora-visual-caption">
            <span className="netora-live-dot" />
            Network visualization
          </div>
        </div>

        <div className="netora-visual-card netora-speed-card">
          <div className="netora-visual-card-heading">
            <Gauge size={18} />
            <span>CONNECTION PERFORMANCE</span>
          </div>

          <div className="netora-speed-visual">
            <div className="netora-speed-circle">
              <div className="netora-speed-circle-inner">
                <Zap size={27} />
                <strong>NETORA</strong>
                <span>PERFORMANCE</span>
              </div>
            </div>
          </div>

          <div className="netora-speed-indicators">
            <div>
              <ArrowDown size={16} />
              <span>Download</span>
            </div>
            <div>
              <ArrowUp size={16} />
              <span>Upload</span>
            </div>
            <div>
              <Activity size={16} />
              <span>Latency</span>
            </div>
          </div>
        </div>

        <div className="netora-visual-card netora-network-card">
          <div className="netora-visual-card-heading">
            <Radio size={18} />
            <span>NETWORK STATUS</span>
          </div>

          <div className="netora-network-status">
            <div className="netora-network-icon">
              <Wifi size={28} />
            </div>

            <div>
              <strong>Connected</strong>
              <span>Network visualization</span>
            </div>

            <span className="netora-status-indicator" />
          </div>

          <div className="netora-network-lines">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>

          <div className="netora-network-footer">
            <ShieldCheck size={16} />
            NETORA Network Diagnostics
          </div>
        </div>
      </div>
    </div>
  );

  if (!aboutSection) return null;

  return createPortal(visual, aboutSection);
}