# CodeCollab - Real-time Collaborative Code Editor

## Overview

CodeCollab is a room-based collaborative code editor platform that enables real-time pair programming and team coding. The application combines the functionality of VS Code, Google Meet, and AI coding assistants into a unified developer collaboration experience.

Key features include:
- Real-time collaborative code editing with shared cursors across multiple participants
- Multi-language support (C, C++, Java, Python, JavaScript, SQL, PHP, Go, Rust, Dart, Shell)
- Integrated WebRTC group audio calls with visual indicators
- AI-powered code assistance (explanation, bug fixing, refactoring, language conversion, complexity analysis)
- Secure sandboxed code execution with performance metrics
- Room-based architecture with unique 6-character alphanumeric codes
- Integrated chat with code snippet sharing and reactions
- Host controls for managing participants and room settings
- Project export capabilities (code, chat logs, AI interactions, complexity reports)

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 18 with TypeScript for type-safe component development
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management and caching
- Framer Motion for smooth animations and transitions
- Monaco Editor (@monaco-editor/react) for the core code editing experience
- shadcn/ui component library built on Radix UI primitives
- Tailwind CSS with custom design tokens for styling

**Design System:**
- Dark theme throughout with neon accent colors (electric blue, cyan, purple)
- Glassmorphism panels for floating UI elements (chat, AI assistant, audio overlays)
- Typography: Inter for UI, JetBrains Mono for code
- Grid-based layouts with 2/4/6/8 spacing units
- Professional developer-focused aesthetics inspired by VS Code

**State Management:**
- Local state hooks for UI interactions and temporary state
- Custom hooks in `lib/store.ts` for room state, WebSocket connections, and audio call management
- React Query for API data fetching and synchronization
- WebSocket-based real-time state synchronization for collaborative features

**Key UI Components:**
- `CodeEditor`: Monaco-based editor with remote cursor rendering and collaborative editing
- `ChatPanel`: Real-time messaging with code snippets and emoji reactions
- `AIAssistant`: Interface for AI-powered code operations with interaction history
- `AudioCall`: WebRTC audio interface with participant tiles and speaking indicators
- `ExecutionOutput`: Code execution results with complexity analysis
- `FileExplorer`: Project file tree navigation
- `ParticipantsList`: Live participant management with permissions
- `HostControls`: Room management and export functionality

### Backend Architecture

**Technology Stack:**
- Node.js with Express.js for HTTP server
- WebSocket (ws library) for real-time bidirectional communication
- TypeScript for type safety across the stack
- Drizzle ORM for database operations
- Neon serverless PostgreSQL for data persistence

**API Design:**
- RESTful endpoints for room creation, joining, and management (`/api/rooms/*`)
- WebSocket protocol for real-time events (code changes, cursor movements, chat, audio state)
- Zod schemas for request/response validation (defined in `shared/schema.ts`)
- Session-based state management for participant tracking

**WebSocket Event Types:**
- `join`: Participant joins a room
- `leave`: Participant disconnects
- `code-change`: Collaborative code edits
- `cursor-move`: Real-time cursor position updates
- `selection-change`: Code selection synchronization
- `chat-message`: Text and code snippet messages
- `ai-request`: AI assistant interactions
- `execute-code`: Code execution requests
- `audio-state`: Voice call connection states

**Code Execution:**
- Isolated sandbox containers per language (security isolation)
- Language-specific execution environments
- Metrics collection: execution time, memory usage, theoretical complexity
- Error handling and output streaming

### Data Storage

**Database Schema (Drizzle ORM with PostgreSQL):**

The application uses Drizzle ORM configured for PostgreSQL (Neon serverless). The schema is defined in `shared/schema.ts` with TypeScript types and Zod validation.

**Core Data Models:**
- **Room**: id, code (6-char unique), name, hostId, language, content (code), isLocked, isPermanent, participants[], createdAt, lastActivity
- **Participant**: id, username, color, isHost, canEdit, isMuted, isAudioConnected, joinedAt, cursorPosition, selection
- **Message**: id, roomId, senderId, senderName, senderColor, content, type (text/code/system), codeLanguage, reactions[], timestamp
- **ExecutionResult**: id, roomId, code, language, output, error, executionTime, memoryUsage, timeComplexity, spaceComplexity, suggestions[], timestamp
- **AIInteraction**: id, roomId, requestType, selectedCode, response, timestamp

**Data Persistence:**
- Temporary rooms: In-memory storage with WebSocket state synchronization
- Permanent rooms: PostgreSQL persistence via Drizzle ORM
- Session data: In-memory with optional session store (connect-pg-simple)

**Storage Implementation:**
The `server/storage.ts` module provides an abstraction layer (`IStorage` interface) for both in-memory and database-backed storage, allowing seamless switching between temporary and permanent room modes.

### Authentication & Authorization

**Participant Management:**
- Username-based identification (no traditional authentication required for MVP)
- First participant becomes host with elevated permissions
- Host capabilities: lock/unlock room, manage participant edit permissions, mute participants, end room
- Permission system: canEdit flag controls write access to code editor

**Security Considerations:**
- Room codes act as access tokens (6-character alphanumeric)
- Session-based participant tracking
- Sandboxed code execution to prevent malicious code
- Input validation via Zod schemas
- CORS configuration for API protection

### External Dependencies

**AI Services:**
- OpenAI API for AI assistant features (code explanation, bug fixing, refactoring, complexity analysis)
- Configured via `OPENAI_API_KEY` environment variable
- Model: GPT-5 (as specified in code comments)
- Fallback: AI features disabled if API key not provided

**Database:**
- Neon serverless PostgreSQL for persistent storage
- Configured via `DATABASE_URL` environment variable
- Connection pooling via @neondatabase/serverless
- Migrations managed through Drizzle Kit

**Third-Party Libraries:**
- Monaco Editor: Core code editing functionality
- WebRTC: Browser-native peer-to-peer audio (no external service required)
- Radix UI: Accessible component primitives
- Tailwind CSS: Utility-first styling

**Build & Development:**
- Vite: Frontend build tool with HMR
- esbuild: Backend bundling for production
- TypeScript: Type checking across full stack
- PostCSS with Autoprefixer: CSS processing

**Deployment Considerations:**
- Replit-specific plugins for development (@replit/vite-plugin-runtime-error-modal, @replit/vite-plugin-cartographer)
- Environment variables: DATABASE_URL, OPENAI_API_KEY, NODE_ENV
- Static file serving from dist/public
- WebSocket upgrade handling on same HTTP server