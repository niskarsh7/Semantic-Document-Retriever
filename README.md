# Semantic Document Retriever — AI-Powered Document Q&A System (RAG)

**Semantic Document Retriever** lets you upload PDF documents and ask natural-language questions about their content. It uses Retrieval-Augmented Generation (RAG) to find the most relevant sections of your documents and stream grounded, accurate answers in real time through a modern React web interface (or a lightweight CLI).

## Features

- **Drag-and-drop multi-PDF upload** directly in the browser with replace or append indexing modes
- **Automatic chunking** with configurable `chunk_size` and `chunk_overlap`
- **Semantic search** using Google Gemini embeddings (`gemini-embedding-001`) stored in a local Chroma vector database
- **Flexible retrieval** — switch between **MMR** (Maximal Marginal Relevance) and **Similarity** search with adjustable `k`, `fetch_k`, and `lambda_mult`
- **Fast streaming responses** powered by Server-Sent Events (SSE) and `ChatGoogleGenerativeAI` with low-latency thinking configs (`thinking_budget=0` / `thinking_level="minimal"`)
- **Selectable Gemini models** (`gemini-2.5-flash`, `gemini-3.1-flash-lite`, `gemini-3.5-flash-lite`, `gemini-3.5-flash`)
- **Live performance metrics** — every answer displays `retrieval`, time-to-first-token (`ttft`), and `total` latency
- **Source transparency** — expandable source cards show the exact PDF chunks, filename, and page number used to generate each answer
- **Modern React UI** — glassmorphic dark/light theme, Markdown rendering, stop-stream button, copy buttons, toast notifications, and responsive mobile sidebar (zero Node/npm build step required)
- **Persistent vector store** — index once and reload `VectorDB/` anytime without re-processing
- **Grounded answers only** — explicitly says `"I could not find the answer in the document."` when the answer isn't present in the retrieved context

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 (zero-build, CDN), HTML5, CSS3 |
| Backend API | [Starlette](https://www.starlette.io/) + [Uvicorn](https://www.uvicorn.org/) (SSE streaming) |
| Orchestration | [LangChain](https://www.langchain.com/) |
| LLM & Embeddings | Google Gemini (`ChatGoogleGenerativeAI`, `GoogleGenerativeAIEmbeddings`) |
| Vector Store | [Chroma](https://www.trychroma.com/) |
| Document Parsing | `PyPDFLoader` (`pypdf`) |
| Text Splitting | `RecursiveCharacterTextSplitter` |

## Project Structure

```text
Semantic Document Retriever/
├── app.py                  # Starlette + Uvicorn backend & SSE streaming API
├── frontend/
│   ├── index.html          # React 18 entry point
│   ├── styles.css          # Dark/light glassmorphic theme & layout
│   └── app.js              # Interactive chat & upload React UI
├── main.py                 # Standalone PDF ingestion script
├── main2.py                # Standalone streaming CLI chatbot
├── requirement.txt         # Python dependencies
├── .env                    # API keys (ignored by Git via .gitignore)
├── .gitignore              # Git ignore rules (.env, VectorDB/, caches, venvs)
└── VectorDB/               # Persisted Chroma vector store (generated at runtime)
```

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd "Semantic Document Retriever"
```

### 2. Set up a virtual environment and install dependencies

```bash
python -m venv proj
# Windows (PowerShell)
proj\Scripts\Activate.ps1
# macOS / Linux
source proj/bin/activate

pip install -r requirement.txt
```

### 3. Configure environment variables

Create a `.env` file in the project root with your Google Gemini API key (already excluded from Git by `.gitignore`):

```env
GOOGLE_API_KEY=your_api_key_here
```

### 4. Run the web app

```bash
python app.py
```

Open **http://127.0.0.1:8000** in your browser.

*(Optional) To run the terminal chatbot against an existing `VectorDB/`:*

```bash
python main2.py
```

## Usage

1. Open **http://127.0.0.1:8000** in your browser.
2. In the sidebar, drag & drop one or more PDF files (or click to browse) and click **Process Documents**.
   - If a saved `VectorDB/` already exists on disk, click **Load Existing VectorDB** to resume immediately.
3. (Optional) Open **Model & Retrieval** in the sidebar to choose your Gemini model, switch between **MMR** and **Similarity**, or adjust `k`, `fetch_k`, `lambda_mult`, `chunk_size`, and `chunk_overlap`.
4. Ask questions in the chat bar or click a starter prompt card — answers stream live with timing badges.
5. Click **sources** below any answer to inspect the exact retrieved PDF chunks and page numbers.
6. Use the sun/moon icon in the top bar to switch between dark and light themes.

## How It Works (RAG Pipeline)

1. **Ingestion** — Uploaded PDFs are parsed with `PyPDFLoader` and split into overlapping text chunks.
2. **Embedding** — Chunks are embedded using `gemini-embedding-001`.
3. **Indexing** — Vectors and metadata (filename & page number) are stored in the local `VectorDB/` Chroma database.
4. **Retrieval** — Each question retrieves the top `k` relevant chunks using MMR or similarity search.
5. **Streaming Generation** — Retrieved chunks are passed to the selected Gemini chat model via `llm.stream(...)` and streamed to the UI over Server-Sent Events with latency metrics.

## Possible Future Improvements

- Support for additional file types (DOCX, TXT, web pages)
- Multi-document source filtering in chat
- Conversation-aware follow-up questions (chat memory)
- Docker deployment configuration

## License

This project is open source and available under the [MIT License](LICENSE).
