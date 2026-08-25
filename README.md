# Semantic Document Retriever — AI-Powered Document Q&A System (RAG)

Semantic Document Retriver lets you upload PDF documents and ask natural-language questions about their content. It uses Retrieval-Augmented Generation (RAG) to find the most relevant sections of your document and generate grounded, accurate answers — with an interactive chat UI built in Streamlit.

## Features

- 📄 **Upload any PDF** directly from the browser — no manual file handling
- ✂️ **Automatic chunking** of documents with configurable chunk size and overlap
- 🔎 **Semantic search** using vector embeddings (Google Gemini embeddings) stored in a Chroma vector database
- 🎯 **MMR retrieval** (Maximal Marginal Relevance) to balance relevance and diversity of retrieved chunks, with adjustable `k`, `fetch_k`, and `lambda_mult`
- 💬 **Conversational chat interface** with persistent chat history
- 📚 **Source transparency** — every answer shows the exact document chunks used to generate it
- 💾 **Persistent vector store** — index once, reload and query later without re-processing
- 🚫 **Grounded answers only** — the assistant explicitly says when an answer isn't found in the document, instead of hallucinating

## Tech Stack

| Layer | Technology |
|---|---|
| UI | [Streamlit](https://streamlit.io/) |
| Orchestration | [LangChain](https://www.langchain.com/) |
| LLM & Embeddings | Google Gemini (`GoogleGenerativeAI`, `GoogleGenerativeAIEmbeddings`) |
| Vector Store | [Chroma](https://www.trychroma.com/) |
| Document Parsing | `PyPDFLoader` (pypdf) |
| Text Splitting | `RecursiveCharacterTextSplitter` |

## Project Structure

```
Semantic Document Retriever/
├── streamlit_app.py     # Main Streamlit app (ingestion + chat UI)
├── requirements.txt     # Python dependencies
├── .env                 # API keys (not committed to version control)
└── VectorDB/            # Persisted Chroma vector store (generated at runtime)
```

## Getting Started

### 1. Clone / download the project

```bash
git clone <your-repo-url>
cd DocuMind
```

### 2. Install dependencies

It's recommended to use a virtual environment:

```bash
python -m venv venv
source venv/bin/activate      # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Set up environment variables

Create a `.env` file in the project root with your Google API key:

```
GOOGLE_API_KEY=your_api_key_here
```

### 4. Run the app

```bash
streamlit run streamlit_app.py
```

The app will open in your browser at `http://localhost:8501`.

## Usage

1. Open the app and go to the sidebar.
2. Upload one or more PDF files.
3. (Optional) Adjust chunk size, chunk overlap, and MMR retrieval settings.
4. Click **Process documents** to embed and index the file(s).
5. Ask questions in the chat box — answers are generated using only the content retrieved from your document(s).
6. Expand **Sources used** under any answer to see which chunks were retrieved.
7. Use **Load existing VectorDB** to resume a previous session without re-uploading, or **Clear chat history** to start a fresh conversation.

## How It Works (RAG Pipeline)

1. **Ingestion** — Uploaded PDFs are parsed into text and split into overlapping chunks.
2. **Embedding** — Each chunk is converted into a vector representation using Gemini embeddings.
3. **Indexing** — Vectors are stored in a local Chroma database for fast similarity search.
4. **Retrieval** — When a question is asked, the most relevant chunks are retrieved using MMR search.
5. **Generation** — Retrieved chunks are passed as context to the Gemini LLM, which generates an answer grounded strictly in that context.

## Possible Future Improvements

- Support for additional file types (DOCX, TXT, web pages)
- Multi-document source filtering in chat
- User authentication and per-user document libraries
- Streaming token-by-token responses
- Deployment to Streamlit Community Cloud / Docker

## License

This project is open source and available under the [MIT License](LICENSE).
