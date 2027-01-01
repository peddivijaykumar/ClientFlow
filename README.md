 
# ClientFlow – Client Relationship Management System

ClientFlow is a full-stack client management application designed to help businesses organize client information, manage follow-ups, and track business proposals in one centralized platform.

It provides a structured workflow for managing client relationships, tracking pending activities, and monitoring proposal progress. It also integrates a Model Context Protocol (MCP) server to expose business operations as tools for AI assistants.

## 🚀 Features

### 1. Client Management
- Create and manage client records.
- View the list of registered clients.
- Maintain centralized client information.

### 2. Follow-up Management
- Create follow-up activities for clients.
- Store follow-up titles, notes, and dates.
- Track pending and completed follow-ups.
- Mark follow-ups as completed.

### 3. Proposal Management
- Create business proposals for clients.
- Store proposal amounts.
- Track proposal statuses.
- Update proposal progress, such as Draft and Sent.

### 4. MCP Integration
- Integrated Model Context Protocol (MCP) server.
- Exposes application functionality as tools for AI assistants.
- Supports client, follow-up, and proposal operations.
- Enables external AI applications, such as Claude, to interact with business data through MCP.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend user interface |
| Python | Backend programming language |
| FastAPI | REST API development |
| PostgreSQL | Relational database |
| MCP | AI assistant integration |
| HTML, CSS, JavaScript | Frontend development |

## 🏗️ System Architecture

```text
                  USER
                    |
                    v
             React Frontend
                Port 5173
                    |
                    v
             FastAPI Backend
                Port 8000
                    |
                    v
               PostgreSQL
                Port 5432
                    ^
                    |
                MCP Server
                Port 8001
                    ^
                    |
             External AI Client
                (Claude)
```

The React frontend communicates with the FastAPI backend through API requests. The backend handles business logic and database operations using PostgreSQL.

The MCP server exposes selected application operations as tools, allowing compatible external AI clients to interact with the application.

## 🔄 Application Workflow

1. The user accesses the ClientFlow application through the React frontend.
2. The frontend sends requests to the FastAPI backend.
3. The backend processes the requests and communicates with PostgreSQL.
4. Client information, follow-ups, and proposals are stored and retrieved from the database.
5. The frontend displays the updated information.
6. External AI clients can access supported operations through the MCP server.

## 🤖 MCP Server Tools

The MCP server exposes eight tools:

| Category | Available Operations |
|---|---|
| Clients | List clients, Create client |
| Follow-ups | List follow-ups, Create follow-up, Complete follow-up |
| Proposals | List proposals, Create proposal, Update proposal status |

This integration makes the application's business operations accessible to compatible AI assistants.

## 📂 Project Structure

```text
ClientFlow/
│
├── backend/
│   ├── app/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── database.py
│   │   ├── main.py
│   │   └── mcp_server.py
│   │
│   ├── requirements.txt
│   └── start_mcp.bat
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Python 3.10+
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/peddivijaykumar/ClientFlow.git

cd ClientFlow
```

### 2. Backend Setup

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```powershell
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure your PostgreSQL database connection using the environment variable names expected by the backend configuration.

Start the FastAPI server:

```bash
uvicorn app.main:app --reload --port 8000
```

API documentation:

```text
http://localhost:8000/docs
```

### 3. Frontend Setup

Open another terminal:

```bash
cd ClientFlow/frontend
```

Install dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

Frontend:

```text
http://localhost:5173
```

### 4. MCP Server Setup

From the backend directory, run:

```powershell
.\start_mcp.bat
```

The MCP server is configured to run on port `8001` with the `/mcp` endpoint.

## 🔐 Environment Configuration

Keep database credentials and other sensitive configuration values in environment variables.

Do not upload `.env` files, passwords, database credentials, or API secrets to GitHub.

## 🌟 Advantages

- Centralized client information management.
- Organized follow-up tracking.
- Improved proposal management.
- Reduced manual tracking of business activities.
- Structured backend architecture.
- Persistent data storage using PostgreSQL.
- AI assistant integration through MCP.
- Modular and extensible full-stack architecture.

## 🔮 Future Enhancements

- Dashboard analytics and business performance insights.
- Email and notification integration.
- Advanced client search and filtering.
- Follow-up reminders and scheduling.
- Proposal document generation.
- Role-based access control.
- AI-powered client insights and workflow automation.

## 👨‍💻 Developer

**Vijay Kumar**

- GitHub: https://github.com/peddivijaykumar
- Project Repository: https://github.com/peddivijaykumar/ClientFlow

---

**ClientFlow – Simplifying Client Management Through Automation and AI Integration.**