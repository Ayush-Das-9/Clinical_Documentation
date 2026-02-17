import React, { useState, useEffect, useCallback } from "react";

// ── Card config ──────────────────────────────────────────────
const CARD_CONFIG = [
  {
    key: "previous_problem",
    title: "Previous Problem",
    icon: "⚠️",
    cardClass: "card-problem",
    tooltip: "Ongoing issues and past medical history",
    delayClass: "delay-1",
  },
  {
    key: "test_report_changes",
    title: "Test Report Changes",
    icon: "🧪",
    cardClass: "card-test",
    tooltip: "Significant changes and abnormal values in reports",
    delayClass: "delay-2",
  },
  {
    key: "important_medicine",
    title: "Important Medicine",
    icon: "💊",
    cardClass: "card-medicine",
    tooltip: "Key medications indicating primary treatment",
    delayClass: "delay-3",
  },
];

// ── Helpers ──────────────────────────────────────────────────

/** Count words in a string */
function wordCount(text) {
  if (!text || typeof text !== "string") return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/** Check if a value should be treated as empty */
function isEmpty(val) {
  if (val === null || val === undefined) return true;
  if (typeof val === "string") {
    const trimmed = val.trim().toLowerCase();
    return trimmed === "" || trimmed === "none noted";
  }
  return false;
}

/** Highlight abnormal medical values (numbers, percentages, units) */
function highlightAbnormalValues(text) {
  if (!text) return text;
  return text.replace(
    /\b\d+\.?\d*\s*\/?\s*\d*\.?\d*\s*(%|mg\/dL|mmHg|mg|units|mL|g\/dL|mm|IU|mcg)\b/gi,
    '<mark class="highlight-value">$&</mark>'
  );
}

/** Split medicine text into individual items */
function parseMedicines(text) {
  if (!text) return [];
  let cleaned = text.replace(/\d+\.\s+/g, "\n");
  return cleaned
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Highlight search matches in text, returning React elements */
function highlightSearch(text, searchTerm) {
  if (!searchTerm || !text) return text;
  const escaped = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = text.split(regex);
  return parts.map((part, i) =>
    regex.test(part)
      ? React.createElement("mark", { key: i, className: "highlight-search" }, part)
      : part
  );
}

// ── Toast Component ──────────────────────────────────────────
function Toast({ message, visible }) {
  if (!visible) return null;
  return React.createElement(
    "div",
    { className: `toast ${visible ? "toast-show" : ""}` },
    message
  );
}

// ── Skeleton Card ────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="card skeleton-card">
      <div className="skeleton skeleton-line" style={{ width: "60%", height: "24px" }}></div>
      <div className="card-content">
        <div className="skeleton skeleton-line" style={{ width: "100%", height: "14px" }}></div>
        <div className="skeleton skeleton-line" style={{ width: "90%", height: "14px" }}></div>
        <div className="skeleton skeleton-line" style={{ width: "75%", height: "14px" }}></div>
        <div className="skeleton skeleton-line" style={{ width: "85%", height: "14px" }}></div>
      </div>
    </div>
  );
}

// ── MedicalCard Component ────────────────────────────────────
function MedicalCard({ config, value, searchTerm, onCopy }) {
  const [collapsed, setCollapsed] = useState(false);
  const isEmptyVal = isEmpty(value);
  const words = wordCount(value);

  const handleCopy = (e) => {
    e.stopPropagation();
    const textToCopy = value || "";
    navigator.clipboard.writeText(textToCopy).then(() => {
      onCopy();
    });
  };

  const toggleCollapse = () => setCollapsed((c) => !c);

  /** Render card body content based on card type */
  const renderContent = () => {
    if (isEmptyVal) {
      return (
        <div className="empty-state">
          <span className="empty-state-icon">📭</span>
          <p>No data available</p>
        </div>
      );
    }

    // Medicine card → bulleted list
    if (config.key === "important_medicine") {
      const items = parseMedicines(value);
      return (
        <ul className="medicine-list">
          {items.map((item, i) => (
            <li key={i}>{highlightSearch(item, searchTerm)}</li>
          ))}
        </ul>
      );
    }

    // Test report card → highlight abnormal values, then search
    if (config.key === "test_report_changes") {
      const htmlWithHighlights = highlightAbnormalValues(value);
      if (searchTerm) {
        const escaped = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const withSearch = htmlWithHighlights.replace(
          new RegExp(`(${escaped})`, "gi"),
          '<mark class="highlight-search">$1</mark>'
        );
        return <p dangerouslySetInnerHTML={{ __html: withSearch }} />;
      }
      return <p dangerouslySetInnerHTML={{ __html: htmlWithHighlights }} />;
    }

    // Default (problem card) → plain text with search highlights
    return <p>{highlightSearch(value, searchTerm)}</p>;
  };

  return (
    <div className={`card ${config.cardClass} fade-in ${config.delayClass}`}>
      <div className="card-header" onClick={toggleCollapse}>
        <h2 className="tooltip" data-tooltip={config.tooltip}>
          <span className="card-icon">{config.icon}</span>
          {config.title}
          <span className="collapse-indicator">{collapsed ? "▶" : "▼"}</span>
        </h2>
        <div className="card-actions">
          <span className="badge">{words} words</span>
          <button
            className="btn-icon btn-copy"
            onClick={handleCopy}
            title="Copy to clipboard"
            aria-label="Copy to clipboard"
          >
            📋
          </button>
        </div>
      </div>
      <div className={`card-content ${collapsed ? "collapsed" : ""}`}>
        {renderContent()}
      </div>
    </div>
  );
}

// ── App Component ────────────────────────────────────────────
function App({ data }) {
  const [darkMode, setDarkMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  // Sync dark mode to <html> attribute
  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      darkMode ? "dark" : "light"
    );
  }, [darkMode]);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 2000);
  }, []);

  const handleCopy = useCallback(() => {
    showToast("Copied!");
  }, [showToast]);

  const toggleLoading = () => {
    setIsLoading((v) => !v);
  };

  // Format extraction timestamp
  const extractionTime = new Date();
  const formattedTime = extractionTime.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-top">
          <h1 className="header-title">🏥 Clinical Summary Viewer</h1>
          <div className="header-controls">
            <button
              className="btn btn-toggle"
              onClick={toggleLoading}
              title="Toggle skeleton loading demo"
            >
              {isLoading ? "⏳ Loading…" : "⏳ Simulate Loading"}
            </button>
            <button
              className="btn btn-print"
              onClick={() => window.print()}
              title="Print summary"
            >
              🖨️ Print Summary
            </button>
            <button
              className="btn btn-dark-mode"
              onClick={() => setDarkMode((d) => !d)}
              title="Toggle dark mode"
            >
              {darkMode ? "☀️ Light" : "🌙 Dark"}
            </button>
          </div>
        </div>
        <div className="header-search">
          <input
            type="text"
            className="search-input"
            placeholder="🔍 Search across all cards…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search clinical summary"
          />
        </div>
      </header>

      {/* Cards */}
      <main className="cards-container">
        {isLoading
          ? CARD_CONFIG.map((cfg) => <SkeletonCard key={cfg.key} />)
          : CARD_CONFIG.map((cfg) => (
              <MedicalCard
                key={cfg.key}
                config={cfg}
                value={data[cfg.key]}
                searchTerm={searchTerm}
                onCopy={handleCopy}
              />
            ))}
      </main>

      {/* Timestamp */}
      <footer className="timestamp">
        Extracted on: {formattedTime}
      </footer>

      {/* Toast */}
      <Toast message={toastMessage} visible={toastVisible} />
    </div>
  );
}

export default App;
