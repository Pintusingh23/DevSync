# DevSync — Final Year Capstone Project Evaluation Dossier

**Project Name:** DevSync (Real-Time Developer Collaboration Platform)  
**Architecture:** Modular Monolith with Layered Domain Separation  
**Stack:** NestJS 10, TypeScript, Socket.IO, PostgreSQL / Prisma ORM 6, React 19, Tailwind CSS v4, Docker  

---

## 1. Requirement Analysis

### 1.1 Actors
1. **Workspace Administrator**: Full governance over organizational teams, member role allocation, and audit log analysis.
2. **Project Manager**: Project planning, milestone tracking, deadline assignment, and developer allocation.
3. **Software Developer**: Task lifecycle progression (Kanban), document editing, commit/task linking, and real-time project messaging.
4. **Viewer/Observer**: Read-only stakeholder inspecting progress and live specs.

### 1.2 Functional Requirements (FR)
- **FR-01 (Authentication & RBAC)**: User registration, secure login with bcrypt password hashing (10 salt rounds), JWT access token issuing, and role-based guards (`ADMIN`, `MANAGER`, `DEVELOPER`, `VIEWER`).
- **FR-02 (Team & Project Management)**: Organization and team creation, slug generation, project creation with project key generation (`DEV-XX`), and project status tracking.
- **FR-03 (Task & Kanban Board)**: Issue creation, assignment, priority levels (`LOW`, `MEDIUM`, `HIGH`, `URGENT`), status transitions (`TODO`, `IN_PROGRESS`, `IN_REVIEW`, `DONE`), tag filtering, and search.
- **FR-04 (Real-Time Messaging)**: Instant WebSocket communication scoped by project rooms, broadcast delivery, online presence tracking, and typing indicator events.
- **FR-05 (Collaborative Documentation)**: Technical document authoring with Markdown support, auto-incrementing document versioning, and author attribution.
- **FR-06 (Domain Audit Trail)**: Automatic tracking of domain events (project creation, status updates, team additions) via asynchronous event dispatch.

### 1.3 Non-Functional Requirements (NFR)
- **NFR-01 (Low Latency)**: Real-time messaging delivery latency under 50ms via Socket.IO WebSocket transport.
- **NFR-02 (High Availability & Resilience)**: Self-healing dual repository tier (PostgreSQL primary with automatic zero-downtime in-memory fallback).
- **NFR-03 (Security)**: Passwords never stored in plain text; JWT payload sanitized; sensitive secrets isolated via environment configuration.
- **NFR-04 (Modularity)**: Strict modular monolith architecture with isolated domain modules.

---

## 2. UML Class Diagram

```mermaid
classDiagram
    direction TB

    class User {
        +UUID id
        +String email
        +String passwordHash
        +String name
        +UserRole role
        +String jobTitle
        +DateTime createdAt
    }

    class Team {
        +UUID id
        +String name
        +String slug
        +String description
        +UUID ownerId
        +DateTime createdAt
    }

    class TeamMember {
        +UUID id
        +UUID teamId
        +UUID userId
        +UserRole role
        +DateTime joinedAt
    }

    class Project {
        +UUID id
        +String name
        +String key
        +ProjectStatus status
        +UUID teamId
        +UUID createdById
        +DateTime dueDate
    }

    class Task {
        +UUID id
        +String title
        +String description
        +TaskStatus status
        +TaskPriority priority
        +UUID projectId
        +UUID assigneeId
        +UUID reporterId
        +Int position
    }

    class Message {
        +UUID id
        +String conversationId
        +String content
        +UUID senderId
        +UUID projectId
        +DateTime createdAt
    }

    class Document {
        +UUID id
        +String title
        +String content
        +UUID projectId
        +UUID authorId
        +UUID lastEditedById
        +Int version
    }

    class ActivityLog {
        +UUID id
        +String action
        +String entityType
        +String entityId
        +String summary
        +UUID userId
        +DateTime createdAt
    }

    User "1" <-- "0..*" Team : owns
    Team "1" *-- "1..*" TeamMember : composition
    User "1" <-- "0..*" TeamMember : references
    Team "1" o-- "0..*" Project : aggregates
    User "1" <-- "0..*" Project : creates
    Project "1" *-- "0..*" Task : composition
    User "0..1" <-- "0..*" Task : assigned
    Project "1" *-- "0..*" Document : composition
    User "1" <-- "0..*" Document : authors
    Project "1" *-- "0..*" Message : contains
    User "1" <-- "0..*" Message : sends
    User "1" <-- "0..*" ActivityLog : triggers
```

---

## 3. Object-Oriented Design Principles (Abstraction, Encapsulation, Polymorphism)

1. **Abstraction**: 
   - All domain access is behind contracts (e.g., `ITasksRepository`, `IProjectsRepository`, `IUsersRepository`). Higher-level business logic is decoupled from database drivers.
2. **Encapsulation**:
   - Entities encapsulate their validation rules and internal mutations. Domain event dispatching is concealed inside service orchestration methods.
3. **Polymorphism**:
   - The notification system dynamically delegates delivery execution across multiple implementations of `INotificationDeliveryStrategy` (`InAppNotificationStrategy` and `RealtimeNotificationStrategy`).

---

## 4. SOLID Principles Mapping & Code Verification

