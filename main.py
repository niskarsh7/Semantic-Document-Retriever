from langchain_community.document_loaders import PyPDFLoader
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from dotenv import load_dotenv
load_dotenv()
from langchain_chroma import Chroma
from langchain_text_splitters import RecursiveCharacterTextSplitter

document=PyPDFLoader("document loader/main.pdf")
docs=document.load()

txt_splitter= RecursiveCharacterTextSplitter(
    chunk_size=1000,
    chunk_overlap=50
)

chunks=txt_splitter.split_documents(docs)

embedding_model=GoogleGenerativeAIEmbeddings(model="gemini-embedding-001")

vector_store=Chroma.from_documents(
    documents=chunks,
    embedding=embedding_model,
    persist_directory="VectorDB"
)
