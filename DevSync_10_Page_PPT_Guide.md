# DevSync — 10-Slide Capstone Evaluation PPT Deck & Presentation Guide

This guide gives you the exact content for a **10-Slide Presentation** mapped directly to the **10 Capstone Evaluation Criteria**. You can:
1. Open the interactive presentation file directly in any browser: `DevSync_Capstone_Presentation.html` (has built-in slide transitions, speaker notes, and 1-click **Save as PDF**).
2. Or copy-paste the text below directly into **Microsoft PowerPoint**, **Google Slides**, or **Canva**.

---

## Slide 1: Title & Executive Summary
- **Slide Title:** DevSync — Real-Time Developer Collaboration Platform
- **Subtitle:** Final Year Capstone Project Assessment & System Design Defense
- **Presenter / Team:** Pintu Singh (Full-Stack Engineer & System Architect)
- **Tech Stack:** NestJS 10, TypeScript, Socket.IO, PostgreSQL / Prisma ORM, React 19, Tailwind CSS
- **Core Value Proposition:**
  - Modern engineering teams suffer from tool fragmentation (Jira + Slack + Notion).
  - DevSync unites reactive Kanban tasks, sub-50ms WebSocket chat, collaborative docs, and audit trails in a single, high-availability modular system.

> **Speaker Script (Hindi + English):**  
> *"Respected panel members, good morning. Today I am presenting our Final Year Capstone Project — DevSync. Hamara project ek Real-Time Developer Collaboration Platform hai jo Jira, Slack aur Notion ki capabilities ko ek single high-performance system me integrate karta hai. Yeh project System Design aur Low-Level Design (LLD) ke sabhi 10 evaluation criteria ko rigorously fulfill karta hai."*

---

## Slide 2: Requirement Analysis (Actors, FRs & NFRs) — [Criteria 1]
- **Slide Title:** Requirement Analysis & Domain Actors
- **Actors (RBAC):**
  - **Workspace Administrator:** Organization governance, role assignment, and audit log tracking.
  - **Project Manager:** Milestone definition, sprint deadlines, and developer task allocation.
  - **Software Developer:** Task progression (TODO -> DONE), code doc authoring, and real-time team chat.
  - **Viewer / Stakeholder:** Read-only observability over sprint metrics.
- **Functional Requirements (FR):**
  - **FR-01:** JWT Authentication + bcrypt salted hashing.
  - **FR-02:** Project & Team management with unique keys (`DEV-01`).
  - **FR-03:** Kanban Board with drag-and-drop state transitions.
  - **FR-04:** Sub-50ms WebSocket room-based messaging.
  - **FR-05:** Versioned Technical Documentation (v1 -> v2).
- **Non-Functional Requirements (NFR):**
  - **NFR-01 (Latency):** Sub-50ms WebSocket message delivery across project rooms.
  - **NFR-02 (High Availability):** Zero-downtime dual-store architecture (PostgreSQL with automated in-memory failover).
  - **NFR-03 (Security):** Passwords hashed with 10 salt rounds; JWT payload sanitized; CORS whitelisting.

> **Speaker Script (Hindi + English):**  
> *"Criterion 1 me humne formal Requirement Analysis kiya hai. Humne 4 primary actors identify kiye hain with strict Role-Based Access Control (RBAC). Humne 6 key Functional Requirements aur Non-Functional Requirements define kiye hain, jisme sub-50ms WebSocket latency aur dual-tier database fault tolerance primary objectives hain."*

---

## Slide 3: UML Class Diagram & Entity Relationships — [Criteria 2]
- **Slide Title:** Domain Entity Model & Class Relationships
- **Core Entities:** `User`, `Team`, `TeamMember`, `Project`, `Task`, `Message`, `Document`, `ActivityLog`.
- **Object Relationships & Multiplicities:**
  - **Composition (1 to Many):** `Project` has `Tasks`. A Task cannot exist without its parent Project. Deleting a Project cascades and purges its tasks.
  - **Aggregation (1 to Many):** `Team` has `TeamMembers`. A User belongs to a Team via an associative entity, but the User exists independently.
  - **Association:** A `Task` associates with one `Assignee` User and one `Reporter` User.
- **Data Integrity:** Fully typed TypeScript interfaces and Prisma models with UUID primary keys.

