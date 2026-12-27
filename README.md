# Discord Clone

A full-stack Discord-inspired web application built with **React + Vite** on the frontend and **FastAPI + SQLAlchemy + Alembic + PostgreSQL** on the backend.

It combines a responsive Discord-style workspace (landing page, server navigation, channels, DMs, group DMs, friends interface, Nitro showcase, and authentication screens) with a PostgreSQL-backed REST API supporting servers, channels, messages, JWT/Argon2 authentication, guest accounts, guest-to-permanent account claiming, and server-side AI chat routing.

> **Repository Status Note:** Architecture and workflow diagrams below reflect commit `c86261b` (source of truth). Unfinished or unwired connections are shown with dashed arrows. No `LICENSE` file is currently included in this repository.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Technology Stack](#technology-stack)
- [Feature Status](#feature-status)
- [Architecture & Workflows](#architecture--workflows)
  - [1. Overall System Architecture](#1-overall-system-architecture)
  - [2. Frontend Architecture](#2-frontend-architecture)
  - [3. Backend Architecture](#3-backend-architecture)
  - [4. Database ER Diagram](#4-database-er-diagram)
  - [5. Authentication Workflow Overview](#5-authentication-workflow-overview)
  - [6. Signup and Login Workflow](#6-signup-and-login-workflow)
  - [7. Guest Login and Account Claiming Workflow](#7-guest-login-and-account-claiming-workflow)
  - [8. Messaging Workflow](#8-messaging-workflow)
  - [9. Server and Channel Creation Workflow](#9-server-and-channel-creation-workflow)
- [Project Structure](#project-structure)
- [Installation Guide](#installation-guide)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [Usage Guide](#usage-guide)
- [API Documentation](#api-documentation)
- [Database Documentation](#database-documentation)
- [Authentication Documentation](#authentication-documentation)
- [Verification & Build Commands](#verification--build-commands)
- [Troubleshooting](#troubleshooting)
- [Future Improvements](#future-improvements)
- [Contributing](#contributing)
- [License](#license)

---

## Project Overview

### Purpose

This project recreates core Discord user journeys and interface patterns as a learning and portfolio full-stack application, moving incrementally from local React state toward a persistent PostgreSQL-backed API with secure authentication.

### Key Highlights

- Full-screen landing page, login, registration, recovery, and email verification views with client-side routing.
- Unified local development launcher (`./start_dev.sh`) that manages ports automatically, verifies backend identity via `/health`, checks PostgreSQL connectivity, and wires the Vite `/api` proxy without killing unrelated processes.
- PostgreSQL persistence via SQLAlchemy 2.0 ORM and Alembic schema migrations.
- Authentication API featuring Argon2 password hashing (`pwdlib` + `argon2-cffi`), JWT access tokens (`PyJWT`), guest account creation, and atomic guest-to-permanent account claiming.
- Server-side Hugging Face Inference Router integration (`/ai/chat`) so AI tokens never ship to the browser.
- Optional Supabase Storage integration for uploading custom server icons.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, modular CSS, Axios, `@supabase/supabase-js` |
| **Backend** | Python, FastAPI, Uvicorn, Pydantic v2, `python-dotenv` |
| **Database & ORM** | PostgreSQL, SQLAlchemy 2.0, `psycopg2-binary`, Alembic |
| **Authentication** | PyJWT (JWT bearer tokens), `pwdlib` + `argon2-cffi` (Argon2 hashing), `email-validator` |
| **External Services** | Hugging Face Inference Router (AI chat), Supabase Storage (server icons) |
| **API Docs** | FastAPI Swagger UI (`/docs`), ReDoc (`/redoc`), OpenAPI (`/openapi.json`) |

---

## Feature Status

This section reflects the **actual state of the repository** — distinguishing working functionality from partial implementations and unbuilt stubs.

### Completed

- **Landing Page & Navigation**: Landing page UI (`/`) with media assets and client-side routing helper (`frontend/src/utils/router.js`).
- **Authentication Backend API**: `POST /auth/signup`, `POST /auth/login`, `POST /auth/guest`, and `POST /auth/claim` with email normalization, age validation (13+), uniqueness checks, Argon2 hashing, and JWT issuance.
- **User Profile Schema & Model Fields**: Database columns on `users` for `display_name`, `date_of_birth`, `is_guest`, `is_verified`, `created_at`, `banner`, `bio`, `pronouns`, `accent_color`, `theme_primary_color`, and `theme_secondary_color`.
- **Alembic Migrations**: Alembic environment configured (`backend/alembic/env.py`) with two migration revisions (`986f73685f5f` and `6a6786bfd196`).
- **Servers & Categories/Channels API**: `POST /servers/` and `GET /servers/` backed by PostgreSQL (`servers`, `server_categories`, `server_channels`, `server_members`).
- **Server Navigation & Creation UI**: Switching between servers, home/DMs, and creating servers via the modal connected to `POST /servers/` (with optional Supabase server icon upload).
- **Server Channel Messaging API & UI**: `POST /messages/` and `GET /messages/{channel_id}` persisted in PostgreSQL and wired to `ServerChannel.jsx`.
- **Server-Side AI Proxy**: `GET /ai/status` and `POST /ai/chat` calling the Hugging Face Inference Router with token redaction in error handling.
- **AI Messaging in DMs & Group DMs UI**: `UsersDm.jsx` and `GroupDm.jsx` send chat prompts through `POST /ai/chat`.
- **Nitro Showcase UI**: Nitro page (`Nitro.jsx`, `NitroButtons.jsx`, `NitroVideo.jsx`) with `.webm`/`.mov` video fallback support.
- **Health & Identity Endpoints**: `GET /` and `GET /health` with `X-Service: discord-clone-backend` header and live database connectivity check.
- **Unified Dev Launcher**: `./start_dev.sh` and `scripts/dev.py` supporting automatic fallback ports, `--check`, `--backend-only`, `--frontend-only`, and clean shutdown.

### Partially Implemented

- **Authentication & Guest Frontend UI**: Screens for `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `GuestModal`, `GuestBanner`, and `ClaimAccountModal` exist, and guest preview state is stored in `sessionStorage` (`discord_clone_guest_preview`). However, these forms are **not yet wired to the backend `/auth/*` APIs**. The QR login block on the login screen is marked `NON-FUNCTIONAL DEMO`.
- **Channel Creation UI**: `CreateChannel.jsx` provides the modal UI, while `backend/app/routers/channels.py` is currently an empty stub; standalone channel persistence after server creation is not yet connected.
- **Message Author Attribution**: `ServerChannel.jsx` currently sends a hardcoded `author_id: 1` when calling `POST /messages/` until frontend JWT auth session state is wired.
- **Friends, Message Requests, DMs & Group DMs Persistence**: Full interactive UI runs on React state seeded in `frontend/src/App.jsx`; corresponding backend files (`models/friend.py`, `models/group.py`, `routers/friends.py`, `routers/groups.py`, `services/group_service.py`, `services/message_service.py`) are currently empty stubs.
- **User Profile API & Editing**: `User` model fields and `UserProfileUpdate` Pydantic schema exist, and `UserProf.jsx` renders profile data from client state; `backend/app/routers/users.py` is currently an empty stub.
- **Dependency Manifest (`requirements.txt`)**: Root `requirements.txt` currently lists 16 core packages and omits `alembic`, `argon2-cffi`, `email-validator`, `pwdlib`, and `PyJWT` (all present in the local `backend/venv`). Install those explicitly until `requirements.txt` is regenerated (see [Installation Guide](#installation-guide)).
- **Backend Storage Module (`backend/app/core/storage.py`)**: Defines a Supabase client helper, but the `supabase` Python package is not listed in `requirements.txt` and `storage.py` is not imported by `app/main.py`. Server icon uploads currently run from the frontend via `@supabase/supabase-js`.

### Planned

- Connecting frontend signup, login, guest, and claim-account UI flows to `/auth/*` with JWT session management and logout.
- Securing server, channel, and message routes with Bearer JWT authentication via `backend/app/dependencies.py`.
- Real-time messaging using WebSockets (Vite `/api` proxy already enables `ws: true`, and `buildWebSocketUrl` exists in `frontend/src/api/config.js`).
- Backend APIs and PostgreSQL models for standalone channel CRUD, friends/friend requests, direct messages, group DMs, and user profile updates.
- Backend flows for password reset and email verification.
- Server members sidebar (`ServerMembers.jsx` is currently minimal).
- Quests and Shop modules (`Quests.jsx`, `Shop.jsx`, and corresponding backend model/router/schema files are empty stubs).
- Automated backend (`pytest`) and frontend test suites, plus resolving existing ESLint errors.

---

## Architecture & Workflows

All diagrams below are derived directly from the current codebase (`main` at `c86261b`). Solid arrows represent implemented runtime paths; dashed arrows represent planned, stubbed, or not-yet-wired paths.

### 1. Overall System Architecture

```mermaid
flowchart TD
    User["User Browser"]

    subgraph DevLauncher["Local Dev Orchestration (start_dev.sh + scripts/dev.py)"]
        Runtime[".dev-runtime.json (gitignored)"]
    end

    subgraph Frontend["Frontend (React 19 + Vite 8)"]
        ReactApp["Discord Clone UI (frontend/src)"]
        ViteProxy["Vite Dev Proxy (/api, strips /api, ws: true)"]
        SupaClient["Supabase JS Client (api/supabase.js)"]
    end

    subgraph Backend["Backend API (FastAPI + Uvicorn)"]
        FastAPI["FastAPI App (backend/app/main.py)"]
        ORM["SQLAlchemy 2.0 ORM"]
        Alembic["Alembic Migrations"]
        AIService["AI Service (services/ai_service.py)"]
    end

    subgraph DataAndExternal["Persistence & External Services"]
        Postgres[("PostgreSQL Database")]
        HFRouter["Hugging Face Inference Router"]
        SupaStorage[("Supabase Storage (bucket: Dc clone)")]
    end

    DevLauncher -.->|"configures ports & target"| ViteProxy
    DevLauncher -.->|"starts & probes /health"| FastAPI
    DevLauncher -.->|"writes runtime metadata"| Runtime
    Runtime -.->|"read by vite.config.js"| ViteProxy

    User -->|"HTTP / UI interactions"| ReactApp
    ReactApp -->|"Axios REST (/api/...)"| ViteProxy
    ViteProxy -->|"HTTP JSON"| FastAPI
    ReactApp -.->|"Production REST (VITE_API_BASE_URL)"| FastAPI
    ReactApp -.->|"Planned WebSocket (buildWebSocketUrl)"| FastAPI

    FastAPI -->|"queries & transactions"| ORM
    ORM -->|"psycopg2 connection pool"| Postgres
    Alembic -->|"schema migrations"| Postgres

    FastAPI -->|"POST /ai/chat"| AIService
    AIService -->|"HTTPS + Bearer HF_TOKEN"| HFRouter

    ReactApp -->|"optional icon upload"| SupaClient
    SupaClient -->|"HTTPS upload & public URL"| SupaStorage
```

### 2. Frontend Architecture

```mermaid
flowchart TD
    Entry["main.jsx"]
    App["App.jsx (routing & shared state)"]
    Router["utils/router.js (History API)"]

    subgraph PublicAndAuth["Public & Auth Views (UI only — not wired to /auth API yet)"]
        Landing["LandingPage.jsx (/)"]
        Login["LoginPage.jsx (/login)"]
        Signup["SignupPage.jsx (/register)"]
        Recovery["Forgot / Reset / Verify Pages"]
        GuestModal["GuestModal.jsx"]
        ClaimModal["ClaimAccountModal.jsx"]
        SessionStore[("sessionStorage: discord_clone_guest_preview")]
    end

    subgraph Workspace["Main Workspace (/channels/@me & /channels/:serverId/:channelId)"]
        Sidebar["Sidebar.jsx (server list & create modal)"]
        Channels["Channels.jsx (channel sidebar)"]
        CreateChannel["CreateChannel.jsx (modal UI only)"]
        Slider["Slider.jsx (DM / Friends / Nitro nav)"]
        Navbar["Navbar.jsx"]
        MainView["Main.jsx (active view switcher)"]
    end

    subgraph ContentViews["Workspace Content Components"]
        ServerChannel["ServerChannel.jsx"]
        Friends["Friends.jsx (local seed state)"]
        MsgReq["MessageRequest.jsx (local seed state)"]
        UsersDm["UsersDm.jsx (AI + local state)"]
        GroupDm["GroupDm.jsx (AI + local state)"]
        UserProf["UserProf.jsx (mock profile view)"]
        Nitro["Nitro.jsx + NitroVideo.jsx + NitroButtons.jsx"]
        ServerMembers["ServerMembers.jsx (minimal stub)"]
        EmptyStubs["Quests.jsx / Shop.jsx (empty stubs)"]
    end

    subgraph APILayer["Frontend API Layer (frontend/src/api/)"]
        AxiosCfg["axios.js + config.js"]
        ServersAPI["servers.js"]
        MessageAPI["message.js"]
        AIAPI["ai.js"]
        SupaAPI["supabase.js"]
    end

    Entry --> App
    App --> Router
    App --> Landing
    App --> Login
    App --> Signup
    App --> Recovery
    Landing --> GuestModal
    GuestModal -->|"preview session"| SessionStore
    App --> ClaimModal

    App --> Sidebar
    App --> Channels
    App --> Slider
    App --> Navbar
    App --> MainView
    Channels --> CreateChannel

    MainView --> ServerChannel
    MainView --> Friends
    MainView --> MsgReq
    MainView --> UsersDm
    MainView --> GroupDm
    MainView --> UserProf
    MainView --> Nitro
    MainView -.-> ServerMembers
    MainView -.-> EmptyStubs

    App -->|"GET /health"| AxiosCfg
    App -->|"GET /messages/:channelId"| MessageAPI
    Sidebar -->|"GET & POST /servers/"| ServersAPI
    Sidebar -->|"uploadServerIcon()"| SupaAPI
    ServerChannel -->|"POST /messages/ (author_id: 1)"| MessageAPI
    UsersDm -->|"POST /ai/chat"| AIAPI
    GroupDm -->|"POST /ai/chat"| AIAPI

    ServersAPI --> AxiosCfg
    MessageAPI --> AxiosCfg
    AIAPI --> AxiosCfg

    Login -.->|"planned: POST /auth/login"| AxiosCfg
    Signup -.->|"planned: POST /auth/signup"| AxiosCfg
    GuestModal -.->|"planned: POST /auth/guest"| AxiosCfg
    ClaimModal -.->|"planned: POST /auth/claim"| AxiosCfg
```

### 3. Backend Architecture

```mermaid
flowchart TD
    AppEntry["app/main.py (FastAPI, CORS, X-Service middleware)"]
    Health["GET / and GET /health"]

    subgraph ActiveRouters["Implemented Routers"]
        AuthRouter["routers/auth.py (/auth/*)"]
        ServersRouter["routers/servers.py (/servers/*)"]
        MessagesRouter["routers/messages.py (/messages/*)"]
        AIRouter["routers/ai.py (/ai/*)"]
    end

    subgraph StubRouters["Empty Stub Routers (Planned)"]
        Stubs["channels.py, friends.py, groups.py, users.py, quests.py, shop.py"]
        Deps["dependencies.py (empty stub)"]
    end

    subgraph Schemas["Pydantic Schemas (app/schemas/)"]
        AuthSchemas["auth.py & user.py"]
        ServerSchemas["server.py"]
        MsgSchemas["message.py"]
    end

    subgraph CoreAndServices["Core & Services"]
        Config["core/config.py (.env loader)"]
        Security["core/security.py (Argon2 + PyJWT)"]
        DB["core/database.py (engine, Base, get_db)"]
        AISvc["services/ai_service.py (urllib client)"]
        StorageStub["core/storage.py (unused Supabase helper)"]
    end

    subgraph Models["SQLAlchemy Models (app/models/)"]
        UserModel["user.py (users)"]
        ServerModel["server.py (servers, categories, channels, members)"]
        MsgModel["message.py (messages)"]
    end

    Postgres[("PostgreSQL")]
    HFRouter["Hugging Face Router"]

    AppEntry --> Health
    AppEntry --> AuthRouter
    AppEntry --> ServersRouter
    AppEntry --> MessagesRouter
    AppEntry --> AIRouter
    AppEntry -.-> Stubs
    AppEntry -.-> Deps
    AppEntry -->|"create_all() on startup"| DB

    AuthRouter --> AuthSchemas
    AuthRouter --> Security
    AuthRouter --> UserModel
    AuthRouter --> DB

    ServersRouter --> ServerSchemas
    ServersRouter --> ServerModel
    ServersRouter --> UserModel
    ServersRouter --> DB

    MessagesRouter --> MsgSchemas
    MessagesRouter --> MsgModel
    MessagesRouter --> ServerModel
    MessagesRouter --> UserModel
    MessagesRouter --> DB

    AIRouter --> AISvc
    AISvc --> Config
    AISvc --> HFRouter

    Security --> Config
    DB --> Config
    Health -->|"SELECT 1"| DB
    DB --> Postgres
    StorageStub -.-> Config
```

### 4. Database ER Diagram

```mermaid
erDiagram
    users {
        int user_id PK
        string username "NOT NULL, UNIQUE (uq_users_username)"
        string tag "NOT NULL, default user"
        string image "NULL"
        string status "NOT NULL, default offline"
        string email "NULL, UNIQUE (uq_users_email)"
        string password_hash "NULL"
        string display_name "NULL"
        date date_of_birth "NULL"
        boolean is_guest "NOT NULL, default false"
        boolean is_verified "NOT NULL, default false"
        datetime created_at "NOT NULL, tz-aware"
        string banner "NULL"
        string bio "NULL, max 190"
        string pronouns "NULL, max 40"
        string accent_color "NULL, max 7"
        string theme_primary_color "NULL, max 7"
        string theme_secondary_color "NULL, max 7"
    }

    servers {
        int server_id PK
        string server_name "NOT NULL"
        string server_icon "NULL"
        int owner_id FK "-> users.user_id"
        string description "NULL"
        datetime created_at
    }

    server_categories {
        int category_id PK
        int server_id FK "-> servers.server_id"
        string category_name "NOT NULL"
    }

    server_channels {
        int channel_id PK
        int category_id FK "-> server_categories.category_id"
        string channel_name "NOT NULL"
        string channel_type "NOT NULL"
        boolean is_private "NOT NULL, default false"
    }

    server_members {
        int id PK
        int server_id FK "-> servers.server_id"
        int member_id FK "-> users.user_id"
        string member_role "default member"
        datetime joined_at
    }

    messages {
        int message_id PK "indexed"
        int channel_id FK "-> server_channels.channel_id"
        int author_id FK "-> users.user_id"
        text content "NOT NULL"
        datetime created_at "NOT NULL, UTC"
    }

    users ||--o{ servers : "owns (owner_id)"
    users ||--o{ server_members : "joins (member_id)"
    servers ||--o{ server_members : "has members (server_id)"
    servers ||--o{ server_categories : "contains (server_id)"
    server_categories ||--o{ server_channels : "contains (category_id)"
    server_channels ||--o{ messages : "stores (channel_id)"
    users ||--o{ messages : "authors (author_id)"
```

> **Note:** No foreign-key tables currently exist in PostgreSQL for friends, direct messages, group DMs, quests, or shop items; those backend model files are currently empty stubs.

### 5. Authentication Workflow Overview

```mermaid
flowchart TD
    Start["Client Request to /auth/* (API implemented; frontend UI wiring planned)"]
    Start --> Choice{"Select Auth Flow"}

    Choice -->|"POST /auth/signup"| Signup["Validate username, email, DOB (>= 13) & uniqueness"]
    Signup --> HashS["Hash password (Argon2 via pwdlib)"]
    HashS --> SaveS["Insert permanent user (is_guest = false)"]
    SaveS --> TokenS["Sign JWT (sub = user_id, iat, exp)"]

    Choice -->|"POST /auth/login"| Login["Lookup user by normalized email"]
    Login --> VerifyL["Verify password (Argon2)"]
    VerifyL --> OnlineL["Set status = online"]
    OnlineL --> TokenL["Sign JWT (sub = user_id, iat, exp)"]

    Choice -->|"POST /auth/guest"| Guest["Generate guest_<16 hex> username"]
    Guest --> SaveG["Insert guest user (is_guest = true, no email/password)"]
    SaveG --> TokenG["Sign JWT (sub = user_id, is_guest = true, iat, exp)"]

    Choice -->|"POST /auth/claim + Bearer JWT"| DecodeC["Decode JWT & enforce exp, sub"]
    DecodeC --> CheckG{"is_guest == true in JWT and DB?"}
    CheckG -->|"No"| Deny["HTTP 403 Forbidden"]
    CheckG -->|"Yes"| ValidateC["Validate email uniqueness & DOB (>= 13)"]
    ValidateC --> UpgradeC["Hash password (Argon2) & update row in place (is_guest = false)"]
    UpgradeC --> TokenC["Sign permanent JWT (no is_guest claim)"]

    TokenS --> Resp["Return { access_token, token_type: bearer, user }"]
    TokenL --> Resp
    TokenG --> Resp
    TokenC --> Resp
```

### 6. Signup and Login Workflow

```mermaid
sequenceDiagram
    actor Client as Client (Swagger / curl, UI planned)
    participant Auth as auth.py (/auth)
    participant Sec as core/security.py
    participant DB as PostgreSQL (users)

    Note over Client,DB: Signup Flow (POST /auth/signup)
    Client->>Auth: email, username, display_name, password, date_of_birth
    Auth->>Auth: Normalize email/username & check age >= 13 (400 on failure)
    Auth->>DB: SELECT user by email and username
    DB-->>Auth: Existing record or none
    alt Email or username already exists
        Auth-->>Client: 409 Conflict
    else Available
        Auth->>Sec: hash_password(password) [Argon2]
        Sec-->>Auth: password_hash
        Auth->>DB: INSERT User (is_guest=false, status=online)
        DB-->>Auth: Saved User (user_id)
        Auth->>Sec: create_access_token(sub=user_id) [PyJWT]
        Sec-->>Auth: access_token
        Auth-->>Client: 201 Created { access_token, token_type, user }
    end

    Note over Client,DB: Login Flow (POST /auth/login)
    Client->>Auth: email, password
    Auth->>Auth: Normalize email
    Auth->>DB: SELECT user by email
    DB-->>Auth: User record or none
    Auth->>Sec: verify_password(password, user.password_hash) [Argon2]
    alt Missing user or invalid password
        Auth-->>Client: 401 Unauthorized
    else Valid credentials
        Auth->>DB: UPDATE status = online
        Auth->>Sec: create_access_token(sub=user_id) [PyJWT]
        Sec-->>Auth: access_token
        Auth-->>Client: 200 OK { access_token, token_type, user }
    end
```

### 7. Guest Login and Account Claiming Workflow

```mermaid
sequenceDiagram
    actor Client as Client (Swagger / curl, UI uses sessionStorage preview)
    participant Auth as auth.py (/auth)
    participant Sec as core/security.py
    participant DB as PostgreSQL (users)

    Note over Client,DB: Guest Login (POST /auth/guest)
    Client->>Auth: { display_name }
    Auth->>Auth: Validate non-empty display_name & generate guest_<16 hex>
    Auth->>DB: INSERT User (is_guest=true, email=null, password_hash=null)
    DB-->>Auth: Guest User (user_id)
    Auth->>Sec: create_access_token(sub=user_id, extra_claims={ is_guest: true })
    Sec-->>Auth: guest_access_token
    Auth-->>Client: 201 Created { access_token, token_type, user }

    Note over Client,DB: Claim Guest Account (POST /auth/claim)
    Client->>Auth: Authorization: Bearer guest_access_token + email, password, date_of_birth
    Auth->>Sec: decode_access_token(token)
    alt Token invalid or expired
        Auth-->>Client: 401 Unauthorized
    else Valid token
        Auth->>Auth: Verify claim is_guest == true
        Auth->>DB: SELECT User by user_id (sub)
        alt Missing user or is_guest == false
            Auth-->>Client: 403 Forbidden
        else Eligible guest user
            Auth->>DB: Check email uniqueness (409 if taken)
            Auth->>Auth: Validate DOB not future & age >= 13 (400 if invalid)
            Auth->>Sec: hash_password(password) [Argon2]
            Auth->>DB: UPDATE User in place (email, password_hash, dob, is_guest=false)
            DB-->>Auth: Upgraded User (same user_id)
            Auth->>Sec: create_access_token(sub=user_id) [permanent JWT]
            Sec-->>Auth: permanent_access_token
            Auth-->>Client: 200 OK { access_token, token_type, user }
        end
    end
```

### 8. Messaging Workflow

```mermaid
sequenceDiagram
    actor User
    participant App as App.jsx / ServerChannel.jsx
    participant DM as UsersDm.jsx / GroupDm.jsx
    participant Proxy as Vite Proxy (/api)
    participant MsgAPI as routers/messages.py
    participant AIAPI as routers/ai.py + ai_service.py
    participant DB as PostgreSQL (messages)
    participant HF as Hugging Face Router

    Note over User,DB: Path A — Server Channel Messaging (REST persisted, JWT & WebSockets planned)
    App->>Proxy: GET /api/messages/{channel_id}
    Proxy->>MsgAPI: GET /messages/{channel_id}
    MsgAPI->>DB: SELECT messages ordered by created_at ASC
    DB-->>MsgAPI: Message list + author relation
    MsgAPI-->>App: 200 OK MessageResponse[]

    User->>App: Submit message in channel
    App->>Proxy: POST /api/messages/ { channel_id, author_id: 1, content }
    Proxy->>MsgAPI: POST /messages/
    MsgAPI->>DB: Validate channel & author exist, INSERT message
    DB-->>MsgAPI: Saved Message
    MsgAPI-->>App: 200 OK MessageResponse

    Note over User,HF: Path B — AI DM / Group DM Messaging (non-AI DMs stay in React state)
    User->>DM: Send chat prompt
    DM->>Proxy: POST /api/ai/chat { messages, model? }
    Proxy->>AIAPI: POST /ai/chat
    AIAPI->>HF: HTTPS POST chat/completions (Bearer HF_TOKEN)
    alt Provider error or missing/expired token
        HF-->>AIAPI: HTTP error / timeout
        AIAPI-->>DM: 502 / 503 / 504 / 429 (token redacted)
    else Success
        HF-->>AIAPI: Completion JSON
        AIAPI-->>DM: 200 OK { reply, model }
    end
```

### 9. Server and Channel Creation Workflow

```mermaid
flowchart TD
    User["User clicks Create Server"] --> Sidebar["Sidebar.jsx Modal"]
    Sidebar --> HasIcon{"Custom server icon selected?"}

    HasIcon -->|"Yes"| Upload["uploadServerIcon() in api/supabase.js (<= 5MB image)"]
    Upload --> Supa[("Supabase Storage: Dc clone/server-icons/")]
    Supa --> PublicURL["Receive public icon URL"]
    PublicURL --> PostServer

    HasIcon -->|"No"| PostServer["POST /api/servers/ via Vite proxy"]
    PostServer --> Router["routers/servers.py: create_server()"]
    Router --> CheckOwner{"Owner user exists in users?"}
    CheckOwner -->|"No"| Err404["Rollback & return 404"]
    CheckOwner -->|"Yes"| Tx["Single DB Transaction"]

    Tx --> InsServer["1. INSERT servers"]
    InsServer --> InsMember["2. INSERT server_members (role: owner)"]
    InsMember --> InsCats["3. INSERT server_categories"]
    InsCats --> InsChans["4. INSERT server_channels (is_private: false)"]
    InsChans --> Commit["COMMIT & return ServerResponse (nested categories & channels)"]
    Commit --> RefreshUI["Sidebar updates server list"]

    UserChan["User opens CreateChannel.jsx modal"] -.-> LocalChan["Updates local React UI state only"]
    LocalChan -.-> StubChan["Planned: POST /channels via empty backend/app/routers/channels.py"]
```

---

## Project Structure

```text
Discord_Clone/
├── README.md
├── requirements.txt                  # Root Python dependencies (see note in Installation Guide)
├── start_dev.sh                      # Shell entry point for the unified dev launcher
├── scripts/
│   └── dev.py                        # Port management, health probe, and process orchestration
├── backend/
│   ├── .env.example                  # Safe template for backend environment variables
│   ├── alembic.ini                   # Alembic configuration (script_location = alembic)
│   ├── alembic/
│   │   ├── env.py                    # Imports app Base metadata & database engine
│   │   ├── script.py.mako
│   │   └── versions/
│   │       ├── 986f73685f5f_add_authentication_and_profile_fields.py
│   │       └── 6a6786bfd196_add_unique_username_constraint.py
│   └── app/
│       ├── main.py                   # FastAPI app, CORS, identity middleware, routers, / & /health
│       ├── dependencies.py           # Empty stub (planned shared dependencies)
│       ├── core/
│       │   ├── config.py             # Loads backend/.env and exports settings
│       │   ├── database.py           # SQLAlchemy engine, DB auto-create, Base, get_db, health check
│       │   ├── security.py           # Argon2 hashing (pwdlib) & JWT helpers (PyJWT)
│       │   └── storage.py            # Unused Supabase Python helper
│       ├── models/
│       │   ├── user.py               # User SQLAlchemy model (users)
│       │   ├── server.py             # Server, Category, Channel, ServerMember models
│       │   ├── message.py            # Message SQLAlchemy model (messages)
│       │   └── channel.py, friend.py, group.py, quest.py, shop.py  # Empty stubs
│       ├── routers/
│       │   ├── auth.py               # /auth/signup, /login, /guest, /claim
│       │   ├── servers.py            # /servers/ create & list
│       │   ├── messages.py           # /messages/ create & list by channel_id
│       │   ├── ai.py                 # /ai/status & /ai/chat
│       │   └── channels.py, friends.py, groups.py, quests.py, shop.py, users.py  # Empty stubs
│       ├── schemas/
│       │   ├── auth.py               # Signup, Login, Guest, Claim, Token schemas
│       │   ├── user.py               # UserResponse, UserProfileUpdate schemas
│       │   ├── server.py             # Server, Category, Channel request/response schemas
│       │   ├── message.py            # MessageCreate, MessageResponse schemas
│       │   └── group.py, quest.py, shop.py  # Empty stubs
│       └── services/
│           ├── ai_service.py         # Hugging Face Router HTTP client
│           └── auth_service.py, group_service.py, message_service.py  # Empty stubs
└── frontend/
    ├── .env.example                  # Safe template for frontend environment variables
    ├── index.html
    ├── package.json                  # Scripts: dev, build, lint, preview
    ├── vite.config.js                # Vite config with /api proxy & ws: true
    └── src/
        ├── main.jsx
        ├── App.jsx                   # Client-side routing & main workspace state
        ├── App.css
        ├── api/
        │   ├── config.js             # API_BASE_URL, extractErrorMessage, buildWebSocketUrl
        │   ├── axios.js              # Axios instance & verifyBackendIdentity()
        │   ├── servers.js            # createServer, getServers
        │   ├── message.js            # getMessages, createMessage
        │   ├── ai.js                 # sendAIChat, getAIStatus
        │   └── supabase.js           # uploadServerIcon (optional Supabase Storage)
        ├── assets/                   # Icons, Dashboard_assets, Nitro_assets (.webm/.mov), Users_Icon
        ├── components/
        │   ├── landing_page/         # LandingPage.jsx & CSS
        │   ├── login_page/           # LoginPage.jsx & CSS
        │   ├── signup_page/          # SignupPage.jsx & CSS
        │   ├── auth/                 # Guest, claim, recovery, verification & shared auth UI
        │   ├── creating_channels/    # CreateChannel modal UI
        │   ├── dm_users/             # UsersDm, GroupDm, CreateGroup, ActiveGroupUsers, UserProf
        │   ├── Server_Components/    # ServerChannel, ServerMembers
        │   ├── Slider_Components/    # Friends, ActiveUsers, MessageRequest, Nitro, NitroVideo, Quests/Shop stubs
        │   ├── Sidebar.jsx, Channels.jsx, Slider.jsx, Main.jsx, Navbar.jsx, Player.jsx
        ├── styles/                   # Modular CSS files
        └── utils/
            └── router.js             # Lightweight History API router
```

---

## Installation Guide

### 1. Prerequisites

- **Git**
- **Node.js & npm** (used with Vite 8 and React 19)
- **Python 3.10+** (backend code uses `X | None` union type syntax)
- **PostgreSQL** (running locally or accessible over the network)

### 2. Clone the Repository

```bash
git clone https://github.com/AmanRajSharma001/Discord_Clone.git
cd Discord_Clone
```

### 3. Frontend Installation

```bash
cd frontend
npm install
cd ..
```

### 4. Backend Virtual Environment & Python Dependencies

The launcher `./start_dev.sh` checks `backend/venv/bin/python` first, then `venv/bin/python`, then `python3`. Creating the virtual environment at `backend/venv` matches that priority.

```bash
cd backend
python3 -m venv venv
source venv/bin/activate   # Windows (PowerShell): venv\Scripts\Activate.ps1

pip install --upgrade pip
pip install -r ../requirements.txt
# Additional packages required by auth and Alembic (missing from root requirements.txt):
pip install alembic argon2-cffi email-validator pwdlib PyJWT
cd ..
```

### 5. PostgreSQL Installation & Configuration

Ensure PostgreSQL is installed and running.

- **macOS (Homebrew):**
  ```bash
  brew install postgresql
  brew services start postgresql
  ```
- **Ubuntu/Debian:**
  ```bash
  sudo apt update && sudo apt install postgresql postgresql-contrib
  sudo systemctl start postgresql
  ```

Create the database manually (optional — `backend/app/core/database.py` also attempts to create `DB_NAME` automatically when the backend starts if the configured PostgreSQL role has permission to connect to the `postgres` database and create databases):

```bash
createdb discord_clone
```

Or via `psql`:

```sql
CREATE DATABASE discord_clone;
```

### 6. Environment Variable Setup

Copy the safe example templates and fill in your own local values:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Generate a strong JWT `SECRET_KEY` locally:

```bash
python3 -c "import secrets; print(secrets.token_hex(32))"
```

See [Environment Configuration](#environment-configuration) for every variable read by the codebase.

### 7. Apply Alembic Migrations

Run migrations from inside `backend/` using the backend virtual environment:

```bash
cd backend
./venv/bin/python -m alembic upgrade head
cd ..
```

> **Note:** On a brand-new empty database, `backend/app/main.py` calls `Base.metadata.create_all(bind=engine)` on startup. The existing Alembic revisions (`986f73685f5f` and `6a6786bfd196`) were generated as incremental `add_column` / `create_unique_constraint` migrations on top of an already-existing `users` table. If you initialize a completely fresh database via `create_all`, those columns and constraints are already created by SQLAlchemy; stamp the database at head (`./venv/bin/python -m alembic stamp head`) instead of re-running `upgrade head` on columns that already exist. If you are upgrading an older database that predates auth/profile fields, run `./venv/bin/python -m alembic upgrade head`.

---

## Environment Configuration

All values below are exact variable names read in `backend/app/core/config.py`, `frontend/src/api/config.js`, `frontend/src/api/supabase.js`, and `scripts/dev.py`.

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `POSTGRES_USERNAME` | Yes | `None` | PostgreSQL username |
| `PASSWORD` | Yes | `None` | PostgreSQL password |
| `HOST` | No | `localhost` | PostgreSQL host |
| `PORT` | No | `5432` | PostgreSQL port |
| `DB_NAME` | No | `discord_clone` | PostgreSQL database name |
| `SECRET_KEY` | Yes (for auth) | `None` | Secret key used to sign and verify JWT tokens |
| `ALGORITHM` | No | `HS256` | JWT signing algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | No | `30` | JWT expiration duration in minutes |
| `ENVIRONMENT` | No | `development` | Enables relaxed localhost/127.0.0.1 CORS regex when `development` |
| `BACKEND_HOST` | No | `127.0.0.1` | Host read by backend config |
| `BACKEND_PORT` | No | `8000` | Port read by backend config (launcher sets this dynamically) |
| `CORS_ORIGINS` | No | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated allowed CORS origins |
| `HF_TOKEN` | Optional | `None` | Hugging Face Inference Router token (required for `/ai/chat`) |
| `AI_PROVIDER_URL` | No | `https://router.huggingface.co/v1/chat/completions` | Chat completions endpoint override |
| `AI_MODEL` | No | `Qwen/Qwen2.5-3B-Instruct:featherless-ai` | Default model sent to the AI provider |
| `SUPABASE_URL` | Optional | `None` | Read by `backend/app/core/config.py` / unused `storage.py` |
| `SUPABASE_KEY` | Optional | `None` | Read by `backend/app/core/config.py` / unused `storage.py` |
| `SUPABASE_BUCKET` | Optional | `None` | Read by `backend/app/core/config.py` / unused `storage.py` |

### Frontend (`frontend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_SUPABASE_URL` | Optional | — | Supabase project URL for server icon uploads |
| `VITE_SUPABASE_KEY` | Optional | — | Supabase anon/public key for server icon uploads |
| `VITE_API_BASE_URL` | Production only | — | Backend API origin used outside dev mode (dev mode always uses `/api` via Vite proxy) |

> **Security Note:** Never commit `.env` files, database passwords, `SECRET_KEY`, `HF_TOKEN`, or `SUPABASE_KEY`. Do not put `VITE_HF_TOKEN` in `frontend/.env` — AI requests are proxied through the backend using `HF_TOKEN`.

### Launcher Overrides (Shell Environment)

`scripts/dev.py` also reads these optional shell variables:

- `DISCORD_BACKEND_PORT` — explicit backend port override
- `DISCORD_FRONTEND_PORT` — explicit frontend port override
- `DISCORD_BACKEND_PREFERRED_PORT` (default: `8000`) / `DISCORD_BACKEND_RANGE_END` (default: `8050`)
- `DISCORD_FRONTEND_PREFERRED_PORT` (default: `5173`) / `DISCORD_FRONTEND_RANGE_END` (default: `5200`)

---

## Running the Application

### Option 1: Unified Dev Launcher (Recommended)

From the repository root:

```bash
./start_dev.sh
```

What `./start_dev.sh` does:
1. Prefers backend port `8000` (falls back across `8000–8050` if occupied).
2. Prefers frontend port `5173` (falls back across `5173–5200` if occupied).
3. Starts FastAPI with `--reload`, probes `GET /health`, and verifies `service == "discord-clone-backend"`.
4. Writes `.dev-runtime.json` (gitignored) and sets `VITE_BACKEND_URL` so the Vite `/api` proxy targets the selected backend port.
5. Prints selected URLs, backend readiness, and PostgreSQL status.
6. Stops **only** the child process groups it launched on `Ctrl+C` and removes `.dev-runtime.json`.

Useful flags:

| Command | Description |
| --- | --- |
| `./start_dev.sh --check` | Check port availability and running backend without starting services |
| `./start_dev.sh --backend-only` | Start only FastAPI |
| `./start_dev.sh --frontend-only` | Start only Vite (auto-detects running Discord Clone backend) |
| `./start_dev.sh --backend-port 8010` | Force a specific backend port (fails cleanly if occupied) |
| `./start_dev.sh --frontend-port 5175` | Force a specific frontend port (fails cleanly if occupied) |

### Option 2: Run Backend and Frontend Separately

**Terminal 1 — Backend:**

```bash
cd backend
./venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

**Terminal 2 — Frontend:**

```bash
cd frontend
VITE_BACKEND_URL=http://127.0.0.1:8000 npm run dev
```

*(In development, frontend Axios requests go to relative `/api/...`, which Vite proxies to `VITE_BACKEND_URL` and strips the `/api` prefix. If you pick a different backend port, update `VITE_BACKEND_URL` to match.)*

---

## Usage Guide

### Accessing the Application

After starting the app (check the ports printed by `./start_dev.sh`):

- **Landing page:** `http://localhost:5173/`
- **Main workspace:** `http://localhost:5173/channels/@me`
- **Server channel route:** `http://localhost:5173/channels/<serverId>/<channelId>`
- **Login page:** `http://localhost:5173/login`
- **Signup page:** `http://localhost:5173/register`
- **Recovery / verification UI routes:** `/forgot-password`, `/reset-password`, `/verify-email`
- **Backend root:** `http://127.0.0.1:8000/`
- **Backend health & DB status:** `http://127.0.0.1:8000/health`
- **Swagger UI:** `http://127.0.0.1:8000/docs`

### Creating an Account, Logging In, Guest Login & Claiming

Because the frontend auth forms are not yet connected to the backend `/auth/*` routes, use **Swagger UI** (`http://127.0.0.1:8000/docs`) or `curl` to exercise the real authentication endpoints:

1. **Create a permanent account (`POST /auth/signup`):**
   ```bash
   curl -X POST http://127.0.0.1:8000/auth/signup \
     -H "Content-Type: application/json" \
     -d '{
       "email": "alex@example.com",
       "username": "alexdev",
       "display_name": "Alex",
       "password": "StrongPassword123",
       "date_of_birth": "2000-05-15"
     }'
   ```
2. **Log in (`POST /auth/login`):**
   ```bash
   curl -X POST http://127.0.0.1:8000/auth/login \
     -H "Content-Type: application/json" \
     -d '{
       "email": "alex@example.com",
       "password": "StrongPassword123"
     }'
   ```
3. **Create a guest account (`POST /auth/guest`):**
   ```bash
   curl -X POST http://127.0.0.1:8000/auth/guest \
     -H "Content-Type: application/json" \
     -d '{"display_name": "VisitingGuest"}'
   ```
   Save the returned `access_token` (contains claim `"is_guest": true`).
4. **Claim a guest account (`POST /auth/claim`):**
   ```bash
   curl -X POST http://127.0.0.1:8000/auth/claim \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <GUEST_ACCESS_TOKEN>" \
     -d '{
       "email": "claimed@example.com",
       "password": "NewStrongPassword123",
       "date_of_birth": "2000-05-15"
     }'
   ```

In the browser UI, you can also click through the Guest modal from the landing page to preview `/channels/@me` using `sessionStorage` (`discord_clone_guest_preview`).

---

## API Documentation

Interactive OpenAPI documentation is generated automatically by FastAPI:

- **Swagger UI:** `http://127.0.0.1:<BACKEND_PORT>/docs`
- **ReDoc:** `http://127.0.0.1:<BACKEND_PORT>/redoc`
- **OpenAPI JSON:** `http://127.0.0.1:<BACKEND_PORT>/openapi.json`

### Available Endpoints

| Method | Path | Tag | Auth Required | Description |
| --- | --- | --- | --- | --- |
| `GET` | `/` | — | No | Basic backend status, service name, and version |
| `GET` | `/health` | — | No | Service identity and PostgreSQL connectivity check (`200` connected, `503` disconnected) |
| `POST` | `/auth/signup` | Authentication | No | Register a permanent user account, returns JWT + safe user profile (`201`) |
| `POST` | `/auth/login` | Authentication | No | Authenticate with email/password, sets status `online`, returns JWT + user profile |
| `POST` | `/auth/guest` | Authentication | No | Create a temporary guest user (`guest_<hex>`), returns guest JWT (`is_guest: true`) + user (`201`) |
| `POST` | `/auth/claim` | Authentication | **Yes (Guest Bearer JWT)** | Upgrade the authenticated guest user to a permanent account and issue a new non-guest JWT |
| `POST` | `/servers/` | Servers | No *(planned)* | Create a server, owner `server_members` entry, categories, and channels in one transaction |
| `GET` | `/servers/` | Servers | No *(planned)* | List all servers with nested categories and channels |
| `POST` | `/messages/` | Messages | No *(planned)* | Create a message in a channel (validates channel and author exist) |
| `GET` | `/messages/{channel_id}` | Messages | No *(planned)* | Fetch messages for a channel ordered by `created_at` ascending |
| `GET` | `/ai/status` | AI | No | Check whether `HF_TOKEN` is configured, active model, and provider (never leaks secrets) |
| `POST` | `/ai/chat` | AI | No | Send `{ "messages": [{ "role", "content" }], "model"?: string }` to Hugging Face Router |

---

## Database Documentation

### PostgreSQL Configuration

`backend/app/core/database.py` builds the SQLAlchemy connection URL dynamically using `urllib.parse.quote_plus`:

```text
postgresql+psycopg2://<POSTGRES_USERNAME>:<PASSWORD>@<HOST>:<PORT>/<DB_NAME>
```

Connections use `pool_pre_ping=True` and a 5-second `connect_timeout`. Note that `DATABASE_URL` is **not** read by `backend/app/core/config.py` or `database.py` — the individual `POSTGRES_USERNAME`, `PASSWORD`, `HOST`, `PORT`, and `DB_NAME` variables are used instead.

### SQLAlchemy Models

| Model | Table | Key Columns & Constraints |
| --- | --- | --- |
| `User` | `users` | `user_id` (PK), `username` (unique `uq_users_username`, not null), `tag`, `image`, `status`, `email` (unique, nullable), `password_hash` (nullable), `display_name`, `date_of_birth`, `is_guest` (default `false`), `is_verified` (default `false`), `created_at` (tz-aware), `banner`, `bio` (190), `pronouns` (40), `accent_color` (7), `theme_primary_color` (7), `theme_secondary_color` (7); relationship `messages` |
| `Server` | `servers` | `server_id` (PK), `server_name`, `server_icon`, `owner_id` (FK -> `users.user_id`), `description`, `created_at` |
| `Category` | `server_categories` | `category_id` (PK), `server_id` (FK -> `servers.server_id`), `category_name` |
| `Channel` | `server_channels` | `channel_id` (PK), `category_id` (FK -> `server_categories.category_id`), `channel_name`, `channel_type`, `is_private` (default `false`) |
| `ServerMember` | `server_members` | `id` (PK), `server_id` (FK -> `servers.server_id`), `member_id` (FK -> `users.user_id`), `member_role` (default `"member"`), `joined_at` |
| `Message` | `messages` | `message_id` (PK, indexed), `channel_id` (FK -> `server_channels.channel_id`), `author_id` (FK -> `users.user_id`), `content` (`Text`), `created_at`; relationship `author` |

### Alembic Migration Commands

Run all commands from the `backend/` directory using `./venv/bin/python -m alembic`:

| Task | Command |
| --- | --- |
| Check current DB revision | `./venv/bin/python -m alembic current` |
| Check latest migration head | `./venv/bin/python -m alembic heads` |
| View migration history | `./venv/bin/python -m alembic history` |
| Apply pending migrations | `./venv/bin/python -m alembic upgrade head` |
| Roll back one migration | `./venv/bin/python -m alembic downgrade -1` |
| Create a new migration | `./venv/bin/python -m alembic revision --autogenerate -m "describe change"` |

Existing migration chain:
1. `986f73685f5f` — add authentication and profile fields (`users` columns + `uq_users_email`)
2. `6a6786bfd196` — add unique username constraint (`uq_users_username`)

---

## Authentication Documentation

All auth logic lives in `backend/app/core/security.py` and `backend/app/routers/auth.py`.

### Signup (`POST /auth/signup`)
- Normalizes `email` (trimmed, lowercase) and `username` (trimmed).
- Validates non-empty username, non-future `date_of_birth`, and minimum age of **13 years**.
- Checks uniqueness for both `email` and `username` (returns HTTP `409` on conflict, including DB `IntegrityError` fallback).
- Hashes the password with Argon2 and creates the `users` row with `is_guest=False`, `is_verified=False`, `status="online"`.
- Issues a signed JWT with `sub` set to `str(user_id)`.

### Login (`POST /auth/login`)
- Normalizes `email` and looks up the user.
- Verifies password against stored Argon2 hash (returns HTTP `401` on missing user, null hash, or mismatch).
- Sets `user.status = "online"` and returns a signed JWT + `UserResponse` (password hash is never returned).

### Guest Login (`POST /auth/guest`)
- Validates non-empty `display_name`.
- Generates a unique username formatted as `guest_<16 hex chars>`.
- Creates a `users` row with `is_guest=True` and `email=None`, `password_hash=None`, `date_of_birth=None`.
- Issues a JWT containing the extra claim `"is_guest": true`.

### Guest Account Claiming (`POST /auth/claim`)
- Requires `Authorization: Bearer <token>` via FastAPI `HTTPBearer`.
- Decodes and verifies the JWT (`401` if invalid/expired).
- Requires `token_data.get("is_guest") is True` and confirms the DB user still has `is_guest=True` (`403` otherwise).
- Validates email uniqueness (`409`) and `date_of_birth` (not future, age >= 13).
- Updates the existing guest row in place with `email`, Argon2 `password_hash`, `date_of_birth`, and `is_guest=False` — preserving `user_id` and any related data.
- Issues a new permanent-account JWT without `is_guest: true`.

### JWT & Argon2 Implementation Details
- **Password hashing:** `pwdlib.PasswordHash.recommended()` (uses Argon2 via `argon2-cffi`).
- **JWT signing & verification:** `PyJWT` using `SECRET_KEY`, `ALGORITHM` (default `HS256`), and `ACCESS_TOKEN_EXPIRE_MINUTES` (default `30`).
- **Claims:** `sub`, `iat`, `exp` (and `is_guest: true` for guest tokens). Decoding enforces `options={"require": ["exp", "sub"]}`.

---

## Verification & Build Commands

```bash
# Check launcher port detection
./start_dev.sh --check

# Verify backend health (replace port if fallback was selected)
curl -s http://127.0.0.1:8000/health

# Verify AI configuration status (never prints token)
curl -s http://127.0.0.1:8000/ai/status

# Build frontend for production
cd frontend && npm run build

# Lint frontend (note: currently reports pre-existing ESLint errors)
cd frontend && npm run lint

# Verify Alembic state
cd backend && ./venv/bin/python -m alembic current && ./venv/bin/python -m alembic heads
```

---

## Troubleshooting

### PostgreSQL connection failed / `/health` returns `503`
- Verify PostgreSQL is running (`brew services list` or `systemctl status postgresql`).
- Confirm `POSTGRES_USERNAME`, `PASSWORD`, `HOST`, `PORT`, and `DB_NAME` in `backend/.env` match your local database.
- Note that `DATABASE_URL` is ignored by `backend/app/core/database.py`; set the individual keys above.

### Port already in use (`8000` or `5173`)
- Run `./start_dev.sh` without flags — it automatically selects the next available port in `8000–8050` (backend) and `5173–5200` (frontend).
- If you passed `--backend-port` or `--frontend-port`, pick an unoccupied port or omit the override.
- Check port status safely with `./start_dev.sh --check`.

### Missing Python modules (`alembic`, `jwt`, `pwdlib`, `argon2`, `email_validator`)
- Make sure you activated `backend/venv` (not a global Python or root `venv`).
- Install the missing packages explicitly:
  `pip install alembic argon2-cffi email-validator pwdlib PyJWT`.

### Alembic `DuplicateColumn` or `DuplicateObject` errors
- Because `app/main.py` runs `Base.metadata.create_all(bind=engine)` on startup, a fresh database already contains the columns and constraints from revisions `986f73685f5f` and `6a6786bfd196`. Check with `alembic current`; if your schema already matches the models, run `alembic stamp head`.

### `JWT SECRET_KEY is not configured.` runtime error
- Add `SECRET_KEY` to `backend/.env` and restart the backend.

### AI messages return `502` or `503`
- Check `http://127.0.0.1:<BACKEND_PORT>/ai/status`.
- Ensure `HF_TOKEN` is set in `backend/.env` and has Hugging Face Inference Providers permission (expired or revoked tokens return HTTP `502`). Restart the backend after updating `.env`.

### Server icon upload fails
- Verify `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY` are set in `frontend/.env`.
- Ensure the Supabase Storage bucket named `"Dc clone"` exists (hardcoded in `frontend/src/api/supabase.js`) with upload permissions, and that the file is an image `<= 5MB`.

---

## Future Improvements

- Wire frontend Login, Signup, Guest, and Claim Account modals/pages to `/auth/*` endpoints.
- Implement JWT-protected dependencies in `backend/app/dependencies.py` and replace hardcoded `author_id: 1` in `ServerChannel.jsx`.
- Add WebSocket support for real-time channel messages, DMs, presence, and typing indicators.
- Build backend routers, models, and services for channels, friends, message requests, DMs, group DMs, and user profile updates.
- Add backend password reset and email verification endpoints.
- Implement Quests, Shop, and Server Members views and APIs.
- Sync `requirements.txt` with `backend/venv` dependencies (or move to `backend/requirements.txt`).
- Add automated backend (`pytest`) and frontend tests, and fix existing ESLint errors (`vite.config.js` `process` global and React Hooks rules).

---

## Contributing

1. Create a new branch for your change (`git checkout -b feat/your-feature`).
2. Keep frontend and backend changes focused and avoid committing `.env` files, virtual environments, `node_modules`, cache files, or `.DS_Store`.
3. Verify your changes with `cd frontend && npm run build` and by testing affected backend endpoints in `/docs`.
4. Open a pull request describing the change and how it was tested.

---

## License

No `LICENSE` file is currently present in this repository. All rights remain reserved by the repository owner unless a license is added.
