import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./App.css";
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  LinkIcon,
  MoonIcon,
  SpinnerIcon,
  SunIcon,
  XIcon,
} from "./components/icons/icons.jsx";
import Skeleton from "./components/skeleton/skeleton.jsx";

const APIRoute = "https://savify-backend-xppd.onrender.com";

/* ── Helpers ─────────────────────────────────── */
const getPlatform = (url) => {
  if (!url) return null;
  if (url.includes("youtube.com") || url.includes("youtu.be")) return "YouTube";
  if (url.includes("instagram.com")) return "Instagram";
  if (url.includes("twitter.com") || url.includes("x.com")) return "Twitter/X";
  if (url.includes("tiktok.com")) return "TikTok";
  return "Video";
};

const isValidUrl = (str) => {
  try {
    new URL(str);
    return true;
  } catch {
    return false;
  }
};

/* ── Platform Badge ──────────────────────────── */
const PlatformBadge = ({ platform }) => {
  const classMap = {
    YouTube: "badge badge-youtube",
    Instagram: "badge badge-instagram",
    Video: "badge badge-default",
  };
  return (
    <span className={classMap[platform] || "badge badge-default"}>
      {platform}
    </span>
  );
};

export default function App() {
  const [dark, setDark] = useState(false);
  const [inputUrl, setInputUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [mediaType, setMediaType] = useState(null);
  const [format, setFormat] = useState(null);
  const [resolution, setResolution] = useState(null);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  const platform = getPlatform(inputUrl);
  const hasPreview = !!(thumbnailUrl && title);

  useEffect(() => {
    if (thumbnailUrl) {
      containerRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [thumbnailUrl]);

  useEffect(() => {
    if (!inputRef.current?.value) {
      setInputUrl("");
      setThumbnailUrl("");
    }
  }, [inputRef.current?.value]);

  const handleFetch = async () => {
    if (!inputUrl.trim()) {
      setError("Please paste a video URL first.");
      return;
    }
    if (!isValidUrl(inputUrl)) {
      setError("That doesn't look like a valid URL.");
      return;
    }
    setError("");
    setIsLoading(true);
    setThumbnailUrl("");
    setTitle("");
    setMediaType(null);
    setFormat(null);
    setResolution(null);
    try {
      const res = await fetch(
        `${APIRoute}/get-thumbnail-url?url=${encodeURIComponent(inputUrl)}`,
      );
      if (res.ok) {
        const data = await res.json();
        setThumbnailUrl(data.thumbnail_url);
        setTitle(data.title);
      } else {
        const err = await res.json();
        setError(err.detail || "Could not fetch video details. Check the URL.");
      }
    } catch {
      setError("Network error. Make sure the backend is running.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!format) {
      setError("Please select a format first.");
      return;
    }
    setError("");
    setIsDownloading(true);
    setDownloadProgress(0);
    const timer = setInterval(() => {
      setDownloadProgress((p) => (p < 85 ? p + Math.random() * 12 : p));
    }, 400);
    try {
      const payload = {
        url: inputUrl,
        resolution: resolution || "1080p",
        format,
      };
      const res = await fetch(`${APIRoute}/download`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      clearInterval(timer);
      setDownloadProgress(100);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${title}.${format}`;
      a.click();
      window.URL.revokeObjectURL(url);
      setTimeout(() => {
        setIsDownloading(false);
        setDownloadProgress(0);
        setThumbnailUrl("");
        setInputUrl("");
        setTitle("");
        setMediaType(null);
        setFormat(null);
        setResolution(null);
      }, 800);
    } catch {
      clearInterval(timer);
      setError("Download failed. Please try again.");
      setIsDownloading(false);
      setDownloadProgress(0);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(inputUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleClear = () => {
    setInputUrl("");
    setThumbnailUrl("");
    setTitle("");
    setError("");
    setMediaType(null);
    setFormat(null);
    setResolution(null);
    inputRef.current?.focus();
  };

  const handleMediaType = (type) => {
    setMediaType(type);
    if (type === "audio") {
      setFormat("mp3");
      setResolution(null);
    } else {
      setFormat(null);
      setResolution("1080p");
    }
  };

  const canDownload = format && !isDownloading;

  return (
    <div className="app-root dark">
      {/* ── Navbar ── */}
      <nav className="navbar">
        <motion.div
          className="nav-brand"
          initial={{ opacity: 0, y: -100 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            type: "spring",
            damping: 7,
          }}
        >
          <div className="nav-logo">
            <DownloadIcon />
          </div>
          <span className="nav-title">Savify</span>
        </motion.div>
        {/* <button
          className="theme-toggle"
          onClick={() => setDark((d) => !d)}
          title="Toggle theme"
        >
          {dark ? <SunIcon /> : <MoonIcon />}
        </button> */}
      </nav>

      {/* ── Hero ── */}
      <section className="hero">
        <motion.div
          className="hero-inner"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
        >
          <div className="hero-pill">
            <span className="hero-dot" />
            Free · No sign-up required
          </div>
          <h1 className="hero-heading">
            Download Videos <span className="hero-gradient">Instantly</span>
          </h1>
          <p className="hero-sub">
            Paste any Instagram link and download as MP4 or MP3 in seconds — no
            fluff, no ads.
          </p>
        </motion.div>
      </section>

      {/* ── Main ── */}
      <main className="main-content" ref={containerRef}>
        <motion.div
          className="card-wrapper"
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.15, ease: "easeOut" }}
        >
          <motion.div
            className="glass-card"
            initial={{ opacity: 0, x: -32 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            {/* URL Input Row */}
            <div className="input-row">
              <div className="input-wrap">
                <span className="input-icon">
                  <LinkIcon />
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  className="url-input"
                  value={inputUrl}
                  onChange={(e) => {
                    setInputUrl(e.target.value);
                    setError("");
                  }}
                  onKeyDown={(e) =>
                    e.key === "Enter" && !hasPreview && handleFetch()
                  }
                  placeholder="Paste Instagram URL…"
                />
                {inputUrl && (
                  <div className="input-actions">
                    <button
                      className="icon-btn"
                      onClick={handleCopy}
                      title="Copy URL"
                    >
                      {copied ? <CheckIcon /> : <CopyIcon />}
                    </button>
                    <button
                      className="icon-btn"
                      onClick={handleClear}
                      title="Clear"
                    >
                      <XIcon />
                    </button>
                  </div>
                )}
              </div>

              {!hasPreview && (
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  className={`fetch-btn${isLoading ? " fetch-btn--loading" : ""}`}
                  onClick={handleFetch}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="btn-content">
                      <SpinnerIcon /> Fetching
                    </span>
                  ) : (
                    "Fetch"
                  )}
                </motion.button>
              )}
            </div>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div
                  className="error-banner"
                  initial={{ opacity: 0, height: 0, marginTop: 0 }}
                  animate={{ opacity: 1, height: "auto", marginTop: 12 }}
                  exit={{ opacity: 0, height: 0, marginTop: 0 }}
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Skeleton */}
            <AnimatePresence>
              {isLoading && (
                <motion.div
                  className="skeleton-wrap"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <Skeleton style={{ height: "180px", borderRadius: "12px" }} />
                  <Skeleton
                    style={{
                      height: "16px",
                      width: "75%",
                      marginTop: "14px",
                      borderRadius: "8px",
                    }}
                  />
                  <Skeleton
                    style={{
                      height: "12px",
                      width: "50%",
                      marginTop: "10px",
                      borderRadius: "8px",
                    }}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Preview */}
            <AnimatePresence>
              {hasPreview && !isLoading && (
                <motion.div
                  className="preview-section"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                >
                  {/* Thumbnail */}
                  <div className="thumbnail-wrap">
                    <img
                      src={thumbnailUrl}
                      alt={title}
                      className="thumbnail-img"
                    />
                  </div>

                  {/* Meta */}
                  <div className="meta-row">
                    <p className="video-title">{title}</p>
                    <div className="meta-sub">
                      {platform && <PlatformBadge platform={platform} />}
                      <span className="url-truncated">{inputUrl}</span>
                    </div>
                  </div>

                  <div className="divider" />

                  {/* Media type */}
                  <div className="section-block">
                    <p className="section-label">Download as</p>
                    <div className="type-grid">
                      {[
                        {
                          type: "video",
                          emoji: "🎬",
                          label: "Video",
                          sub: "MP4 / MKV",
                        },
                        {
                          type: "audio",
                          emoji: "🎵",
                          label: "Audio",
                          sub: "MP3",
                        },
                      ].map(({ type, emoji, label, sub }) => (
                        <button
                          key={type}
                          onClick={() => handleMediaType(type)}
                          className={`type-btn${mediaType === type ? " type-btn--active" : ""}`}
                        >
                          <span className="type-label">
                            {emoji} {label}
                          </span>
                          <span className="type-sub">{sub}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Video options */}
                  <AnimatePresence>
                    {mediaType === "video" && (
                      <motion.div
                        className="options-block"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        style={{ overflow: "hidden" }}
                      >
                        {!inputUrl.includes("instagram") && (
                          <>
                            <p className="section-label">Quality</p>
                            <div className="option-grid three-col">
                              {["1080p", "720p", "480p"].map((q) => (
                                <button
                                  key={q}
                                  onClick={() => setResolution(q)}
                                  className={`option-btn${resolution === q ? " option-btn--quality" : ""}`}
                                >
                                  {q}
                                </button>
                              ))}
                            </div>
                          </>
                        )}
                        <p
                          className="section-label"
                          style={{ marginTop: "16px" }}
                        >
                          Container
                        </p>
                        <div className="option-grid two-col">
                          {["mp4", "mkv"].map((f) => (
                            <button
                              key={f}
                              onClick={() => setFormat(f)}
                              className={`option-btn${format === f ? " option-btn--format" : ""}`}
                            >
                              .{f.toUpperCase()}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Download button */}
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={handleDownload}
                    disabled={!canDownload}
                    className={`download-btn${canDownload ? " download-btn--active" : ""}`}
                  >
                    {isDownloading && (
                      <div
                        className="progress-bar"
                        style={{ width: `${downloadProgress}%` }}
                      />
                    )}
                    <span className="btn-content">
                      {isDownloading ? (
                        <>
                          <SpinnerIcon /> Downloading…{" "}
                          {Math.round(downloadProgress)}%
                        </>
                      ) : (
                        <>
                          <DownloadIcon />{" "}
                          {canDownload
                            ? `Download .${format.toUpperCase()}`
                            : "Select a format above"}
                        </>
                      )}
                    </span>
                  </motion.button>

                  <button className="reset-btn" onClick={handleClear}>
                    ↩ Start over with a new URL
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Platform pills */}
          {!hasPreview && !isLoading && (
            <motion.div
              className="platform-pills"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
            >
              {["Instagram"].map((p) => (
                <span key={p} className="platform-pill">
                  {p}
                </span>
              ))}
            </motion.div>
          )}
        </motion.div>
      </main>

      {/* Footer */}
      <motion.footer
        className="footer"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
      >
        <p>Built with ♥ · Savify</p>
        <p>For personal use only. Respect copyright laws.</p>
      </motion.footer>
    </div>
  );
}
