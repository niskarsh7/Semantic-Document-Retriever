from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings
from dotenv import load_dotenv
load_dotenv()
from langchain_chroma import Chroma
from langchain_core.prompts import ChatPromptTemplate

embedding_model= GoogleGenerativeAIEmbeddings(model="gemini-embedding-001")

vector_store=Chroma(
    persist_directory="VectorDB",
    embedding_function=embedding_model
)

retriever=vector_store.as_retriever(
    search_type = "mmr",
    search_kwargs = {
        "k" : 4,
        "fetch_k" : 10,
        "lambda_mult" : 0.5
    }
)

llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    thinking_budget=0,
    timeout=30,
    max_retries=2,
)

#Prompt Template
prompt = ChatPromptTemplate.from_messages(
    [
        (
            "system",
             """You are a helpful AI assistant.

Use ONLY the provided context to answer the question.

If the answer is not present in the context,
say: "I could not find the answer in the document."
"""

        ),
        (
            "human",
    """Context:{context}

    Question:{question}
    """
            
        )
    ]
) 

print("RAG System Created Successfully")
print("Press 0 to Exit")

while True:
    query = input("You: ")
    if query.strip() == "0":
        break

    docs = retriever.invoke(query)

    context = "\n\n".join(
        [doc.page_content for doc in docs]
    )

    final_prompt = prompt.invoke({
        "context": context,
        "question": query
    })

    print("\nAI: ", end="", flush=True)
    for chunk in llm.stream(final_prompt):
        if chunk.text:
            print(chunk.text, end="", flush=True)
    print()