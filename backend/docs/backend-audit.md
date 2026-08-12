# Backend Audit Report

## Current Architecture
The current backend is a Modular Monolith built with NestJS, MongoDB (Mongoose), and Redis (BullMQ). It follows standard NestJS module structures (`src/modules/*`), with shared elements in `src/common/`. The system separates concerns through controllers, services, and repositories, utilizing JWT for authentication.

## Existing Strengths
- **Modular Design**: Domain logic is well isolated into feature modules (e.g., Auth, Songs, Workspaces).
- **Security & Validation**: Helmet, CORS, and class-validator are correctly configured. Authentication is fully implemented with Access/Refresh tokens.
- **Infrastructure Ready**: Real-time communication (Socket.IO) and asynchronous tasks (BullMQ) foundations are laid out.
- **Error Handling**: A robust global exception filter (`http-exception.filter.ts`) standardizes API responses.

## Architectural Problems
- **Type Safety Gaps**: Modules occasionally resort to `as any` casting for MongoDB ObjectIds (e.g., `SongsService` casting `workspaceId`).
- **Tight Coupling**: Feature services often depend directly on repositories rather than using abstract interfaces.
- **Missing Boundaries**: While modular, some inter-module communication happens by importing feature-specific repositories rather than via domain events or public service APIs.

## Security Problems
- Roles and authorization guards are implemented, but workspace ownership and multi-tenant resource boundaries could be strictly enforced via policies rather than inline service checks.

## Duplicated Logic
- Common CRUD operations are somewhat centralized in `BaseService`, but manual ID validation and relationship checking are duplicated across multiple service layers.

## Missing Abstractions
- **Intelligence Module**: Missing a unified `song-intelligence` module and pipeline for Lyric, Prosody, Structure, and Melody analysis as requested in the new direction.
- **Analyzer Interfaces**: Lacking generic plugin-like interfaces for analyzers (`SongAnalyzer<TInput, TResult>`).
- **File Storage Interface**: Direct implementation details rather than a unified `StorageService` interface.

## API Inconsistencies
- Response DTOs are generally consistent thanks to `ResponseInterceptor`, but some endpoints skip explicit DTO serialization, directly returning MongoDB documents or lean objects.

## Database Issues
- While basic indexes exist (e.g., `workspaceId`), composite query-driven indexes are missing for complex queries.

## Testing Gaps
- E2E testing exists minimally.
- Missing explicit test coverage for edge-case authorization (IDOR protection on cross-workspace queries).

## Performance Risks
- **Synchronous Heavy Tasks**: Missing offloading of some complex data processing. (The new intelligence tasks MUST be moved to BullMQ).
- **N+1 Queries**: Relying on manual population in services rather than aggregate pipelines or DataLoader patterns for relational fetching.

## Production Risks
- Lack of formalized database migration strategies (Mongoose auto-indexing is still relied upon).
- Missing robust circuit breakers for external integrations or LLM/Intelligence API dependencies which will be introduced in the new plan.
