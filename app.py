"""
Fast Starlette + Uvicorn backend for the Semantic Document Retriever PDF RAG React UI.

Run with:
    python app.py
or:
    uvicorn app:app --reload --port 8000
"""

from __future__ import annotations

import asyncio
import json
import os
import shutil
import tempfile
import threading
import time
from typing import Any

from dotenv import load_dotenv
from langchain_chroma import Chroma
from langchain_community.document_loaders import PyPDFLoader
from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from starlette.applications import Starlette
from starlette.requests import Request
from starlette.responses import FileResponse, JSONResponse, StreamingResponse
from starlette.routing import Mount, Route
from starlette.staticfiles import StaticFiles

load_dotenv()

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PERSIST_DIR = os.path.join(BASE_DIR, "VectorDB")
FRONTEND_DIR = os.path.join(BASE_DIR, "frontend")

FAST_MODELS: dict[str, dict[str, Any]] = {
    "gemini-2.5-flash": {
        "label": "Gemini 2.5 Flash",
        "badge": "Fastest",
        "description": "Balanced speed & quality (thinking disabled)",
        "kwargs": {"thinking_budget": 0},
    },
    "gemini-3.1-flash-lite": {
        "label": "Gemini 3.1 Flash Lite",
        "badge": "Lite",
        "description": "Ultra-lightweight responses (minimal thinking)",
        "kwargs": {"thinking_level": "minimal"},
    },
    "gemini-3.5-flash-lite": {
        "label": "Gemini 3.5 Flash Lite",
        "badge": "Lite",
        "description": "Fast next-gen lite model (minimal thinking)",
        "kwargs": {"thinking_level": "minimal"},
    },
    "gemini-3.5-flash": {
        "label": "Gemini 3.5 Flash",
        "badge": "Quality",
        "description": "Stronger reasoning with minimal thinking",
        "kwargs": {"thinking_level": "minimal"},
    },
}

DEFAULT_MODEL = "gemini-2.5-flash"

PROMPT = ChatPromptTemplate.from_messages(
    [
        (
            "system",
            """You are a helpful AI assistant.

Use ONLY the provided context to answer the question.

Format your answer clearly using concise Markdown (short paragraphs, bullet points, or bold key terms where helpful).

If the answer is not present in the context,
say: "I could not find the answer in the document."
""",
        ),
        (
            "human",
            """Context:
{context}

Question:
{question}
""",
        ),
    ]
)

# ---------------------------------------------------------------------------
# In-memory cached state (initialized lazily so server starts instantly)
# ---------------------------------------------------------------------------

_lock = threading.Lock()
_embedding_model: GoogleGenerativeAIEmbeddings | None = None
_llm_cache: dict[str, ChatGoogleGenerativeAI] = {}
_vector_store: Chroma | None = None
_processed_files: list[str] = []


def get_embedding_model() -> GoogleGenerativeAIEmbeddings:
    global _embedding_model
    with _lock:
        if _embedding_model is None:
            _embedding_model = GoogleGenerativeAIEmbeddings(model="gemini-embedding-001")
        return _embedding_model


def get_llm(model_name: str) -> ChatGoogleGenerativeAI:
    if model_name not in FAST_MODELS:
        model_name = DEFAULT_MODEL
    with _lock:
        if model_name not in _llm_cache:
            model_cfg = FAST_MODELS[model_name]
            _llm_cache[model_name] = ChatGoogleGenerativeAI(
                model=model_name,
                timeout=30,
                max_retries=2,
                **model_cfg["kwargs"],
            )
        return _llm_cache[model_name]


def _get_vector_store_chunk_count(store: Chroma | None = None) -> int:
    target = store or _vector_store
    if target is None:
        return 0
    try:
        return int(target._collection.count())
    except Exception:
        return 0


def _disk_db_info() -> tuple[bool, int]:
    exists = os.path.exists(PERSIST_DIR) and os.path.exists(
        os.path.join(PERSIST_DIR, "chroma.sqlite3")
    )
    if not exists:
        return False, 0
    if _vector_store is not None:
        return True, _get_vector_store_chunk_count(_vector_store)
    try:
        import chromadb

        client = chromadb.PersistentClient(path=PERSIST_DIR)
        cols = client.list_collections()
        if cols:
            return True, int(cols[0].count())
    except Exception:
        pass
    return True, 0


def _load_existing_sync() -> tuple[int, list[str]]:
    global _vector_store, _processed_files
    emb = get_embedding_model()
    store = Chroma(persist_directory=PERSIST_DIR, embedding_function=emb)
    count = _get_vector_store_chunk_count(store)

    files: list[str] = []
    try:
        meta = store._collection.get(include=["metadatas"]).get("metadatas") or []
        seen: set[str] = set()
        for m in meta:
            if not m:
                continue
            src = m.get("source_name") or m.get("source")
            if src:
                name = os.path.basename(str(src))
                if name not in seen:
                    seen.add(name)
                    files.append(name)
    except Exception:
        pass

    with _lock:
        _vector_store = store
        if files:
            _processed_files = files
    return count, _processed_files


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------


