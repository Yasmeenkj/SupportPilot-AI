
# SupportPilot AI — Intelligent Customer Support Platform

An AI-powered customer support platform that automates ticket classification, generates context-aware responses, and retrieves relevant information from a knowledge base using Retrieval-Augmented Generation (RAG).

## Application Preview

<p align="center">
  <img src="./supportpilot-dashboard.png" width="100%" alt="SupportPilot AI Dashboard">
</p>

<p align="center">
  <em>AI-powered customer support dashboard with intelligent ticket management and automation.</em>
</p>

## Features

- **AI Ticket Classification** — Automatically categorizes customer support tickets.
- **Priority Detection** — Identifies ticket priority.
- **Sentiment Analysis** — Detects customer sentiment.
- **AI Reply Generation** — Generates customer-friendly support responses.
- **RAG Knowledge Retrieval** — Retrieves relevant information to ground AI responses.
- **Ticket Management** — Create, search, filter, and manage support tickets.
- **Conversation History** — Stores AI-generated replies and conversation records.
- **Knowledge Base Management** — Add, search, and delete knowledge entries.
- **Analytics Dashboard** — Monitor ticket statistics and AI activity.
- **Local AI Models** — Uses Ollama without requiring a paid OpenAI API.

## System Architecture

```mermaid
flowchart TD
    A["Customer"] --> B["Frontend"]
    B --> C["FastAPI Backend"]
    C --> D["AI Ticket Classification"]
    C --> E["RAG Pipeline"]
    E --> F["Nomic Embeddings"]
    F --> G["ChromaDB Vector Search"]
    G --> E
    E --> H["Ollama - Llama 3.2"]
    D --> H
    H --> I["AI Generated Reply"]
    I --> J["PostgreSQL"]
    J --> B
```

## Technology Stack

| Component | Technology |
|---|---|
| Backend | Python, FastAPI |
| Frontend | HTML, CSS, JavaScript |
| Database | PostgreSQL |
| Vector Database | ChromaDB |
| AI Models | Ollama, Llama 3.2 |
| Embeddings | Nomic Embed Text |
| AI Architecture | Retrieval-Augmented Generation (RAG) |

## How It Works

1. A customer submits a support ticket.
2. The AI analyzes the ticket and identifies its category, priority, and sentiment.
3. Relevant knowledge is retrieved from ChromaDB.
4. The AI generates a response using the retrieved information.
5. The conversation is saved for future reference.
6. Analytics track support activity.

## Project Structure

```text
SupportPilot-AI/
│
├── backend/
│   ├── api/
│   ├── services/
│   ├── rag/
│   └── main.py
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── chroma_db/
├── venv/
├── requirements.txt
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Yasmeenkj/SupportPilot-AI.git
cd SupportPilot-AI
```

### 2. Create a Virtual Environment

```bash
python -m venv venv
```

### 3. Install Dependencies

```bash
venv\Scripts\activate
pip install -r requirements.txt
```

### 4. Install and Start Ollama

Download Ollama from https://ollama.com/

Pull the required models:

```bash
ollama pull llama3.2
ollama pull nomic-embed-text
```

### 5. Configure PostgreSQL

Create a PostgreSQL database and configure the database connection using your local environment settings.

### 6. Run the Backend

```bash
uvicorn backend.main:app --reload
```

Backend API: http://127.0.0.1:8000

API Documentation: http://127.0.0.1:8000/docs

### 7. Launch the Frontend

Open the frontend using VS Code Live Server.

## Key Learning Outcomes

- Building REST APIs using FastAPI.
- Integrating locally hosted Large Language Models (LLMs).
- Implementing semantic search with vector databases.
- Building Retrieval-Augmented Generation pipelines.
- Managing relational and vector databases.
- Connecting AI services with a web-based dashboard.
- Designing AI-powered customer support workflows.

## Author

**Yasmeen KJ**

B.Tech Information Technology | Aspiring AI/ML Engineer

GitHub: https://github.com/Yasmeenkj

---

<p align="center">
  <em>SupportPilot AI — Smarter Support. Faster Solutions.</em>
</p>
