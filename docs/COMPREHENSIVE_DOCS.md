# IEEE NCIT Student Branch Portal
## Comprehensive System Architecture & Development Documentation

This documentation serves as the master blueprint for the IEEE NCIT Student Branch portal, detailing its system design, interactive use cases, database models, execution guide, and multi-club rebranding parameters.

---

## 1. System Architecture

The portal is designed as a self-hosted, standalone Next.js monolith utilizing lightweight, performant, and dockerized services to achieve high speed and zero external SaaS dependencies for core operations.

```mermaid
graph TD
    %% Clients
    UserClients["Visitor / Member / Admin Browsers"] -- "HTTP / WebSocket (Port: 3000)" --> NextServer
    
    %% Next.js Standalone Container
    subgraph NextContainer ["Next.js Standalone Server Container"]
        NextServer["Next.js Node.js Server"]
        Middleware["Auth.js Middleware (RBAC)"]
        Drizzle["Drizzle ORM Query Builder"]
        NextServer --> Middleware
        Middleware --> Drizzle
    end

    %% Self-Hosted Docker Services
    subgraph DockerCompose ["Docker Compose Services"]
        PostgresDB[("PostgreSQL Database (Port: 5432)")]
        RustFS[("RustFS Object Storage (Port: 9000/9001)")]
    end

    %% External APIs
    subgraph ExternalAPIs ["External Integrations"]
        GoogleAuth["Google OAuth Provider"]
        ResendSMTP["Resend SMTP Email Service"]
        PostHog["PostHog Product Analytics"]
    end

    %% Connections
    Drizzle -- "SQL Queries" --> PostgresDB
    NextServer -- "S3 API (Upload / Presign)" --> RustFS
    NextServer -- "OAuth Exchange" --> GoogleAuth
    NextServer -- "Send transactional mail" --> ResendSMTP
    UserClients -- "Track telemetry" --> PostHog
```

---

## 2. Use Case Diagrams

The portal enforces a strict Role-Based Access Control (RBAC) mechanism defining distinct interaction limits for four classes of system users:

```mermaid
leftToRightDirection
graph TD
    %% Actors
    subgraph Roles ["User Class Roles"]
        Visitor["Visitor (Anonymous)"]
        Member["Member (Authenticated)"]
        Officer["Officer (Editor)"]
        Admin["Admin (Full Access)"]
    end

    %% Use Cases
    subgraph PublicActions ["Public Use Cases"]
        UC_Browse["Browse Events & blogs"]
        UC_ViewGallery["View Photo Gallery"]
        UC_RegisterEvent["Register for Events"]
        UC_Contact["Submit Contact Queries"]
    end

    subgraph MemberActions ["Member Use Cases"]
        UC_Profile["Manage Profile Credentials"]
        UC_Membership["Apply/Renew Memberships"]
    end

    subgraph OfficerActions ["Officer Use Cases"]
        UC_CreatePost["Write & Edit Blog Posts"]
        UC_ManageEvent["Create & Moderate Events"]
        UC_Upload["Upload Media Assets"]
    end

    subgraph AdminActions ["Admin Use Cases"]
        UC_Users["Manage User Accounts & Roles"]
        UC_Settings["Configure System Theme & Configs"]
        UC_Audit["Audit Log Telemetry"]
    end

    %% Mappings
    Visitor --> UC_Browse
    Visitor --> UC_ViewGallery
    Visitor --> UC_RegisterEvent
    Visitor --> UC_Contact

    Member --> UC_Browse
    Member --> UC_Profile
    Member --> UC_Membership

    Officer --> UC_Browse
    Officer --> UC_Profile
    Officer --> UC_CreatePost
    Officer --> UC_ManageEvent
    Officer --> UC_Upload

    Admin --> UC_Browse
    Admin --> UC_Profile
    Admin --> UC_CreatePost
    Admin --> UC_ManageEvent
    Admin --> UC_Upload
    Admin --> UC_Users
    Admin --> UC_Settings
    Admin --> UC_Audit
```

---

## 3. Database Entity Relationship Diagram (ERD)

The database schema is managed using Drizzle ORM and runs on PostgreSQL. The models represent relational session management, event scheduling, technical articles publishing, and team rosters:

```mermaid
erDiagram
    users {
        uuid id PK
        varchar email UK
        varchar name
        varchar role "admin | officer | member | user"
        varchar image
        boolean is_active
        timestamp created_at
    }

    accounts {
        uuid id PK
        uuid user_id FK
        varchar type
        varchar provider
        varchar provider_account_id
        text refresh_token
        text access_token
    }

    sessions {
        uuid id PK
        uuid user_id FK
        timestamp expires
        varchar session_token UK
    }

    team_members {
        integer id PK
        uuid user_id FK "nullable"
        varchar name
        varchar role
        text bio
        varchar photo
        varchar email
        varchar linkedin
        varchar github
        varchar twitter
        integer display_order
        boolean is_active
        varchar academic_year
        timestamp created_at
    }

    events {
        integer id PK
        varchar title
        varchar slug UK
        text description
        text short_description
        varchar cover_image
        varchar category "workshop | seminar | competition | social | other"
        varchar status "draft | published | archived"
        timestamp start_date
        timestamp end_date
        varchar venue
        boolean is_online
        varchar meeting_link
        boolean registration_open
        text gallery "JSON string array"
        uuid created_by FK
        timestamp created_at
    }

    posts {
        integer id PK
        varchar title
        varchar slug UK
        text content
        text excerpt
        varchar cover_image
        varchar status "draft | published"
        timestamp published_at
        uuid author_id FK
        timestamp created_at
    }

    tags {
        integer id PK
        varchar name
        varchar slug UK
    }

    post_tags {
        integer post_id FK
        integer tag_id FK
    }

    %% Relations
    users ||--o{ accounts : "has oauth link"
    users ||--o{ sessions : "possesses active"
    users ||--o{ team_members : "represents organization profile"
    users ||--o{ events : "organizes"
    users ||--o{ posts : "authors"
    posts ||--o{ post_tags : "contains"
    tags ||--o{ post_tags : "categorizes"
```

---

## 4. Automation & Make shortcuts

To ease development, database setup, and Docker building, the project contains a root `Makefile`. You can run these commands directly:

* **Setup Everything**: `make setup` (automatically installs node modules, generates `.env`, starts Docker PostgreSQL database, pushes Drizzle tables, and seeds the db with default mock data).
* **Launch Dev server**: `make dev` (starts the local development server).
* **Verify Production Build**: `make build` (compiles dynamic page routing).
* **Docker Compilation**: `make docker-build` (compiles the standalone Node.js Docker image).
* **Run in Docker**: `make docker-up` (launches database, object storage, and standalone server together).

---

## 5. PlantUML Diagrams Source Files

For editors and diagramming renderers (such as the PlantUML CLI, VS Code PlantUML extensions, or Structurizr rendering engine), the raw source files are located inside the [docs/diagrams/](file:///Users/pablo/Development/Work/IEEE/ieee-ncit/docs/diagrams/) folder:
* **System Architecture Layout**: [architecture.puml](file:///Users/pablo/Development/Work/IEEE/ieee-ncit/docs/diagrams/architecture.puml)
* **RBAC Use Cases Scope**: [usecase.puml](file:///Users/pablo/Development/Work/IEEE/ieee-ncit/docs/diagrams/usecase.puml)
* **Relational Database Model**: [database.puml](file:///Users/pablo/Development/Work/IEEE/ieee-ncit/docs/diagrams/database.puml)

