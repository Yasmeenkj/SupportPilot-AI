
<div align="center">

<img src="https://capsule-render.vercel.app/api?type=rect&color=0:080B16,50:17152E,100:26345C&height=180&section=header&text=SUPPORTPILOT%20AI&fontSize=42&fontColor=E5C98B&fontAlignY=42&desc=INTELLIGENT%20CUSTOMER%20SUPPORT%20PLATFORM&descSize=14&descColor=C9D1F0&descAlignY=68" width="100%"/>

### AI-Powered Customer Support Automation

**Classify tickets. Understand customers. Generate intelligent responses.**

<br/>

<img src="https://img.shields.io/badge/Python-080B16?style=for-the-badge&logo=python&logoColor=9B7CFF"/>
<img src="https://img.shields.io/badge/FastAPI-080B16?style=for-the-badge&logo=fastapi&logoColor=9B7CFF"/>
<img src="https://img.shields.io/badge/PostgreSQL-080B16?style=for-the-badge&logo=postgresql&logoColor=E5C98B"/>
<img src="https://img.shields.io/badge/ChromaDB-080B16?style=for-the-badge&logoColor=9B7CFF"/>
<img src="https://img.shields.io/badge/Ollama-080B16?style=for-the-badge&logoColor=E5C98B"/>

<br/><br/>

<a href="https://github.com/Yasmeenkj/SupportPilot-AI">
<img src="https://img.shields.io/badge/GitHub-Explore%20Repository-9B7CFF?style=for-the-badge&logo=github&logoColor=white"/>
</a>

</div>

---

## ◈ Overview

**SupportPilot AI** is an intelligent customer support platform designed to simplify support operations through Artificial Intelligence and Retrieval-Augmented Generation (RAG).

The platform analyzes customer tickets, identifies their category and priority, detects sentiment, and generates context-aware responses using information retrieved from a knowledge base.

Built with locally hosted AI models through Ollama, SupportPilot AI provides an AI-powered workflow without depending on paid OpenAI API credits.

## ◈ Application Preview

<div align="center">

<img src="https://github.com/Yasmeenkj/SupportPilot-AI/blob/main/support.png?raw=true" width="100%" alt="SupportPilot AI Dashboard"/>

<br/>

<sub>SupportPilot AI — Intelligent Customer Support Dashboard</sub>

</div>

## ◈ Core Capabilities

<table>
<tr>
<td width="50%" valign="top">

### ◇ AI Ticket Classification

Automatically analyzes incoming tickets and assigns suitable categories.

### ◇ Priority Detection

Identifies low, medium, and high-priority customer issues.

### ◇ Sentiment Analysis

Understands customer sentiment to support better responses.

### ◇ Intelligent Reply Generation

Generates professional, customer-friendly responses using AI.

</td>
<td width="50%" valign="top">

### ◇ RAG Knowledge Retrieval

Retrieves relevant information from a vector database to ground AI responses.

### ◇ Ticket Management

Create, search, filter, and manage customer support tickets.

### ◇ Conversation History

Maintains ticket conversations and AI-generated replies.

### ◇ Analytics Dashboard

Displays ticket statistics and AI activity.

</td>
</tr>
</table>

---

## ◈ How It Works

<div align="center">

<img src="https://img.shields.io/badge/01-Customer%20Submits%20Ticket-17152E?style=for-the-badge"/>
<br/>
↓
<br/>
<img src="https://img.shields.io/badge/02-AI%20Ticket%20Analysis-17152E?style=for-the-badge"/>
<br/>
↓
<br/>
<img src="https://img.shields.io/badge/03-Knowledge%20Retrieval%20%7C%20RAG-26345C?style=for-the-badge"/>
<br/>
↓
<br/>
<img src="https://img.shields.io/badge/04-Context%20Aware%20AI%20Response-26345C?style=for-the-badge"/>
<br/>
↓
<br/>
<img src="https://img.shields.io/badge/05-Conversation%20Storage%20%26%20Analytics-9B7CFF?style=for-the-badge"/>

