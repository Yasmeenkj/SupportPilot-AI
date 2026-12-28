
import chromadb
import ollama
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[2]
CHROMA_PATH = BASE_DIR / "chroma_db"

client = chromadb.PersistentClient(path=str(CHROMA_PATH))


class OllamaEmbeddingFunction:

    def name(self):
        return "ollama-nomic-embed-text"

    def embed(self, input):
        embeddings = []

        for text in input:
            response = ollama.embeddings(
                model="nomic-embed-text",
                prompt=text
            )
            embeddings.append(response["embedding"])

        return embeddings

    def embed_query(self, input):
        return self.embed(input)

    def __call__(self, input):
        return self.embed(input)

    @staticmethod
    def build_from_config(config):
        return OllamaEmbeddingFunction()

    def get_config(self):
        return {}


collection = client.get_or_create_collection(
    name="support_knowledge",
    embedding_function=OllamaEmbeddingFunction(),
    metadata={"hnsw:space": "cosine"}
)


def add_knowledge(text: str, knowledge_id: str):
    collection.upsert(
        documents=[text],
        ids=[knowledge_id]
    )


def get_all_knowledge():
    results = collection.get(
        include=["documents"]
    )

    knowledge_entries = []

    ids = results.get("ids", [])
    documents = results.get("documents", [])

    for knowledge_id, document in zip(ids, documents):
        knowledge_entries.append({
            "knowledge_id": knowledge_id,
            "content": document
        })

    return knowledge_entries


def delete_knowledge(knowledge_id: str):
    existing = collection.get(ids=[knowledge_id])

    if not existing.get("ids"):
        return False

    collection.delete(ids=[knowledge_id])
    return True



def search_knowledge(query: str, n_results: int = 5):

    if collection.count() == 0:
        return []

    results = collection.query(
        query_texts=[query],
        n_results=min(n_results, collection.count()),
        include=["documents", "distances"]
    )

    documents = results.get("documents", [[]])[0]
    distances = results.get("distances", [[]])[0]

    relevant_knowledge = []

    print("\n========== KNOWLEDGE RETRIEVAL ==========")
    print("Customer query:", query)

    for document, distance in zip(documents, distances):

        print("\nDistance:", distance)

        if document and distance <= 0.40:
            relevant_knowledge.append(document)
            print("Status: RELEVANT")
            print("Retrieved:", document)
        else:
            print("Status: FILTERED OUT")

    print("\nTotal relevant documents:", len(relevant_knowledge))
    print("=========================================\n")

    return relevant_knowledge[:3]

