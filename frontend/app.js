/* Semantic Document Retriever — React 18 UI (zero-build, no Babel required) */
(() => {
  const { useState, useEffect, useRef, useCallback, Fragment } = React;
  const h = React.createElement;

  /* ------------------------------------------------------------------------
     Inline SVG Icon component
     ------------------------------------------------------------------------ */
  const ICON_PATHS = {
    sparkles: [
      ["path", { d: "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" }],
      ["path", { d: "M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" }],
    ],
    file: [
      ["path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" }],
      ["polyline", { points: "14 2 14 8 20 8" }],
    ],
    upload: [
      ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }],
      ["polyline", { points: "17 8 12 3 7 8" }],
      ["line", { x1: 12, y1: 3, x2: 12, y2: 15 }],
    ],
    send: [
      ["line", { x1: 22, y1: 2, x2: 11, y2: 13 }],
      ["polygon", { points: "22 2 15 22 11 13 2 9 22 2" }],
    ],
    stop: [["rect", { x: 6, y: 6, width: 12, height: 12, rx: 2, fill: "currentColor", stroke: "none" }]],
    database: [
      ["ellipse", { cx: 12, cy: 5, rx: 9, ry: 3 }],
      ["path", { d: "M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" }],
      ["path", { d: "M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" }],
    ],
    sliders: [
      ["line", { x1: 4, y1: 21, x2: 4, y2: 14 }],
      ["line", { x1: 4, y1: 10, x2: 4, y2: 3 }],
      ["line", { x1: 12, y1: 21, x2: 12, y2: 12 }],
      ["line", { x1: 12, y1: 8, x2: 12, y2: 3 }],
      ["line", { x1: 20, y1: 21, x2: 20, y2: 16 }],
      ["line", { x1: 20, y1: 12, x2: 20, y2: 3 }],
      ["line", { x1: 1, y1: 14, x2: 7, y2: 14 }],
      ["line", { x1: 9, y1: 8, x2: 15, y2: 8 }],
      ["line", { x1: 17, y1: 16, x2: 23, y2: 16 }],
    ],
    "chevron-down": [["polyline", { points: "6 9 12 15 18 9" }]],
    "chevron-up": [["polyline", { points: "18 15 12 9 6 15" }]],
    x: [
      ["line", { x1: 18, y1: 6, x2: 6, y2: 18 }],
      ["line", { x1: 6, y1: 6, x2: 18, y2: 18 }],
    ],
    copy: [
      ["rect", { x: 9, y: 9, width: 13, height: 13, rx: 2 }],
      ["path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" }],
    ],
    check: [["polyline", { points: "20 6 9 17 4 12" }]],
    trash: [
      ["polyline", { points: "3 6 5 6 21 6" }],
      ["path", { d: "M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" }],
      ["path", { d: "M10 11v6" }],
      ["path", { d: "M14 11v6" }],
      ["path", { d: "M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" }],
    ],
    sun: [
      ["circle", { cx: 12, cy: 12, r: 5 }],
      ["line", { x1: 12, y1: 1, x2: 12, y2: 3 }],
      ["line", { x1: 12, y1: 21, x2: 12, y2: 23 }],
      ["line", { x1: 4.22, y1: 4.22, x2: 5.64, y2: 5.64 }],
      ["line", { x1: 18.36, y1: 18.36, x2: 19.78, y2: 19.78 }],
      ["line", { x1: 1, y1: 12, x2: 3, y2: 12 }],
      ["line", { x1: 21, y1: 12, x2: 23, y2: 12 }],
      ["line", { x1: 4.22, y1: 19.78, x2: 5.64, y2: 18.36 }],
      ["line", { x1: 18.36, y1: 5.64, x2: 19.78, y2: 4.22 }],
    ],
    moon: [["path", { d: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" }]],
    menu: [
      ["line", { x1: 3, y1: 6, x2: 21, y2: 6 }],
      ["line", { x1: 3, y1: 12, x2: 21, y2: 12 }],
      ["line", { x1: 3, y1: 18, x2: 21, y2: 18 }],
    ],
    zap: [["polygon", { points: "13 2 3 14 12 14 11 22 21 10 12 10 13 2" }]],
    book: [
      ["path", { d: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20" }],
      ["path", { d: "M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" }],
    ],
  };

  function Icon({ name, size = 16, className = "" }) {
    const shapes = ICON_PATHS[name];
    if (!shapes) return null;
    return h(
      "svg",
      {
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 2,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        className,
      },
      shapes.map(([tag, attrs], idx) => h(tag, { ...attrs, key: idx }))
    );
  }

  /* ------------------------------------------------------------------------
     Safe Markdown Renderer
     ------------------------------------------------------------------------ */
  function renderInline(text, keyPrefix = "i") {
    const tokens = [];
    const regex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
    let lastIndex = 0;
    let match;
    let idx = 0;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        tokens.push(text.slice(lastIndex, match.index));
      }
      const raw = match[0];
      if (raw.startsWith("`")) {
        tokens.push(h("code", { key: `${keyPrefix}-c-${idx++}` }, raw.slice(1, -1)));
      } else if (raw.startsWith("**")) {
        tokens.push(h("strong", { key: `${keyPrefix}-b-${idx++}` }, raw.slice(2, -2)));
      } else if (raw.startsWith("*")) {
        tokens.push(h("em", { key: `${keyPrefix}-e-${idx++}` }, raw.slice(1, -1)));
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      tokens.push(text.slice(lastIndex));
    }
    return tokens;
  }

  function MarkdownText({ content }) {
    if (!content) return null;
    const blocks = [];
    const codeFenceSplit = content.split(/```/);

    codeFenceSplit.forEach((segment, sIdx) => {
      if (sIdx % 2 === 1) {
        const nl = segment.indexOf("\n");
        const codeBody = nl >= 0 ? segment.slice(nl + 1) : segment;
        blocks.push(
          h("pre", { key: `pre-${sIdx}` }, h("code", null, codeBody.replace(/\n$/, "")))
        );
        return;
      }

      const lines = segment.split("\n");
      let listItems = [];
      let listType = null;

      const flushList = (key) => {
        if (!listItems.length) return;
        blocks.push(
          h(
            listType === "ol" ? "ol" : "ul",
            { key },
            listItems.map((it, i) => h("li", { key: i }, renderInline(it, `${key}-${i}`)))
          )
        );
        listItems = [];
        listType = null;
      };

      lines.forEach((rawLine, lIdx) => {
        const line = rawLine.trimEnd();
        const key = `b-${sIdx}-${lIdx}`;
        if (!line.trim()) {
          flushList(`fl-${key}`);
          return;
        }
        if (line.startsWith("### ")) {
          flushList(`fl-${key}`);
          blocks.push(h("h3", { key }, renderInline(line.slice(4), key)));
        } else if (line.startsWith("## ")) {
          flushList(`fl-${key}`);
          blocks.push(h("h2", { key }, renderInline(line.slice(3), key)));
        } else if (line.startsWith("# ")) {
          flushList(`fl-${key}`);
          blocks.push(h("h1", { key }, renderInline(line.slice(2), key)));
        } else if (/^\s*[-*•]\s+/.test(line)) {
          if (listType && listType !== "ul") flushList(`fl-${key}`);
          listType = "ul";
          listItems.push(line.replace(/^\s*[-*•]\s+/, ""));
        } else if (/^\s*\d+\.\s+/.test(line)) {
          if (listType && listType !== "ol") flushList(`fl-${key}`);
          listType = "ol";
          listItems.push(line.replace(/^\s*\d+\.\s+/, ""));
        } else {
          flushList(`fl-${key}`);
          blocks.push(h("p", { key }, renderInline(line, key)));
        }
      });
      flushList(`fl-end-${sIdx}`);
    });

    return h(Fragment, null, blocks);
  }

  const formatBytes = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatSec = (ms) => (ms != null ? `${(ms / 1000).toFixed(2)}s` : "—");

  const STARTER_PROMPTS = [
    {
      title: "Summarize this document",
      desc: "Get a concise high-level overview",
      query: "Summarize the main topic and key takeaways of this document.",
    },
    {
      title: "List key terms & definitions",
      desc: "Extract the most important concepts",
      query: "List the key terms or concepts explained in the document with short definitions.",
    },
    {
      title: "Actionable highlights",
      desc: "Find practical tips or takeaways",
      query: "What are the most important practical takeaways or recommendations in this document?",
    },
    {
      title: "Quick revision bullets",
      desc: "Study-friendly summary points",
      query: "Give me 5 concise bullet points to quickly revise the core content of this document.",
    },
  ];

  /* ------------------------------------------------------------------------
     Main Application
     ------------------------------------------------------------------------ */
  function App() {
    const [theme, setTheme] = useState("dark");
    const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 900);

    const [status, setStatus] = useState({
      loaded: false,
      chunk_count: 0,
      disk_db_exists: false,
      disk_chunk_count: 0,
      processed_files: [],
      models: [
        {
          id: "gemini-2.5-flash",
          label: "Gemini 2.5 Flash",
          badge: "Fastest",
          description: "Balanced speed & quality",
        },
      ],
      default_model: "gemini-2.5-flash",
    });

    const [queuedFiles, setQueuedFiles] = useState([]);
    const [dragActive, setDragActive] = useState(false);
    const [resetExisting, setResetExisting] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [loadingDb, setLoadingDb] = useState(false);

    const [settingsOpen, setSettingsOpen] = useState(true);
    const [modelName, setModelName] = useState("gemini-2.5-flash");
    const [chunkSize, setChunkSize] = useState(1000);
    const [chunkOverlap, setChunkOverlap] = useState(50);
    const [searchType, setSearchType] = useState("mmr");
    const [k, setK] = useState(4);
    const [fetchK, setFetchK] = useState(10);
    const [lambdaMult, setLambdaMult] = useState(0.5);

    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [streaming, setStreaming] = useState(false);
    const [openSources, setOpenSources] = useState({});
    const [copiedId, setCopiedId] = useState(null);
    const [toasts, setToasts] = useState([]);

    const fileInputRef = useRef(null);
    const textareaRef = useRef(null);
    const bottomRef = useRef(null);
    const abortRef = useRef(null);

    const pushToast = useCallback((message, type = "info") => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    }, []);

    useEffect(() => {
      document.documentElement.setAttribute("data-theme", theme);
    }, [theme]);

    const fetchStatus = useCallback(async () => {
      try {
        const res = await fetch("/api/status");
        if (!res.ok) return;
        const data = await res.json();
        setStatus(data);
        if (data.default_model) {
          setModelName((prev) =>
            data.models && data.models.some((m) => m.id === prev) ? prev : data.default_model
          );
        }
      } catch (_err) {
        /* ignore transient boot error */
      }
    }, []);

    useEffect(() => {
      fetchStatus();
    }, [fetchStatus]);

    useEffect(() => {
      if (bottomRef.current) bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }, [messages, streaming]);

    useEffect(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
    }, [input]);

    const addFiles = (fileList) => {
      const incoming = Array.from(fileList || []).filter((f) =>
        f.name.toLowerCase().endsWith(".pdf")
      );
      if (!incoming.length) {
        pushToast("Please select PDF files only.", "error");
        return;
      }
      setQueuedFiles((prev) => {
        const names = new Set(prev.map((f) => f.name));
        return [...prev, ...incoming.filter((f) => !names.has(f.name))];
      });
    };

    const handleUpload = async () => {
      if (!queuedFiles.length || processing) return;
      setProcessing(true);
      try {
        const fd = new FormData();
        queuedFiles.forEach((f) => fd.append("files", f));
        fd.append("chunk_size", String(chunkSize));
        fd.append("chunk_overlap", String(chunkOverlap));
        fd.append("reset_existing", String(resetExisting));

        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Upload failed");

        setQueuedFiles([]);
        await fetchStatus();
        pushToast(
          `Indexed ${data.chunk_count} chunks from ${data.indexed_files_count} PDF(s) in ${data.elapsed_s}s`,
          "success"
        );
        if (window.innerWidth <= 900) setSidebarOpen(false);
      } catch (err) {
        pushToast(err.message || "Failed to process documents.", "error");
      } finally {
        setProcessing(false);
      }
    };

    const handleLoadExisting = async () => {
      if (loadingDb) return;
      setLoadingDb(true);
      try {
        const res = await fetch("/api/load-existing", { method: "POST" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load VectorDB");
        await fetchStatus();
        pushToast(`Loaded existing VectorDB (${data.chunk_count} chunks).`, "success");
        if (window.innerWidth <= 900) setSidebarOpen(false);
      } catch (err) {
        pushToast(err.message || "Could not load VectorDB.", "error");
      } finally {
        setLoadingDb(false);
      }
    };

    const handleCopy = (id, text) => {
      if (navigator.clipboard) navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    };

    const stopStream = () => {
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }
      setStreaming(false);
    };

    const sendQuery = async (overrideQuery) => {
      const q = (overrideQuery !== undefined ? overrideQuery : input).trim();
      if (!q || streaming) return;
      if (!status.loaded) {
        pushToast("Upload a PDF or load existing VectorDB first.", "error");
        return;
      }

      const userMsg = { id: `u-${Date.now()}`, role: "user", content: q };
      const aiId = `a-${Date.now() + 1}`;
      const aiMsg = {
        id: aiId,
        role: "assistant",
        content: "",
        sources: [],
        metrics: null,
        status: "searching",
        error: null,
      };

      setInput("");
      setMessages((prev) => [...prev, userMsg, aiMsg]);
      setStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      const patchAi = (updater) => {
        setMessages((prev) =>
          prev.map((m) => (m.id === aiId ? { ...m, ...updater(m) } : m))
        );
      };

      try {
        const res = await fetch("/api/query", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            query: q,
            model: modelName,
            search_type: searchType,
            k,
            fetch_k: Math.max(k, fetchK),
            lambda_mult: lambdaMult,
          }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || `Request failed (${res.status})`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const frames = buffer.split("\n\n");
          buffer = frames.pop() || "";

          for (const frame of frames) {
            if (!frame.trim()) continue;
            let eventName = "message";
            let dataRaw = "";
            for (const line of frame.split("\n")) {
              if (line.startsWith("event:")) eventName = line.slice(6).trim();
              if (line.startsWith("data:")) dataRaw += line.slice(5).trim();
            }
            if (!dataRaw) continue;
            const payload = JSON.parse(dataRaw);

            if (eventName === "sources") {
              patchAi(() => ({
                sources: payload.sources || [],
                status: "streaming",
                metrics: { retrieval_ms: payload.retrieval_ms, model: payload.model },
              }));
            } else if (eventName === "token") {
              patchAi((m) => ({
                content: m.content + (payload.text || ""),
                status: "streaming",
              }));
            } else if (eventName === "done") {
              patchAi(() => ({ status: "done", metrics: payload }));
            } else if (eventName === "error") {
              patchAi(() => ({
                status: "error",
                error: payload.error || "Unknown error occurred.",
              }));
            }
          }
        }
      } catch (err) {
        if (err.name === "AbortError") {
          patchAi(() => ({ status: "done" }));
        } else {
          patchAi(() => ({
            status: "error",
            error: err.message || "Something went wrong.",
          }));
        }
      } finally {
        abortRef.current = null;
        setStreaming(false);
      }
    };

    const activeModelObj =
      status.models.find((m) => m.id === modelName) || status.models[0];

    /* Sidebar */
    const sidebar = h(
      "aside",
      { className: `sidebar ${sidebarOpen ? "" : "collapsed"}` },
      h(
        "div",
        { className: "sidebar-header" },
        h(
          "div",
          { className: "brand" },
          h("div", { className: "brand-mark" }, h(Icon, { name: "sparkles", size: 18 })),
          h(
            "div",
            null,
            h("div", { className: "brand-title" }, "Semantic Document Retriever"),
            h("div", { className: "brand-sub" }, "AI-Powered PDF RAG")
          )
        ),
        h(
          "button",
          {
            className: "btn-ghost",
            onClick: () => setSidebarOpen(false),
            title: "Close sidebar",
          },
          h(Icon, { name: "x", size: 16 })
        )
      ),
      h(
        "div",
        { className: "sidebar-scroll" },
        /* Knowledge base status */
        h(
          "div",
          null,
          h("div", { className: "section-label" }, "Knowledge Base"),
          h(
            "div",
            { className: "status-card" },
            h("span", {
              className: `status-dot ${
                status.loaded ? "ready" : status.disk_db_exists ? "disk" : ""
              }`,
            }),
            h(
              "div",
              { className: "status-text" },
              h(
                "div",
                { className: "status-title" },
                status.loaded
                  ? "VectorDB Ready"
                  : status.disk_db_exists
                  ? "Saved VectorDB Found"
                  : "No Document Indexed"
              ),
              h(
                "div",
                { className: "status-sub" },
                status.loaded
                  ? `${status.chunk_count} chunks indexed in memory`
                  : status.disk_db_exists
                  ? `${status.disk_chunk_count} chunks waiting on disk`
                  : "Upload PDFs to begin chatting"
              )
            )
          ),
          !status.loaded && status.disk_db_exists
            ? h(
                "button",
                {
                  className: "btn btn-secondary",
                  style: { marginTop: 10 },
                  onClick: handleLoadExisting,
                  disabled: loadingDb,
                },
                loadingDb
                  ? h(Fragment, null, h("span", { className: "spinner" }), "Loading VectorDB...")
                  : h(Fragment, null, h(Icon, { name: "database", size: 15 }), "Load Existing VectorDB")
              )
            : null,
          status.processed_files && status.processed_files.length > 0
            ? h(
                "div",
                { className: "indexed-pills", style: { marginTop: 10 } },
                status.processed_files.map((name) =>
                  h(
                    "span",
                    { key: name, className: "doc-pill", title: name },
                    h(Icon, { name: "file", size: 12 }),
                    name
                  )
                )
              )
            : null
        ),
        /* Upload PDFs */
        h(
          "div",
          null,
          h("div", { className: "section-label" }, "Upload PDFs"),
          h(
            "div",
            {
              className: `dropzone ${dragActive ? "active" : ""}`,
              onClick: () => fileInputRef.current && fileInputRef.current.click(),
              onDragOver: (e) => {
                e.preventDefault();
                setDragActive(true);
              },
              onDragLeave: () => setDragActive(false),
              onDrop: (e) => {
                e.preventDefault();
                setDragActive(false);
                addFiles(e.dataTransfer.files);
              },
            },
            h("div", { className: "dropzone-icon" }, h(Icon, { name: "upload", size: 18 })),
            h("div", { className: "dropzone-title" }, "Drop PDFs or click to browse"),
            h("div", { className: "dropzone-sub" }, "Multi-file semantic indexing"),
            h("input", {
              ref: fileInputRef,
              type: "file",
              accept: "application/pdf,.pdf",
              multiple: true,
              hidden: true,
              onChange: (e) => {
                addFiles(e.target.files);
                e.target.value = "";
              },
            })
          ),
          queuedFiles.length > 0
            ? h(
                "div",
                { className: "file-list" },
                queuedFiles.map((f) =>
                  h(
                    "div",
                    { key: f.name, className: "file-item" },
                    h(Icon, { name: "file", size: 13 }),
                    h("span", { className: "file-item-name", title: f.name }, f.name),
                    h("span", { className: "file-item-size" }, formatBytes(f.size)),
                    h(
                      "button",
                      {
                        className: "btn-ghost btn-danger-ghost",
                        style: { padding: 3 },
                        onClick: () =>
                          setQueuedFiles((prev) => prev.filter((item) => item.name !== f.name)),
                      },
                      h(Icon, { name: "x", size: 12 })
                    )
                  )
                )
              )
            : null,
          h(
            "div",
            {
              className: "toggle-row",
              onClick: () => setResetExisting((v) => !v),
            },
            h("span", null, "Replace existing VectorDB"),
            h(
              "div",
              { className: `switch ${resetExisting ? "on" : ""}` },
              h("div", { className: "switch-knob" })
            )
          ),
          h(
            "button",
            {
              className: "btn btn-primary",
              style: { marginTop: 12 },
              onClick: handleUpload,
              disabled: !queuedFiles.length || processing,
            },
            processing
              ? h(Fragment, null, h("span", { className: "spinner" }), "Indexing Documents...")
              : h(Fragment, null, h(Icon, { name: "zap", size: 15 }), "Process Documents")
          )
        ),
        /* Model & Retrieval Settings */
        h(
          "div",
          { className: "accordion" },
          h(
            "button",
            {
              className: "accordion-trigger",
              onClick: () => setSettingsOpen((v) => !v),
            },
            h(
              "span",
              { style: { display: "inline-flex", alignItems: "center", gap: 8 } },
              h(Icon, { name: "sliders", size: 14 }),
              "Model & Retrieval"
            ),
            h(Icon, { name: settingsOpen ? "chevron-up" : "chevron-down", size: 15 })
          ),
          settingsOpen
            ? h(
                "div",
                { className: "accordion-body" },
                h(
                  "div",
                  null,
                  h("div", { className: "control-header" }, h("span", null, "Gemini Model")),
                  h(
                    "div",
                    { className: "model-grid" },
                    status.models.map((m) =>
                      h(
                        "button",
                        {
                          key: m.id,
                          className: `model-option ${modelName === m.id ? "selected" : ""}`,
                          onClick: () => setModelName(m.id),
                        },
                        h(
                          "div",
                          null,
                          h("div", { className: "model-name" }, m.label),
                          h("div", { className: "model-desc" }, m.description)
                        ),
                        h(
                          "span",
                          { className: `badge ${m.badge === "Fastest" ? "accent" : ""}` },
                          m.badge
                        )
                      )
                    )
                  )
                ),
                h(
                  "div",
                  null,
                  h(
                    "div",
                    { className: "control-header", style: { marginBottom: 5 } },
                    h("span", null, "Search Strategy")
                  ),
                  h(
                    "div",
                    { className: "segmented" },
                    h(
                      "button",
                      {
                        className: searchType === "mmr" ? "active" : "",
                        onClick: () => setSearchType("mmr"),
                      },
                      "MMR (Diverse)"
                    ),
                    h(
                      "button",
                      {
                        className: searchType === "similarity" ? "active" : "",
                        onClick: () => setSearchType("similarity"),
                      },
                      "Similarity"
                    )
                  )
                ),
                h(
                  "div",
                  { className: "control-row" },
                  h(
                    "div",
                    { className: "control-header" },
                    h("span", null, "Chunks returned (k)"),
                    h("span", { className: "control-val" }, k)
                  ),
                  h("input", {
                    type: "range",
                    min: 1,
                    max: 10,
                    value: k,
                    onChange: (e) => setK(Number(e.target.value)),
                  })
                ),
                searchType === "mmr"
                  ? h(
                      Fragment,
                      null,
                      h(
                        "div",
                        { className: "control-row" },
                        h(
                          "div",
                          { className: "control-header" },
                          h("span", null, "Candidates (fetch_k)"),
                          h("span", { className: "control-val" }, Math.max(k, fetchK))
                        ),
                        h("input", {
                          type: "range",
                          min: k,
                          max: 30,
                          value: Math.max(k, fetchK),
                          onChange: (e) => setFetchK(Number(e.target.value)),
                        })
                      ),
                      h(
                        "div",
                        { className: "control-row" },
                        h(
                          "div",
                          { className: "control-header" },
                          h("span", null, "Diversity (lambda_mult)"),
                          h("span", { className: "control-val" }, lambdaMult.toFixed(2))
                        ),
                        h("input", {
                          type: "range",
                          min: 0,
                          max: 1,
                          step: 0.05,
                          value: lambdaMult,
                          onChange: (e) => setLambdaMult(Number(e.target.value)),
                        })
                      )
                    )
                  : null,
                h(
                  "div",
                  { className: "num-grid" },
                  h(
                    "div",
                    null,
                    h(
                      "div",
                      { className: "control-header", style: { marginBottom: 4 } },
                      h("span", null, "Chunk size")
                    ),
                    h("input", {
                      type: "number",
                      className: "num-input",
                      min: 100,
                      max: 5000,
                      step: 100,
                      value: chunkSize,
                      onChange: (e) => setChunkSize(Number(e.target.value)),
                    })
                  ),
                  h(
                    "div",
                    null,
                    h(
                      "div",
                      { className: "control-header", style: { marginBottom: 4 } },
                      h("span", null, "Overlap")
                    ),
                    h("input", {
                      type: "number",
                      className: "num-input",
                      min: 0,
                      max: 1000,
                      step: 10,
                      value: chunkOverlap,
                      onChange: (e) => setChunkOverlap(Number(e.target.value)),
                    })
                  )
                )
              )
            : null
        )
      ),
      h(
        "div",
        { className: "sidebar-footer" },
        h(
          "button",
          {
            className: "btn btn-secondary",
            onClick: () => {
              setMessages([]);
              setOpenSources({});
            },
            disabled: !messages.length,
          },
          h(Icon, { name: "trash", size: 14 }),
          "Clear Chat"
        )
      )
    );

    /* Main chat area */
    const main = h(
      "main",
      { className: "main" },
      h(
        "header",
        { className: "topbar" },
        h(
          "div",
          { className: "topbar-left" },
          !sidebarOpen
            ? h(
                "button",
                {
                  className: "btn-ghost",
                  onClick: () => setSidebarOpen(true),
                  title: "Open sidebar",
                },
                h(Icon, { name: "menu", size: 18 })
              )
            : null,
          h("div", { className: "topbar-title" }, "Document Chat"),
          h(
            "div",
            { className: "model-chip" },
            h("span", { className: "model-chip-dot" }),
            (activeModelObj && activeModelObj.label) || modelName
          )
        ),
        h(
          "div",
          { className: "topbar-right" },
          h(
            "button",
            {
              className: "btn-ghost",
              onClick: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
              title: `Switch to ${theme === "dark" ? "light" : "dark"} theme`,
            },
            h(Icon, { name: theme === "dark" ? "sun" : "moon", size: 17 })
          )
        )
      ),
      h(
        "div",
        { className: "chat-scroll" },
        h(
          "div",
          { className: "chat-container" },
          messages.length === 0
            ? h(
                "div",
                { className: "hero" },
                h("div", { className: "hero-icon" }, h(Icon, { name: "sparkles", size: 28 })),
                h("h1", null, "Chat with your documents, instantly."),
                h(
                  "p",
                  null,
                  status.loaded
                    ? `Your knowledge base is ready (${status.chunk_count} chunks indexed). Ask a question below or pick a quick starter.`
                    : status.disk_db_exists
                    ? "An indexed VectorDB was found on disk. Click “Load Existing VectorDB” in the sidebar or upload new PDFs to start."
                    : "Upload one or more PDF files in the sidebar to embed, index, and ask grounded questions with real-time streaming."
                ),
                status.loaded
                  ? h(
                      "div",
                      { className: "prompt-grid" },
                      STARTER_PROMPTS.map((p) =>
                        h(
                          "button",
                          {
                            key: p.title,
                            className: "prompt-card",
                            onClick: () => sendQuery(p.query),
                          },
                          h("div", { className: "prompt-card-title" }, p.title),
                          h("div", { className: "prompt-card-desc" }, p.desc)
                        )
                      )
                    )
                  : status.disk_db_exists
                  ? h(
                      "button",
                      {
                        className: "btn btn-primary",
                        style: { width: "auto", padding: "11px 22px" },
                        onClick: handleLoadExisting,
                        disabled: loadingDb,
                      },
                      loadingDb
                        ? h(Fragment, null, h("span", { className: "spinner" }), "Loading VectorDB...")
                        : h(
                            Fragment,
                            null,
                            h(Icon, { name: "database", size: 16 }),
                            `Load Existing VectorDB (${status.disk_chunk_count} chunks)`
                          )
                    )
                  : null
              )
            : messages.map((msg) =>
                h(
                  "div",
                  { key: msg.id, className: `msg ${msg.role}` },
                  msg.role === "assistant"
                    ? h("div", { className: "avatar ai" }, h(Icon, { name: "sparkles", size: 16 }))
                    : null,
                  h(
                    "div",
                    { className: "msg-body" },
                    msg.role === "user"
                      ? h("div", { className: "user-bubble" }, msg.content)
                      : msg.status === "error"
                      ? h("div", { className: "error-card" }, msg.error)
                      : h(
                          Fragment,
                          null,
                          h(
                            "div",
                            { className: "ai-bubble" },
                            msg.status === "searching" && !msg.content
                              ? h(
                                  "span",
                                  { className: "thinking-row" },
                                  h("span", { className: "dots" }, h("span"), h("span"), h("span")),
                                  "Searching relevant chunks..."
                                )
                              : h(
                                  Fragment,
                                  null,
                                  h(MarkdownText, { content: msg.content }),
                                  msg.status === "streaming" ? h("span", { className: "cursor" }) : null
                                )
                          ),
                          (msg.sources && msg.sources.length > 0) ||
                            (msg.metrics && msg.metrics.total_ms != null)
                            ? h(
                                "div",
                                { className: "msg-meta" },
                                msg.metrics && msg.metrics.total_ms != null
                                  ? h(
                                      "span",
                                      { className: "meta-pill speed" },
                                      h(Icon, { name: "zap", size: 11 }),
                                      `${formatSec(msg.metrics.total_ms)} total`
                                    )
                                  : null,
                                msg.metrics && msg.metrics.retrieval_ms != null
                                  ? h(
                                      "span",
                                      { className: "meta-pill" },
                                      `retrieval ${formatSec(msg.metrics.retrieval_ms)}`
                                    )
                                  : null,
                                msg.metrics && msg.metrics.ttft_ms != null
                                  ? h(
                                      "span",
                                      { className: "meta-pill" },
                                      `ttft ${formatSec(msg.metrics.ttft_ms)}`
                                    )
                                  : null,
                                msg.sources && msg.sources.length > 0
                                  ? h(
                                      "button",
                                      {
                                        className: "sources-toggle",
                                        onClick: () =>
                                          setOpenSources((prev) => ({
                                            ...prev,
                                            [msg.id]: !prev[msg.id],
                                          })),
                                      },
                                      h(Icon, { name: "book", size: 12 }),
                                      `${msg.sources.length} sources`,
                                      h(Icon, {
                                        name: openSources[msg.id] ? "chevron-up" : "chevron-down",
                                        size: 12,
                                      })
                                    )
                                  : null,
                                msg.content && msg.status === "done"
                                  ? h(
                                      "button",
                                      {
                                        className: "sources-toggle",
                                        onClick: () => handleCopy(msg.id, msg.content),
                                      },
                                      h(Icon, {
                                        name: copiedId === msg.id ? "check" : "copy",
                                        size: 12,
                                      }),
                                      copiedId === msg.id ? "Copied" : "Copy"
                                    )
                                  : null
                              )
                            : null,
                          openSources[msg.id] && msg.sources && msg.sources.length > 0
                            ? h(
                                "div",
                                { className: "sources-grid" },
                                msg.sources.map((src) => {
                                  const sid = `${msg.id}-s-${src.index}`;
                                  return h(
                                    "div",
                                    { key: sid, className: "source-card" },
                                    h(
                                      "div",
                                      { className: "source-head" },
                                      h(
                                        "div",
                                        null,
                                        h("span", { className: "source-title" }, `Chunk ${src.index}`),
                                        src.source || src.page
                                          ? h(
                                              "span",
                                              { className: "source-meta" },
                                              ` · ${src.source || "Document"}${
                                                src.page ? ` p.${src.page}` : ""
                                              }`
                                            )
                                          : null
                                      ),
                                      h(
                                        "button",
                                        {
                                          className: "btn-ghost",
                                          style: { padding: 4 },
                                          title: "Copy chunk",
                                          onClick: () => handleCopy(sid, src.content),
                                        },
                                        h(Icon, {
                                          name: copiedId === sid ? "check" : "copy",
                                          size: 12,
                                        })
                                      )
                                    ),
                                    h("div", { className: "source-text" }, src.content)
                                  );
                                })
                              )
                            : null
                        )
                  )
                )
              ),
          h("div", { ref: bottomRef })
        )
      ),
      h(
        "div",
        { className: "composer-wrap" },
        h(
          "div",
          { className: "composer" },
          h("textarea", {
            ref: textareaRef,
            rows: 1,
            placeholder: status.loaded
              ? "Ask anything about your documents..."
              : "Upload a PDF or load existing VectorDB to start...",
            value: input,
            disabled: !status.loaded,
            onChange: (e) => setInput(e.target.value),
            onKeyDown: (e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendQuery();
              }
            },
          }),
          streaming
            ? h(
                "button",
                {
                  className: "send-btn stop",
                  onClick: stopStream,
                  title: "Stop generating",
                },
                h(Icon, { name: "stop", size: 14 })
              )
            : h(
                "button",
                {
                  className: "send-btn",
                  onClick: () => sendQuery(),
                  disabled: !status.loaded || !input.trim(),
                  title: "Send message",
                },
                h(Icon, { name: "send", size: 16 })
              )
        ),
        h(
          "div",
          { className: "composer-hint" },
          "Answers are strictly grounded in retrieved PDF chunks · Press ",
          h("strong", null, "Enter"),
          " to send, ",
          h("strong", null, "Shift+Enter"),
          " for a new line"
        )
      )
    );

    return h(
      "div",
      { className: "app-shell" },
      h(
        "div",
        { className: "ambient-bg", "aria-hidden": "true" },
        h("div", { className: "ambient-orb one" }),
        h("div", { className: "ambient-orb two" }),
        h("div", { className: "ambient-orb three" })
      ),
      h(
        "div",
        { className: "toast-stack" },
        toasts.map((t) =>
          h(
            "div",
            { key: t.id, className: `toast ${t.type}` },
            h(Icon, { name: t.type === "error" ? "x" : "check", size: 14 }),
            h("span", null, t.message)
          )
        )
      ),
      sidebarOpen && window.innerWidth <= 900
        ? h("div", {
            className: "sidebar-backdrop",
            onClick: () => setSidebarOpen(false),
          })
        : null,
      sidebar,
      main
    );
  }

  ReactDOM.createRoot(document.getElementById("root")).render(h(App));
})();
