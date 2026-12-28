
import ollama

from backend.rag.vector_store import search_knowledge


def generate_reply(
    subject: str,
    description: str,
    category: str,
    priority: str,
    customer_name: str = "Customer"
):
    # 1. Retrieve relevant knowledge from ChromaDB
    knowledge = search_knowledge(description, n_results=3)

    if knowledge:
        context = "\n\n".join(str(item) for item in knowledge)
        knowledge_found = True
    else:
        context = "No relevant knowledge found."
        knowledge_found = False

    # 2. Build the AI prompt
    prompt = f"""
You are SupportPilot AI, an accurate and professional
customer support response assistant.

CUSTOMER DETAILS:
Customer Name: {customer_name}
Subject: {subject}
Issue: {description}
Category: {category}
Priority: {priority}

RETRIEVED KNOWLEDGE FROM THE COMPANY KNOWLEDGE BASE:
{context}

KNOWLEDGE USAGE RULES:

1. Carefully read the retrieved knowledge before answering.

2. If relevant knowledge is available, use its actual
   information to answer the customer's question.

3. Explain the relevant steps and guidance clearly.
   Do not simply say "contact our support team" when
   the knowledge base contains more specific guidance.

4. Do not add policies, eligibility conditions,
   processing times, or procedures that are not
   explicitly supported by the retrieved knowledge.

5. If no relevant knowledge is available, acknowledge
   that the information is unavailable and ask the
   customer to contact support for assistance.

6. Never invent company information or procedures.

STRICT CUSTOMER SUPPORT RULES:

- Begin with: Hello {customer_name},
- Always use the actual customer name.
- Address the customer's specific issue.
- Never invent information about customer accounts,
  orders, payments, transactions, or company systems.
- Never claim that you checked an order or verified
  a payment.
- Never claim that a refund was approved or initiated.
- Never guarantee refunds or compensation.
- Never promise a resolution time.
- Never pretend to be a human agent.
- Never repeat the entire customer complaint.
- Use simple, natural, professional English.
- Keep the response concise and helpful.

RESPONSE FORMAT:
1. Personalized greeting.
2. Acknowledge the customer's concern.
3. Provide relevant knowledge-base guidance when available.
4. Ask for necessary information if needed.
5. Explain the appropriate next step.
6. Offer further assistance.

Sign off with:
Support Team

Return ONLY the customer-facing response.
"""

    try:
        response = ollama.chat(
            model="llama3.2",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are a truthful customer support AI. "
                        "Use retrieved company knowledge accurately. "
                        "Never fabricate policies, actions, account "
                        "access, payment verification, or promises."
                    )
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            options={
                "temperature": 0
            }
        )

        return response["message"]["content"].strip()

    except Exception as error:
        print("AI reply generation error:", error)
        raise