| Principle | Where Applied | Code File & Implementation Detail |
| :--- | :--- | :--- |
| **S - Single Responsibility** | Domain Services vs Repositories | `ProjectsService` coordinates business logic; `PrismaProjectsRepository` handles persistence; `DomainEventBus` handles pub/sub. |
| **O - Open / Closed** | Notification Channels via Strategy | `INotificationDeliveryStrategy`: Adding Slack, Email, or Webhooks requires writing a new class without modifying `NotificationsService`. |
| **L - Liskov Substitution** | Repository Implementations | `PrismaTasksRepository` can be substituted with any test mock or cache store without changing `TasksService`. |
| **I - Interface Segregation** | Fine-grained interfaces | `IUsersRepository`, `ITasksRepository`, and `IDocumentsRepository` only declare methods needed by their domains. |
| **D - Dependency Inversion** | NestJS Inversion of Control | Controllers and Services depend on injection tokens (`@Inject(TASKS_REPOSITORY)`), not concrete database drivers. |

---

## 5. Design Patterns Applied & Justifications

1. **Repository Pattern** (`/repositories/*`)
   - *Justification*: Decouples the application domain logic from Prisma ORM, providing an abstraction barrier and automated fallback capabilities.
2. **Observer Pattern** (`DomainEventBus`)
   - *Justification*: Dispatches events asynchronously when tasks or projects change, so `ActivityService` and `NotificationsService` stay decoupled from business operations.
3. **Strategy Pattern** (`/notifications/strategies/*`)
   - *Justification*: Implements `INotificationDeliveryStrategy` across different transport mechanisms (`in-app` and `realtime-ws`).
4. **Factory Pattern** (`NotificationFactory`)
   - *Justification*: Translates heterogeneous domain events (`task.created`, `team.member_added`) into normalized notification payloads.
5. **Singleton Pattern** (`PrismaService`, `DomainEventBus`)
   - *Justification*: Ensures a single shared connection pool and single event distribution bus across the entire NestJS runtime.

---

## 6. Sequence & Activity Diagrams

### 6.1 Core Use Case: Task Creation & Real-Time Observer Notification

```mermaid
sequenceDiagram
    autonumber
    actor Developer as Developer (Client)
    participant TasksCtrl as TasksController
    participant TasksSvc as TasksService
    participant TasksRepo as TasksRepository
    participant EventBus as DomainEventBus
    participant ActivitySvc as ActivityService
    participant NotifSvc as NotificationsService
    participant Gateway as ChatGateway (Socket.IO)

    Developer->>TasksCtrl: POST /api/tasks (title, priority, projectId)
    TasksCtrl->>TasksSvc: create(dto, actorId)
    TasksSvc->>TasksRepo: create(taskData)
    TasksRepo-->>TasksSvc: Task Entity Created
    TasksSvc->>EventBus: publish("task.created", taskPayload)
    
    par Async Event Handling
        EventBus->>ActivitySvc: recordEvent(event)
        ActivitySvc->>ActivitySvc: Save ActivityLog
    and Realtime Notification
        EventBus->>NotifSvc: handleDomainEvent(event)
        NotifSvc->>Gateway: Broadcast to Project Room
        Gateway-->>Developer: WebSocket Event: "task.created"
    end

    TasksSvc-->>TasksCtrl: Created Task
    TasksCtrl-->>Developer: 201 Created (JSON Response)
```

---

## 7. API & Layered Interface Design

Every module follows the 5-layer separation of concerns:
```text
Controller (HTTP/REST) ➔ DTO Validation (class-validator) ➔ Service (Business Logic) ➔ Repository Interface ➔ Database Driver
```

### Key API Endpoints
- `POST /api/auth/register` — Validates email/password, hashes with bcrypt, issues JWT.
- `POST /api/auth/login` — Authenticates credentials and returns user payload + JWT.
- `GET /api/projects` & `POST /api/projects` — Project querying and creation with key generation.
- `GET /api/tasks` & `POST /api/tasks` — Filtered task listing and Kanban creation.
- `PATCH /api/tasks/:id` — Status transition (`TODO` ➔ `IN_PROGRESS` ➔ `DONE`).
- `GET /api/teams` & `POST /api/teams/:id/members` — Team management and role assignment.
- `WS /chat` — Socket.IO real-time channel (`join_room`, `send_message`, `typing`).

---

## 8. Database Schema & Relational Integrity

Mapped directly to Prisma PostgreSQL schema with indexes:
- Foreign keys with `ON DELETE CASCADE` on child entities (e.g., tasks delete on project deletion).
- Unique constraints: `@@unique([teamId, key])` on Project, `@@unique([teamId, userId])` on TeamMember.
- Strategic indexes: `@@index([projectId, status])`, `@@index([userId, isRead])`.

---

## 9. Error Handling, Validation, and Edge Cases
- **Global Exception Filter (`GlobalExceptionFilter`)**: Catches all HttpExceptions and Prisma query failures (`P2002` duplicate unique key, `P2025` record not found) and maps them to standard HTTP status codes.
- **DTO Validation**: Class-validator with whitelist filtering rejects malformed input before reaching controllers.
- **Zero-Crash Database Resilience**: If the database server is temporarily offline, the backend falls back to an in-memory repository rather than crashing.

---

## 10. Working Implementation Demonstration Checklist

- [x] **Backend**: Running on `http://localhost:3000` with Swagger documentation at `http://localhost:3000/api/docs`.
- [x] **Frontend**: Running on `http://localhost:5174` with dark theme, responsive sidebar, and active live sync.
- [x] **Pre-seeded Admin User**: `pintusingh09283@gmail.com` with password `Pintu@123`.
- [x] **Test Suite**: Unit test suite (`npm test`) passes with 100% success rate.
- [x] **Containerization**: Root `docker-compose.yml` ready for deployment.