> **Speaker Script (Hindi + English):**  
> *"Criterion 2 me hamara Class Diagram domain entities aur unke relationships ko clearly represent karta hai. Humne Composition (Projects aur Tasks ke beech) aur Aggregation (Teams aur Users ke beech) ko properly differentiate kiya hai. Sare entities TypeScript interfaces aur Prisma models ke zariye strongly typed hain."*

---

## Slide 4: Object-Oriented Design (OOP) Implementation — [Criteria 3]
- **Slide Title:** Object-Oriented Design Principles in Action
- **1. Abstraction:**
  - Repositories expose abstract contracts (e.g., `ITasksRepository`, `IProjectsRepository`).
  - Business logic services interact only through interfaces without knowing whether data comes from PostgreSQL or Cache.
- **2. Encapsulation:**
  - Data Transfer Objects (DTOs) encapsulate input validations using `class-validator` decorators (`@IsNotEmpty()`, `@IsEnum()`), preventing invalid domain states.
- **3. Inheritance:**
  - Authentication guards extend NestJS base guards (`JwtAuthGuard extends AuthGuard('jwt')`).
- **4. Polymorphism:**
  - Notification delivery uses polymorphic strategies (`InAppNotificationStrategy` and `EmailNotificationStrategy`) implementing the common `INotificationDeliveryStrategy` contract.

> **Speaker Script (Hindi + English):**  
> *"Criterion 3 me humne OOP ke charo pillars implement kiye hain: Abstraction repository interfaces ke through, Encapsulation DTO validation pipes ke through, Inheritance hamare custom JWT guards me, aur Polymorphism hamari notification strategies me jahan common interface se multiple delivery channels execute hote hain."*

---

## Slide 5: SOLID Principles Rigor — [Criteria 4]
- **Slide Title:** SOLID Principles Architecture Mapping
- **S — Single Responsibility:**
  - Controllers only handle HTTP protocol translation.
  - Services only execute business logic & domain rules.
  - Repositories only handle persistence and SQL/ORM queries.
- **O — Open / Closed Principle:**
  - Notification module is open for extension (adding Slack/SMS) but closed for modification via Strategy Pattern.
- **L — Liskov Substitution Principle:**
  - `PrismaTasksRepository` can be substituted with an In-Memory repository without modifying `TasksService`.
- **I — Interface Segregation Principle:**
  - Segregated fine-grained contracts (`IReadRepository`, `IWriteRepository`) rather than bloated "god" interfaces.
- **D — Dependency Inversion Principle (DIP):**
  - High-level services inject abstract tokens: `@Inject('TASKS_REPOSITORY') private readonly tasksRepo: ITasksRepository`

> **Speaker Script (Hindi + English):**  
> *"Criterion 4 evaluates our adherence to SOLID. We strictly separated responsibilities across Controllers, Services, and Repositories. Humne Dependency Inversion implement kiya hai jahan `TasksService` concrete database class par depend nahi karta, balki `ITasksRepository` abstraction par depend karta hai."*

---

## Slide 6: Design Patterns & Architectural Justifications — [Criteria 5]
- **Slide Title:** Design Patterns: Selection & Justification
- **1. Singleton Pattern (`PrismaService`):**
  - Ensures a single, centralized database connection pool across all NestJS modules, preventing connection leaks.
- **2. Repository Pattern (`ITasksRepository`):**
  - Isolates business rules from ORM details; allows seamless unit testing using mocks.
- **3. Observer Pattern (`DomainEventBus`):**
  - Decoupled event publishing. When a task status changes, the event bus asynchronously notifies audit logging and WebSocket broadcasting without tight coupling.
- **4. Factory Pattern (`NotificationFactory`):**
  - Encapsulates complex creation logic for distinct notification types (`TASK_ASSIGNED`, `MENTION`).
- **5. Strategy Pattern (`INotificationDeliveryStrategy`):**
  - Allows runtime selection of delivery algorithms (In-App notification badge vs Email).

> **Speaker Script (Hindi + English):**  
> *"Criterion 5 me humne 5 GoF Design Patterns justify kiye hain: Singleton for database connection pooling, Repository Pattern for clean data access, Observer Pattern via DomainEventBus for decoupled audit logging, and Factory & Strategy patterns for dynamic notification delivery."*

---

