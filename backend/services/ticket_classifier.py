
import json
import ollama


VALID_CATEGORIES = [
    "Account Access",
    "Technical Issue",
    "Billing and Payment",
    "Product Issue",
    "Refund and Cancellation",
    "General Inquiry",
    "Other"
]

VALID_PRIORITIES = ["low", "medium", "high"]

VALID_SENTIMENTS = ["positive", "neutral", "negative"]


def detect_sentiment(subject: str, description: str):
    """
    Detect clear emotional language before using AI.
    """

    text = f"{subject} {description}".lower()

    negative_keywords = [
        "frustrating",
        "frustrated",
        "angry",
        "furious",
        "disappointed",
        "unhappy",
        "upset",
        "terrible",
        "worst",
        "ridiculous",
        "unacceptable",
        "annoying",
        "annoyed",
        "dissatisfied",
        "poor service",
        "very bad",
        "fed up",
        "waste of time",
        "not happy",
        "money back",
        "charged twice",
        "charged again",
        "still not working"
    ]

    positive_keywords = [
        "thank you",
        "thanks",
        "appreciate",
        "excellent",
        "amazing",
        "wonderful",
        "great service",
        "very happy",
        "satisfied",
        "helpful",
        "fantastic",
        "love your product"
    ]

    if any(keyword in text for keyword in negative_keywords):
        return "negative"

    if any(keyword in text for keyword in positive_keywords):
        return "positive"

    return None


def classify_ticket(subject: str, description: str):

    prompt = f"""
You are an expert AI customer support ticket classifier.

Analyze the customer's message carefully.

TICKET DETAILS:

Subject: {subject}
Description: {description}

CLASSIFICATION RULES:

1. CATEGORY:

Choose exactly one category.

- Account Access:
  Login problems, forgotten passwords, locked accounts,
  authentication and account access.

- Technical Issue:
  Application crashes, website errors, bugs,
  loading problems and technical failures.

- Billing and Payment:
  Duplicate charges, failed payments, incorrect bills,
  payment processing and transaction issues.

- Product Issue:
  Damaged products, defective items, missing parts,
  product quality and product functionality.

- Refund and Cancellation:
  Refund requests, order cancellations,
  return requests and cancellation status.

- General Inquiry:
  General questions and information requests.

- Other:
  Issues that do not reasonably fit another category.

A duplicate payment belongs to Billing and Payment.

2. PRIORITY:

- High:
  Critical service failures, security concerns,
  complete account lockouts, urgent payment problems,
  or issues preventing essential usage.

- Medium:
  Normal technical problems, billing questions,
  login difficulties with possible alternatives,
  and issues affecting some functionality.

- Low:
  General questions, minor inconveniences,
  feature suggestions and non-urgent requests.

Do not assign High priority to every complaint.

3. SENTIMENT:

- Positive: Appreciation, satisfaction or happiness.
- Negative: Frustration, anger, disappointment or dissatisfaction.
- Neutral: Factual questions or reports without clear emotional language.

IMPORTANT:
Focus on the customer's actual emotional tone.
Words expressing frustration or dissatisfaction indicate negative sentiment.
Do not automatically classify every reported problem as negative.

Return ONLY valid JSON:

{{
    "category": "one valid category",
    "priority": "low, medium, or high",
    "sentiment": "positive, neutral, or negative"
}}
"""

    try:
        response = ollama.chat(
            model="llama3.2",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are a precise customer support "
                        "classification system. Return valid JSON only."
                    )
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            format="json",
            options={
                "temperature": 0
            }
        )

        result = json.loads(
            response["message"]["content"]
        )

        category = result.get("category", "Other")
        priority = str(
            result.get("priority", "medium")
        ).lower()

        sentiment = str(
            result.get("sentiment", "neutral")
        ).lower()

        if category not in VALID_CATEGORIES:
            category = "Other"

        if priority not in VALID_PRIORITIES:
            priority = "medium"

        if sentiment not in VALID_SENTIMENTS:
            sentiment = "neutral"

        # Override AI sentiment when clear emotional
        # language is detected.
        detected_sentiment = detect_sentiment(
            subject,
            description
        )

        if detected_sentiment:
            sentiment = detected_sentiment

        return {
            "category": category,
            "priority": priority,
            "sentiment": sentiment
        }

    except Exception as error:
        print("AI classification error:", error)

        detected_sentiment = detect_sentiment(
            subject,
            description
        )

        return {
            "category": "Other",
            "priority": "medium",
            "sentiment": detected_sentiment or "neutral"
        }