async def index(_request: Request) -> FileResponse:
    return FileResponse(os.path.join(FRONTEND_DIR, "index.html"))


async def api_status(_request: Request) -> JSONResponse:
    disk_exists, disk_chunks = await asyncio.to_thread(_disk_db_info)
    models = [
        {
            "id": mid,
            "label": cfg["label"],
            "badge": cfg["badge"],
            "description": cfg["description"],
        }
        for mid, cfg in FAST_MODELS.items()
    ]
    return JSONResponse(
        {
            "loaded": _vector_store is not None,
            "chunk_count": _get_vector_store_chunk_count() if _vector_store else disk_chunks,
            "disk_db_exists": disk_exists,
            "disk_chunk_count": disk_chunks,
            "processed_files": _processed_files,
            "models": models,
            "default_model": DEFAULT_MODEL,
            "api_key_configured": bool(
                os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY")
            ),
        }
    )


async def api_load_existing(_request: Request) -> JSONResponse:
    disk_exists, _ = await asyncio.to_thread(_disk_db_info)
    if not disk_exists:
        return JSONResponse(
            {"error": "No existing VectorDB found on disk."}, status_code=404
        )
    try:
        count, files = await asyncio.to_thread(_load_existing_sync)
        return JSONResponse(
            {
                "ok": True,
                "chunk_count": count,
                "processed_files": files,
            }
        )
    except Exception as exc:
        return JSONResponse({"error": str(exc)}, status_code=500)


async def api_upload(request: Request) -> JSONResponse:
    global _vector_store, _processed_files

    form = await request.form()
    files = form.getlist("files")
    if not files:
        return JSONResponse({"error": "No PDF files uploaded."}, status_code=400)

    try:
        chunk_size = max(100, min(5000, int(form.get("chunk_size", 1000))))
        chunk_overlap = max(0, min(1000, int(form.get("chunk_overlap", 50))))
    except ValueError:
        return JSONResponse({"error": "Invalid chunking parameters."}, status_code=400)

    reset_existing = str(form.get("reset_existing", "true")).lower() in (
        "1",
        "true",
        "yes",
        "on",
    )

    saved_payloads: list[tuple[str, bytes]] = []
    for f in files:
        filename = getattr(f, "filename", "document.pdf") or "document.pdf"
        if not filename.lower().endswith(".pdf"):
            return JSONResponse(
                {"error": f"Only PDF files are supported: {filename}"}, status_code=400
            )
        content = await f.read()
        if not content:
            continue
        saved_payloads.append((os.path.basename(filename), content))

    if not saved_payloads:
        return JSONResponse({"error": "Uploaded files were empty."}, status_code=400)

    def _ingest() -> tuple[int, list[str], float]:
        global _vector_store, _processed_files
        t0 = time.perf_counter()

        if reset_existing:
            with _lock:
                _vector_store = None
            if os.path.exists(PERSIST_DIR):
                shutil.rmtree(PERSIST_DIR, ignore_errors=True)

        all_docs = []
        file_names: list[str] = []
        with tempfile.TemporaryDirectory() as tmp_dir:
            for name, data in saved_payloads:
                tmp_path = os.path.join(tmp_dir, name)
                with open(tmp_path, "wb") as out:
                    out.write(data)
                loader = PyPDFLoader(tmp_path)
                docs = loader.load()
                for d in docs:
                    d.metadata["source_name"] = name
                all_docs.extend(docs)
                file_names.append(name)

        splitter = RecursiveCharacterTextSplitter(
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap,
        )
        chunks = splitter.split_documents(all_docs)

        emb = get_embedding_model()
        store = Chroma.from_documents(
            documents=chunks,
            embedding=emb,
            persist_directory=PERSIST_DIR,
        )
        total_chunks = _get_vector_store_chunk_count(store)

        with _lock:
            _vector_store = store
            if reset_existing:
                _processed_files = file_names
            else:
                merged = list(_processed_files)
                for n in file_names:
                    if n not in merged:
                        merged.append(n)
                _processed_files = merged

        return total_chunks, list(_processed_files), round(time.perf_counter() - t0, 2)

    try:
        total_chunks, current_files, elapsed = await asyncio.to_thread(_ingest)
        return JSONResponse(
            {
                "ok": True,
                "chunk_count": total_chunks,
                "indexed_files_count": len(saved_payloads),
                "processed_files": current_files,
                "elapsed_s": elapsed,
            }
        )
    except Exception as exc:
        return JSONResponse({"error": str(exc)}, status_code=500)