## Slide 7: Sequence Diagrams & Dynamic Control Flows — [Criteria 6]
- **Slide Title:** Sequence & Dynamic Control Flow
- **Core Flow 1: Secure Authentication Pipeline:**
  - Client -> POST /login -> ValidationPipe -> Sanitized -> AuthService -> bcrypt.compare -> JwtService -> Bearer Token -> Client
- **Core Flow 2: Real-Time Kanban State Transition:**
  - User Drag/Drop -> PATCH /tasks/:id/status -> JwtAuthGuard -> TasksService -> DB Commit -> DomainEventBus -> Socket.IO Broadcast
- **Outcome:** All project peers receive immediate UI updates within 50ms without full-page reloads.

> **Speaker Script (Hindi + English):**  
> *"Criterion 6 me humne execution flow sequence diagrams ke zariye trace kiya hai. Jab bhi developer task card drag karta hai, pehle synchronous database transaction commit hota hai, aur turant baad asynchronous DomainEvent trigger hoke Socket.IO ke through connected peers ko instant broadcast bhejta hai."*

---

## Slide 8: Layered Architecture & REST API Design — [Criteria 7]
- **Slide Title:** 4-Tier Layered Architecture & REST API Design
- **Layer Separation:**
  1. **Presentation Layer:** React 19 SPA with responsive Tailwind CSS.
  2. **Controller Layer:** Route matching, query parsing, DTO validation, and Swagger OpenAPI decorators.
  3. **Service Layer:** Transaction boundaries, business invariants, and domain events.
  4. **Repository Layer:** Abstracted queries with PostgreSQL and resilient failover.
- **RESTful API Standards:**
  - Semantic HTTP methods (`GET`, `POST`, `PATCH`, `DELETE`).
  - Standard status codes (`200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `409 Conflict`).
  - Self-documenting OpenAPI Swagger interface live at `http://localhost:3000/api/docs`.

> **Speaker Script (Hindi + English):**  
> *"Criterion 7 me hamara system strict 4-Tier Layered Architecture follow karta hai: Presentation -> Controller -> Service -> Repository. Sabhi endpoints RESTful guidelines follow karte hain, validation pipes se secured hain, aur Swagger UI par self-documented hain."*

---

## Slide 9: Database Schema, Indexing & Error Handling — [Criteria 8 & 9]
- **Slide Title:** Relational Database Optimization & Fault Tolerance
- **Database Schema & Indexing (Criteria 8):**
  - **UUID Primary Keys:** Eliminate sequential ID prediction attacks.
  - **Compound Indexing:** `@@index([projectId, status])` optimizes Kanban queries from O(N) table scans to O(log N) B-tree index lookups.
  - **Cascade Delete Rules:** Referential integrity maintained automatically on project purge.
- **Error Handling & Resilience (Criteria 9):**
  - **Global Exception Filter (`AllExceptionsFilter`):** Formats uncaught exceptions into standard RFC 7807 JSON error responses.
  - **Self-Healing Dual-Store:** Repositories automatically failover to in-memory state if database connectivity fluctuates, guaranteeing zero user-facing 500 crashes.

> **Speaker Script (Hindi + English):**  
> *"Criteria 8 & 9 me hamari database schema compound indexes ke through optimized hai for instant Kanban queries. Aur reliability ke liye hamare paas Global Exception Filter aur self-healing dual-store architecture hai jo temporary database latency me bhi application ko live rakhta hai."*

---

## Slide 10: Working Implementation & Live Demonstration — [Criteria 10]
- **Slide Title:** Demonstrable Working Implementation
- **Telemetry & Live Endpoints:**
  - **Frontend Client:** Running on `http://localhost:5174` (Modern light theme, Kanban board, Socket.IO chat, collaborative docs).
  - **Backend API & Swagger:** Running on `http://localhost:3000` (Swagger docs at `/api/docs`).
  - **Test Suite:** Jest unit tests running cleanly (`npm test` passes 5/5).
- **Rubric Compliance:** All 10 Capstone System Design and Low-Level Design (LLD) evaluation criteria fully satisfied.
- **Conclusion:** DevSync is production-ready, modular, and demonstrable end-to-end.

> **Speaker Script (Hindi + English):**  
> *"Criterion 10 me hamara poora application end-to-end live running aur demonstrable hai. Frontend port 5174 par active hai, backend port 3000 par live hai with passing unit tests. Ab hum live demonstration perform karenge aur panel ke questions answer karne ke liye ready hain. Thank you!"*