</div>

1. A customer submits a support ticket through the frontend.
2. FastAPI processes the request and sends it for AI analysis.
3. The AI identifies the ticket category, priority, and sentiment.
4. The RAG pipeline retrieves relevant knowledge using semantic search.
5. Ollama generates a context-aware customer support response.
6. The conversation is stored in PostgreSQL.

---

## ◈ System Architecture

```mermaid
flowchart TD
    A["Customer"] --> B["Frontend Dashboard"]
    B --> C["FastAPI Backend"]

    C --> D["Ticket Classification"]
    C --> E["RAG Pipeline"]

    D --> F["Ollama - Llama 3.2"]

    E --> G["Nomic Embeddings"]
    G --> H["ChromaDB Vector Search"]
    H --> I["Retrieved Knowledge"]
    I --> F

    F --> J["AI Generated Reply"]
    J --> K["PostgreSQL"]
    K --> B
```

---

## ◈ Technology Stack

<div align="center">

| Layer | Technologies |
|:---|:---|
| **Backend** | Python, FastAPI |
| **Frontend** | HTML5, CSS3, JavaScript |
| **Relational Database** | PostgreSQL |
| **Vector Database** | ChromaDB |
| **LLM Runtime** | Ollama |
| **Language Model** | Llama 3.2 |
| **Embedding Model** | Nomic Embed Text |
| **AI Architecture** | Retrieval-Augmented Generation (RAG) |

</div>

---

## ◈ Project Structure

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
├── requirements.txt
└── README.md
```

---

## ◈ Getting Started

Follow these steps to run SupportPilot AI locally.

### 01. Clone the Repository

```bash
git clone https://github.com/Yasmeenkj/SupportPilot-AI.git
cd SupportPilot-AI
```

### 02. Create a Virtual Environment

```bash
python -m venv venv
```

Activate it on Windows:

```powershell
.\venv\Scripts\activate
```

### 03. Install Dependencies

```bash
pip install -r requirements.txt
```

### 04. Install Ollama Models

Download Ollama from:

https://ollama.com/

Pull the required models:

```bash
ollama pull llama3.2
ollama pull nomic-embed-text
```

### 05. Configure PostgreSQL

Create a PostgreSQL database and configure your database connection using your local environment settings.

### 06. Start the Backend

```bash
uvicorn backend.main:app --reload
```

Backend:

`http://127.0.0.1:8000`

API Documentation:

`http://127.0.0.1:8000/docs`

### 07. Launch the Frontend

Open the frontend using VS Code Live Server.

---

## ◈ Key Learning Outcomes

- Developing REST APIs using FastAPI.
- Integrating locally hosted Large Language Models.
- Implementing Retrieval-Augmented Generation pipelines.
- Creating semantic search systems using vector databases.
- Working with PostgreSQL and ChromaDB.
- Connecting AI services with frontend applications.
- Building intelligent automation workflows.

---

## ◈ Future Improvements

- User authentication and role-based access control.
- Advanced ticket assignment and routing.
- Real-time customer support chat.
- Improved analytics and reporting.
- More advanced RAG evaluation and response quality monitoring.

---

## ◈ Developer

<div align="center">

<img src="https://img.shields.io/badge/DEVELOPED%20BY-YASMEEN%20KJ-9B7CFF?style=for-the-badge"/>

### Yasmeen KJ

**B.Tech Information Technology | Aspiring AI/ML Engineer**

Interested in Generative AI, RAG Systems, AI Agents, and Intelligent Automation.

<br/>

<a href="https://github.com/Yasmeenkj">
<img src="https://img.shields.io/badge/GitHub-080B16?style=for-the-badge&logo=github&logoColor=E5C98B"/>
</a>

<br/><br/>

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:9B7CFF,50:17152E,100:080B16&height=110&section=footer" width="100%"/>

**Smarter Support. Faster Solutions.**

</div>
