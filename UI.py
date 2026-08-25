"""
Streamlit UI for a PDF RAG chatbot built on LangChain + Chroma + Gemini.

Combines the two scripts you had:
  - document loader/main.py  -> ingestion (load PDF, split, embed, persist)
  - main2.py                 -> retrieval + chat with the LLM

Run with:
    streamlit run streamlit_app.py

Make sure your .env file (with GOOGLE_API_KEY) is in the same folder,
or set the env var another way before launching Streamlit.
"""

import os
import shutil
import tempfile

import streamlit as st
from dotenv import load_dotenv

from langchain_community.document_loaders import PyPDFLoader
from langchain_google_genai import GoogleGenerativeAI, GoogleGenerativeAIEmbeddings
from langchain_chroma import Chroma
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.prompts import ChatPromptTemplate

load_dotenv()

PERSIST_DIR = "VectorDB"

st.set_page_config(page_title="PDF RAG Chatbot", page_icon="📄", layout="wide")

# --------------------------------------------------------------------------
# Cached resources (created once per session, not on every rerun)
# --------------------------------------------------------------------------


@st.cache_resource(show_spinner=False)
def get_embedding_model():
    return GoogleGenerativeAIEmbeddings(model="gemini-embedding-001")


@st.cache_resource(show_spinner=False)
def get_llm():
    return GoogleGenerativeAI(model="gemini-3.7-flash")


def get_prompt():
    return ChatPromptTemplate.from_messages(
        [
            (
                "system",
                """You are a helpful AI assistant.

Use ONLY the provided context to answer the question.

If the answer is not present in the context,
say: "I could not find the answer in the document."
""",
            ),
            (
                "human",
                """Context:{context}

Question:{question}
""",
            ),
        ]
    )


# --------------------------------------------------------------------------
# Session state defaults
# --------------------------------------------------------------------------

if "messages" not in st.session_state:
    st.session_state.messages = []  # list of {"role": ..., "content": ...}

if "vector_store" not in st.session_state:
    st.session_state.vector_store = None

if "processed_files" not in st.session_state:
    st.session_state.processed_files = []


# --------------------------------------------------------------------------
# Ingestion logic (from "document loader/main.py")
# --------------------------------------------------------------------------


def ingest_pdfs(uploaded_files, chunk_size, chunk_overlap, reset_existing):
    """Load, split, embed and persist uploaded PDFs into Chroma."""
    if reset_existing and os.path.exists(PERSIST_DIR):
        shutil.rmtree(PERSIST_DIR)

    all_docs = []
    with tempfile.TemporaryDirectory() as tmp_dir:
        for uploaded_file in uploaded_files:
            tmp_path = os.path.join(tmp_dir, uploaded_file.name)
            with open(tmp_path, "wb") as f:
                f.write(uploaded_file.getbuffer())

            loader = PyPDFLoader(tmp_path)
            docs = loader.load()
            all_docs.extend(docs)

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
    )
    chunks = splitter.split_documents(all_docs)

    embedding_model = get_embedding_model()

    vector_store = Chroma.from_documents(
        documents=chunks,
        embedding=embedding_model,
        persist_directory=PERSIST_DIR,
    )

    return vector_store, len(chunks)


def load_existing_vector_store():
    embedding_model = get_embedding_model()
    return Chroma(
        persist_directory=PERSIST_DIR,
        embedding_function=embedding_model,
    )


# --------------------------------------------------------------------------
# Retrieval + answer logic (from "main2.py")
# --------------------------------------------------------------------------


def answer_query(vector_store, query, k, fetch_k, lambda_mult):
    retriever = vector_store.as_retriever(
        search_type="mmr",
        search_kwargs={"k": k, "fetch_k": fetch_k, "lambda_mult": lambda_mult},
    )

    docs = retriever.invoke(query)
    context = "\n\n".join(doc.page_content for doc in docs)

    prompt = get_prompt()
    final_prompt = prompt.invoke({"context": context, "question": query})

    llm = get_llm()
    response = llm.invoke(final_prompt)

    return response, docs


