
from backend.rag.vector_store import add_knowledge, search_knowledge

# Add sample knowledge
add_knowledge(
    "Customers can reset their password by clicking Forgot Password on the login page.",
    "knowledge_1"
)

add_knowledge(
    "For payment failures, customers should verify their payment details and contact support.",
    "knowledge_2"
)

print("Knowledge added successfully!")

# Search knowledge
results = search_knowledge("How can I reset my password?")

print("\nSearch Results:")
for result in results:
    print("-", result)