def _sse(event: str, data: dict[str, Any]) -> str:
    return f"event: {event}\ndata: {json.dumps(data)}\n\n"


async def api_query(request: Request) -> StreamingResponse | JSONResponse:
    if _vector_store is None:
        return JSONResponse(
            {"error": "No document loaded. Upload a PDF or load existing VectorDB first."},
            status_code=400,
        )

    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"error": "Invalid JSON body."}, status_code=400)

    query = str(body.get("query", "")).strip()
    if not query:
        return JSONResponse({"error": "Query cannot be empty."}, status_code=400)

    model_name = str(body.get("model", DEFAULT_MODEL))
    if model_name not in FAST_MODELS:
        model_name = DEFAULT_MODEL

    search_type = str(body.get("search_type", "mmr"))
    if search_type not in ("mmr", "similarity"):
        search_type = "mmr"

    k = max(1, min(10, int(body.get("k", 4))))
    fetch_k = max(k, min(30, int(body.get("fetch_k", 10))))
    lambda_mult = max(0.0, min(1.0, float(body.get("lambda_mult", 0.5))))

    store = _vector_store

    async def event_generator():
        queue: asyncio.Queue[str | None] = asyncio.Queue()
        loop = asyncio.get_running_loop()

        def worker() -> None:
            try:
                t0 = time.perf_counter()
                search_kwargs: dict[str, Any] = {"k": k}
                if search_type == "mmr":
                    search_kwargs["fetch_k"] = fetch_k
                    search_kwargs["lambda_mult"] = lambda_mult

                retriever = store.as_retriever(
                    search_type=search_type,
                    search_kwargs=search_kwargs,
                )
                docs = retriever.invoke(query)
                retrieval_ms = int((time.perf_counter() - t0) * 1000)

                sources = []
                for idx, doc in enumerate(docs, start=1):
                    meta = doc.metadata or {}
                    raw_page = meta.get("page")
                    page_num = int(raw_page) + 1 if isinstance(raw_page, int) else None
                    source_name = meta.get("source_name") or (
                        os.path.basename(str(meta["source"]))
                        if meta.get("source")
                        else None
                    )
                    sources.append(
                        {
                            "index": idx,
                            "content": doc.page_content,
                            "page": page_num,
                            "source": source_name,
                        }
                    )

                loop.call_soon_threadsafe(
                    queue.put_nowait,
                    _sse(
                        "sources",
                        {
                            "sources": sources,
                            "retrieval_ms": retrieval_ms,
                            "model": model_name,
                        },
                    ),
                )

                context = "\n\n".join(doc.page_content for doc in docs)
                final_prompt = PROMPT.invoke({"context": context, "question": query})
                llm = get_llm(model_name)

                t_llm = time.perf_counter()
                ttft_ms: int | None = None
                for chunk in llm.stream(final_prompt):
                    text = chunk.text
                    if text:
                        if ttft_ms is None:
                            ttft_ms = int((time.perf_counter() - t_llm) * 1000)
                        loop.call_soon_threadsafe(
                            queue.put_nowait, _sse("token", {"text": text})
                        )

                total_ms = int((time.perf_counter() - t0) * 1000)
                llm_ms = int((time.perf_counter() - t_llm) * 1000)
                loop.call_soon_threadsafe(
                    queue.put_nowait,
                    _sse(
                        "done",
                        {
                            "retrieval_ms": retrieval_ms,
                            "ttft_ms": ttft_ms if ttft_ms is not None else llm_ms,
                            "llm_ms": llm_ms,
                            "total_ms": total_ms,
                            "model": model_name,
                        },
                    ),
                )
            except Exception as exc:
                loop.call_soon_threadsafe(
                    queue.put_nowait, _sse("error", {"error": str(exc)})
                )
            finally:
                loop.call_soon_threadsafe(queue.put_nowait, None)

        threading.Thread(target=worker, daemon=True).start()

        while True:
            item = await queue.get()
            if item is None:
                break
            yield item

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


async def api_reset(_request: Request) -> JSONResponse:
    global _vector_store, _processed_files
    with _lock:
        _vector_store = None
        _processed_files = []
    if os.path.exists(PERSIST_DIR):
        shutil.rmtree(PERSIST_DIR, ignore_errors=True)
    return JSONResponse({"ok": True})


routes = [
    Route("/", index, methods=["GET"]),
    Route("/api/status", api_status, methods=["GET"]),
    Route("/api/load-existing", api_load_existing, methods=["POST"]),
    Route("/api/upload", api_upload, methods=["POST"]),
    Route("/api/query", api_query, methods=["POST"]),
    Route("/api/reset", api_reset, methods=["DELETE"]),
    Mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static"),
]

app = Starlette(debug=False, routes=routes)

if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=False)