# --------------------------------------------------------------------------
# Sidebar — document upload & ingestion controls
# --------------------------------------------------------------------------

with st.sidebar:
    st.header("📄 Document Upload")

    uploaded_files = st.file_uploader(
        "Upload one or more PDFs",
        type=["pdf"],
        accept_multiple_files=True,
    )

    with st.expander("Chunking & retrieval settings"):
        chunk_size = st.number_input("Chunk size", min_value=100, max_value=5000, value=1000, step=100)
        chunk_overlap = st.number_input("Chunk overlap", min_value=0, max_value=1000, value=50, step=10)
        st.markdown("---")
        k = st.slider("k (chunks returned)", 1, 10, 4)
        fetch_k = st.slider("fetch_k (candidates for MMR)", 1, 30, 10)
        lambda_mult = st.slider("lambda_mult (diversity vs relevance)", 0.0, 1.0, 0.5)

    reset_existing = st.checkbox(
        "Replace existing vector store", value=True,
        help="If unchecked, new documents are added on top of any existing VectorDB.",
    )

    process_clicked = st.button("Process documents", type="primary", disabled=not uploaded_files)

    if process_clicked and uploaded_files:
        with st.spinner("Reading, splitting and embedding your PDF(s)..."):
            try:
                vector_store, num_chunks = ingest_pdfs(
                    uploaded_files, chunk_size, chunk_overlap, reset_existing
                )
                st.session_state.vector_store = vector_store
                st.session_state.processed_files = [f.name for f in uploaded_files]
                st.success(f"Indexed {num_chunks} chunks from {len(uploaded_files)} file(s).")
            except Exception as e:
                st.error(f"Failed to process documents: {e}")

    st.markdown("---")
    if st.session_state.vector_store is None and os.path.exists(PERSIST_DIR):
        if st.button("Load existing VectorDB"):
            try:
                st.session_state.vector_store = load_existing_vector_store()
                st.success("Loaded existing vector store from disk.")
            except Exception as e:
                st.error(f"Failed to load existing vector store: {e}")

    if st.session_state.processed_files:
        st.caption("Indexed files:")
        for name in st.session_state.processed_files:
            st.caption(f"• {name}")

    if st.button("Clear chat history"):
        st.session_state.messages = []
        st.rerun()


# --------------------------------------------------------------------------
# Main chat area
# --------------------------------------------------------------------------

st.title("📄 Chat with your PDF")
st.caption("Upload a document in the sidebar, click **Process documents**, then ask questions below.")

if st.session_state.vector_store is None:
    st.info("No document indexed yet. Upload a PDF and click **Process documents** in the sidebar to get started.")

for msg in st.session_state.messages:
    with st.chat_message(msg["role"]):
        st.markdown(msg["content"])
        if msg["role"] == "assistant" and msg.get("sources"):
            with st.expander("Sources used"):
                for i, src in enumerate(msg["sources"], start=1):
                    st.markdown(f"**Chunk {i}**")
                    st.text(src[:500] + ("..." if len(src) > 500 else ""))

query = st.chat_input(
    "Ask a question about your document..."
    if st.session_state.vector_store is not None
    else "Process a document first to enable chat",
    disabled=st.session_state.vector_store is None,
)

if query:
    st.session_state.messages.append({"role": "user", "content": query})
    with st.chat_message("user"):
        st.markdown(query)

    with st.chat_message("assistant"):
        with st.spinner("Thinking..."):
            try:
                response, docs = answer_query(
                    st.session_state.vector_store, query, k, fetch_k, lambda_mult
                )
                st.markdown(response)
                sources = [d.page_content for d in docs]
                with st.expander("Sources used"):
                    for i, src in enumerate(sources, start=1):
                        st.markdown(f"**Chunk {i}**")
                        st.text(src[:500] + ("..." if len(src) > 500 else ""))
                st.session_state.messages.append(
                    {"role": "assistant", "content": response, "sources": sources}
                )
            except Exception as e:
                error_msg = f"Something went wrong: {e}"
                st.error(error_msg)
                st.session_state.messages.append({"role": "assistant", "content": error_msg})