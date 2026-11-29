# CortexAI

CortexAI is a full-stack AI assistant platform that combines chat, web search, coding, document processing, presentation generation, and image tools in one interface.

Users interact through a modern React application. Requests pass through an API gateway to specialized backend services, with conversation data, sessions, usage credits, and payment status stored by the platform's supporting services.

## What It Does

- Provides conversational AI responses
- Routes requests to specialized agents
- Searches the web for current information
- Assists with code generation and debugging
- Answers questions about uploaded PDF documents
- Generates PDF documents and PowerPoint presentations
- Analyzes uploaded images
- Generates images
- Stores conversations and message history
- Supports Google authentication
- Tracks plans and usage credits
- Processes payments and paid subscriptions

## Project Structure

```text
CortexAI/
├── Frontend/
│   ├── React interface
│   ├── Redux application state
│   ├── Firebase authentication
│   └── AI chat and artifact components
└── Backend/
    ├── API gateway
    ├── Authentication service
    ├── Chat and conversation service
    ├── AI agent service
    ├── Billing service
    └── Shared Redis infrastructure
```

## Technology Stack

### Frontend

- React
- Vite
- Redux Toolkit
- Tailwind CSS
- Firebase Authentication
- Axios
- Monaco Editor
- React Markdown

### Backend

- Node.js
- Express
- MongoDB and Mongoose
- Redis
- Firebase Admin
- LangChain
- LangGraph
- Razorpay
- AWS S3
- Qdrant

### AI Integrations

CortexAI uses multiple AI providers for different tasks:

- Groq for chat and search
- OpenRouter for coding assistance
- Google Gemini for image analysis and PDF embeddings
- Tavily for web search
- Cloudflare Workers AI for image generation

## How It Works

```text
User
  |
  v
React frontend
  |
  v
API gateway
  |
  +-- Authentication service
  +-- Chat service
  +-- AI agent service
  +-- Billing service
```

1. A user signs in through Google Authentication.
2. The authentication service creates an application session.
3. The frontend sends chat, document, image, or billing requests to the gateway.
4. The gateway verifies the session and routes the request to the correct service.
5. LangGraph determines whether the request is for chat, search, coding, document generation, image analysis, or another agent.
6. The response is saved to the conversation and shown in the interface.

## Available Agents

| Agent | Purpose |
| --- | --- |
| Chat | General questions and explanations |
| Search | Current information and web research |
| Coding | Programming, debugging, and software design |
| PDF | PDF document generation |
| PPT | PowerPoint presentation generation |
| Vision | Image identification and image generation |
| PDF RAG | Answers grounded in an uploaded PDF |
| Image Analyzer | Analysis of uploaded images |

For PDF documents, CortexAI extracts text, divides it into sections, ranks relevant content, and sends that context to the AI model. Qdrant may be used for vector search, with a local text-ranking fallback.

## Data and Session Management

- MongoDB stores users, conversations, messages, and payments.
- Redis stores authenticated sessions and recent conversation memory.
- AWS S3 stores uploaded or generated artifacts where configured.
- Usage credits are deducted from a user's account when specialized agents are used.
- Razorpay supports checkout and paid credit or plan updates.

## Core Features

### Conversation Interface

The interface supports user and assistant messages, Markdown rendering, code output, image responses, and generated artifacts.

### Specialized Routing

Requests are automatically classified and routed to the most suitable agent. Users can also choose an agent explicitly.

### Document Tools

PDF uploads can be analyzed as context. The platform can also generate PDF documents and presentation files.

### Credit-Based Usage

Different operations consume different amounts of credits. Chat, search, coding, document, and vision actions have their own usage costs.

### Authentication

Google sign-in is handled by Firebase. The backend creates a secure application session for subsequent requests. Firebase Admin credentials are supplied through the auth service's runtime environment, not a credential file in the repository.

## Deployment Model

The system is designed as a set of independently runnable services:

- A public API gateway
- One authentication service
- One chat service
- One AI agent service
- One billing service
- A React frontend

This microservice structure allows individual services to be started, scaled, or deployed independently.

## Current Project Status

CortexAI is an active application prototype with the main frontend, authentication, chat, agent routing, billing, and artifact features implemented.

Before public deployment, the project should receive additional hardening, including automated tests, centralized configuration validation, rate limiting, structured logging, API documentation, CI/CD, and production secrets management.

## License

No license is currently specified in the repository.
