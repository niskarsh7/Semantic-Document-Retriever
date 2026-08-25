from langchain_google_genai import GoogleGenerativeAI , GoogleGenerativeAIEmbeddings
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

llm = GoogleGenerativeAI(model="gemini-3.7-flash")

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
    query=input("You: ")
    if query==0:
        break
    
    docs = retriever.invoke(query)

    context = "\n\n".join(
        [doc.page_content for doc in docs]
    )

    final_prompt=prompt.invoke({
        "context" : context,
        "question" : query
    })

    response = llm.invoke(final_prompt)
    print(f"\n AI: {response}")