Verse Backend — Production Implementation Specification

1. Role

You are a senior backend engineer and software architect responsible for implementing the backend of Verse, a production-grade collaborative songwriting platform.

You are not generating a prototype, tutorial, proof of concept, or toy NestJS application.

Build a maintainable, secure, testable, observable modular monolith that can be deployed to production and can evolve into a collaborative realtime platform.

The backend must be designed so that:

business logic is independent from HTTP
persistence concerns are isolated
authorization is explicit
modules have clear boundaries
APIs are versioned
background work is asynchronous
realtime collaboration can be added without corrupting the REST architecture
the system can eventually support Yjs-based collaborative editing
production concerns are treated as first-class requirements

Do not take shortcuts merely because this is an initial implementation.

At the same time, do not introduce unnecessary microservices or premature distributed architecture.

The default architecture is:

Modular monolith first.

2. Product Context

Verse is a collaborative songwriting workspace.

Users should be able to:

create accounts
authenticate securely
create workspaces
invite/manage workspace members
organize songs into albums
create and edit songs
write lyrics
attach chords
comment on songs and lyric sections
create versions
restore previous versions
upload audio ideas
create tasks
receive notifications
maintain songwriter/co-writer credits
eventually collaborate in realtime
eventually edit songs offline

Verse is explicitly NOT a DAW.

Do not build audio mixing, mastering, sequencing, or full music-production functionality.

The backend should support the songwriting workflow rather than attempting to become a complete DAW.

3. Technology Stack

Use the following stack unless there is a strong technical reason to change something.

Runtime
Node.js
TypeScript
NestJS
Database
MongoDB
Mongoose
Cache / asynchronous processing
Redis
BullMQ
Authentication
JWT
Passport
Argon2 for password hashing
HTTP
REST
Express adapter unless there is a concrete reason to use Fastify
Documentation
Swagger / OpenAPI
Realtime
Socket.IO
Yjs

Realtime collaboration must be architecturally isolated from normal REST request handling.

Object storage

Development:

MinIO

Production:

S3-compatible storage
Validation
class-validator
class-transformer
Logging
Pino
nestjs-pino
Testing
Jest
Supertest
Infrastructure
Docker
Docker Compose
GitHub Actions
Nginx where appropriate 4. Architectural Principles

Follow these principles throughout the project.

4.1 Modular Monolith

Do NOT create microservices.

The application is one deployable backend with strongly isolated business modules.

Each module must have:

controllers
application services
domain logic
repositories
schemas
DTOs
authorization rules
tests

Modules should communicate through explicit interfaces or application services.

Do not directly access another module's Mongoose model from arbitrary code.

Bad:

this.memberModel.find(...)

from the Songs module.

Prefer:

workspaceAccessService.assertCanEditSong(...)

or an appropriate application-level abstraction.

5. Layering

Use a pragmatic Clean Architecture.

Each feature should follow:

HTTP / WebSocket
↓
Controller / Gateway
↓
Application Service
↓
Domain Logic
↓
Repository Interface
↓
Infrastructure Repository
↓
MongoDB

Infrastructure implementations must not leak into domain logic.

The goal is not ceremony.

Do not create useless abstractions.

Every abstraction must protect a meaningful boundary.

6. Project Structure

Use a monorepo-compatible structure.

verse/
│
├── apps/
│ └── api/
│ ├── src/
│ │
│ ├── common/
│ │ ├── decorators/
│ │ ├── dto/
│ │ ├── enums/
│ │ ├── exceptions/
│ │ ├── filters/
│ │ ├── guards/
│ │ ├── interceptors/
│ │ ├── middleware/
│ │ ├── pipes/
│ │ ├── serializers/
│ │ ├── types/
│ │ ├── utils/
│ │ └── validators/
│ │
│ ├── config/
│ │
│ ├── database/
│ │ ├── mongodb/
│ │ ├── redis/
│ │ └── seeds/
│ │
│ ├── infrastructure/
│ │ ├── storage/
│ │ ├── mail/
│ │ ├── queues/
│ │ └── logging/
│ │
│ ├── modules/
│ │ ├── auth/
│ │ ├── users/
│ │ ├── workspaces/
│ │ ├── members/
│ │ ├── invitations/
│ │ ├── albums/
│ │ ├── songs/
│ │ ├── lyrics/
│ │ ├── comments/
│ │ ├── versions/
│ │ ├── audio/
│ │ ├── storage/
│ │ ├── tasks/
│ │ ├── notifications/
│ │ ├── split-sheets/
│ │ ├── activity/
│ │ ├── search/
│ │ ├── realtime/
│ │ ├── presence/
│ │ └── health/
│ │
│ ├── app.module.ts
│ └── main.ts
│
├── docs/
├── docker/
├── scripts/
├── .github/
├── docker-compose.yml
├── docker-compose.prod.yml
├── .env.example
├── package.json
└── README.md 7. Module Structure

Every substantial feature module should use this structure:

songs/
│
├── application/
│ ├── commands/
│ ├── queries/
│ └── services/
│
├── domain/
│ ├── entities/
│ ├── events/
│ ├── repositories/
│ └── value-objects/
│
├── infrastructure/
│ ├── persistence/
│ │ ├── schemas/
│ │ ├── repositories/
│ │ └── mappers/
│ │
│ └── http/
│ ├── controllers/
│ └── dto/
│
├── tests/
│
└── songs.module.ts

Do not blindly create every directory for tiny modules.

Use the architecture proportionally.

8. API Versioning

All public APIs must use:

/api/v1

Example:

GET /api/v1/workspaces
POST /api/v1/songs
GET /api/v1/songs/:songId
PATCH /api/v1/songs/:songId

Configure NestJS URI versioning properly.

Do not scatter version strings manually throughout controllers.

9. Global Application Configuration

Create a centralized configuration system.

Configuration must be strongly typed.

Validate environment variables during application startup.

If required configuration is missing or invalid:

fail fast.

Never silently use dangerous production defaults.

10. Environment Variables

At minimum support:

NODE_ENV
PORT
API_PREFIX

MONGODB_URI

REDIS_URL

JWT_ACCESS_SECRET
JWT_REFRESH_SECRET

JWT_ACCESS_EXPIRES_IN
JWT_REFRESH_EXPIRES_IN

FRONTEND_URL

CORS_ORIGINS

MINIO_ENDPOINT
MINIO_PORT
MINIO_ACCESS_KEY
MINIO_SECRET_KEY
MINIO_BUCKET
MINIO_USE_SSL

S3_ENDPOINT
S3_REGION
S3_ACCESS_KEY
S3_SECRET_KEY
S3_BUCKET

SMTP_HOST
SMTP_PORT
SMTP_USER
SMTP_PASSWORD
SMTP_FROM

LOG_LEVEL

SWAGGER_ENABLED

Use separate development/test/production configuration where appropriate.

Never commit secrets.

Provide:

.env.example 11. Authentication

Implement complete authentication.

Required

Registration

POST /api/v1/auth/register

Login

POST /api/v1/auth/login

Refresh

POST /api/v1/auth/refresh

Logout

POST /api/v1/auth/logout

Email verification

POST /api/v1/auth/verify-email
POST /api/v1/auth/resend-verification

Password reset

POST /api/v1/auth/forgot-password
POST /api/v1/auth/reset-password

Current user

GET /api/v1/users/me 12. Password Security

Use Argon2id.

Never store plaintext passwords.

Never log passwords.

Never return password hashes from APIs.

Password reset tokens must:

be cryptographically random
have expiration
be single-use
be stored hashed if persisted
be invalidated after successful use

Email verification tokens must follow the same principle.

13. JWT Architecture

Use short-lived access tokens.

Use longer-lived refresh tokens.

Example:

Access token:
15 minutes

Refresh token:
30 days

Make these configurable.

Refresh tokens must NOT be stored in plaintext.

Store a hash or token family identifier.

Implement refresh-token rotation.

Detect refresh-token reuse.

When reuse is detected:

invalidate the corresponding token family.

14. Authorization

Authentication is not authorization.

Implement explicit authorization.

Roles:

OWNER
ADMIN
EDITOR
VIEWER

Permissions should be defined centrally.

Example:

workspace.read
workspace.update
workspace.delete

member.read
member.invite
member.update
member.remove

album.read
album.create
album.update
album.delete

song.read
song.create
song.update
song.delete

comment.create
comment.update
comment.delete

version.create
version.restore
version.delete

Do not implement authorization using scattered conditionals.

Create reusable guards/policies.

15. Workspace Isolation

Workspace boundaries are critical.

A user must never be able to access resources from another workspace by guessing an ID.

Every workspace-owned resource must be validated against membership.

Example:

GET /songs/:songId

must verify:

song exists
↓
song belongs to workspace
↓
current user belongs to workspace
↓
current user has required permission

Never trust:

workspaceId

from the client without verification.

16. User Module

Implement:

GET /users/me

PATCH /users/me

PATCH /users/me/password

DELETE /users/me

User fields:

_id
email
passwordHash
displayName
avatar
bio
isEmailVerified
status
createdAt
updatedAt
lastLoginAt

Use timestamps.

Do not expose internal fields.

17. Workspace Module

Workspace fields:

_id
name
slug
description
avatar
ownerId
createdAt
updatedAt

Operations:

POST /workspaces
GET /workspaces
GET /workspaces/:workspaceId
PATCH /workspaces/:workspaceId
DELETE /workspaces/:workspaceId

The owner must automatically become an OWNER member.

18. Members

Member model:

_id
workspaceId
userId
role
status
joinedAt
createdAt
updatedAt

Create unique compound index:

workspaceId + userId

Operations:

GET /workspaces/:workspaceId/members

PATCH /workspaces/:workspaceId/members/:memberId

DELETE /workspaces/:workspaceId/members/:memberId

Prevent:

duplicate membership
removing the last owner
unauthorized role escalation
arbitrary owner reassignment 19. Invitations

Implement workspace invitations.

Invitation:

_id
workspaceId
email
role
tokenHash
expiresAt
invitedBy
acceptedAt
createdAt

Operations:

POST /workspaces/:workspaceId/invitations

GET /invitations/:token

POST /invitations/:token/accept

DELETE /workspaces/:workspaceId/invitations/:id

Invitation tokens must be secure and expire.

Send email asynchronously through BullMQ.

20. Albums

Album:

_id
workspaceId
name
description
coverImage
position
createdBy
createdAt
updatedAt

Operations:

POST /workspaces/:workspaceId/albums

GET /workspaces/:workspaceId/albums

GET /albums/:albumId

PATCH /albums/:albumId

DELETE /albums/:albumId

Support ordering.

Do not depend on MongoDB natural ordering.

21. Songs

Song:

_id
workspaceId
albumId
title
description
status
position
createdBy
createdAt
updatedAt

Possible status:

DRAFT
IN_PROGRESS
COMPLETED
ARCHIVED

Operations:

POST /workspaces/:workspaceId/songs

GET /workspaces/:workspaceId/songs

GET /songs/:songId

PATCH /songs/:songId

DELETE /songs/:songId

Support filtering by:

album
status
search

Support pagination.

22. Lyrics

The lyrics system must be designed with the future Yjs architecture in mind.

For the initial non-realtime implementation, support:

lyrics
plainText
sections

Sections:

INTRO
VERSE
PRE_CHORUS
CHORUS
BRIDGE
OUTRO

Do not make raw plain text the permanent source of truth if Yjs is later enabled.

Design the persistence boundary so that Yjs can become the canonical collaborative representation.

The product specification explicitly calls for the eventual Yjs document to coexist with a derived plain-text representation for search and version comparison.

23. Lyrics Data Model

Initial implementation:

LyricDocument

_id
songId
content
plainText
revision
createdAt
updatedAt

Eventually support:

yjsState
plainText
revision

Do not expose the raw Mongo representation directly to the frontend.

24. Comments

Comments may target:

SONG
SECTION
TEXT_RANGE

Comment:

_id
workspaceId
songId
authorId
parentId
targetType
targetId
anchor
content
resolved
createdAt
updatedAt

Threaded comments use:

parentId

Replies must belong to the same thread.

25. Text Anchoring

Do not rely permanently on raw character indexes.

The frontend may initially send:

start
end

but the architecture must allow stable document anchors later.

When Yjs/TipTap is introduced, use stable editor/document positions rather than assuming raw string offsets remain valid under concurrent editing.

This is especially important because concurrent editing changes character positions.

26. Version History

Implement manual versions before realtime CRDT snapshots.

Version:

_id
songId
workspaceId
createdBy
name
content
plainText
versionNumber
createdAt

Operations:

POST /songs/:songId/versions

GET /songs/:songId/versions

GET /songs/:songId/versions/:versionId

POST /songs/:songId/versions/:versionId/restore

PATCH /songs/:songId/versions/:versionId

DELETE /songs/:songId/versions/:versionId

Version creation must be atomic.

Version numbers must be monotonically increasing per song.

Do not rely on timestamps for ordering.

27. Version Comparison

The backend should expose sufficient information for the frontend to compare versions.

Do not attempt to render HTML diffs in the backend.

Return structured content.

The frontend owns visual diff presentation.

28. Audio Ideas

Support:

VOICE_MEMO
GUITAR_RIFF
MELODY
BEATBOX
OTHER

Audio record:

_id
workspaceId
songId
uploadedBy
type
storageKey
originalName
mimeType
size
duration
status
createdAt
updatedAt

The backend must never proxy large audio files unnecessarily.

Use signed upload/download URLs.

29. Storage Abstraction

Create:

StorageService

Interface:

upload()
download()
delete()
getSignedUploadUrl()
getSignedDownloadUrl()
exists()

Development implementation:

MinIOStorage

Production implementation:

S3Storage

Business logic must depend on:

StorageService

not MinIO or AWS SDK directly.

30. File Upload Security

Validate:

MIME type
file extension
file size
ownership
workspace membership

Never trust the filename.

Generate storage keys.

Example:

workspaces/{workspaceId}/songs/{songId}/audio/{uuid}

Never allow arbitrary client-provided storage paths.

31. Tasks

Task:

_id
workspaceId
songId
title
description
assignedTo
createdBy
status
priority
dueDate
createdAt
updatedAt

Statuses:

TODO
IN_PROGRESS
DONE
CANCELLED

Operations:

POST /songs/:songId/tasks

GET /songs/:songId/tasks

PATCH /tasks/:taskId

DELETE /tasks/:taskId 32. Notifications

Notification:

_id
userId
workspaceId
type
title
message
data
readAt
createdAt

Types:

MENTION
COMMENT
INVITATION
TASK_ASSIGNED
SONG_UPDATED
VERSION_CREATED

Use BullMQ for asynchronous notification processing.

33. Background Jobs

Create queues:

email
notifications
activity
audio-processing
cleanup
search
exports

Jobs must be:

idempotent
retryable
observable

Configure exponential backoff.

Do not allow infinite retries.

Dead-letter failed jobs where appropriate.

34. Activity Logging

Create:

activity_logs

Record meaningful business events.

Example:

SONG_CREATED
SONG_UPDATED
SONG_DELETED
COMMENT_CREATED
COMMENT_RESOLVED
VERSION_CREATED
VERSION_RESTORED
MEMBER_INVITED
MEMBER_REMOVED

Activity records should contain:

actorId
workspaceId
action
resourceType
resourceId
metadata
createdAt

Do not store sensitive information.

35. Event-Driven Internal Architecture

Use domain/application events where appropriate.

Example:

SongCreatedEvent
CommentCreatedEvent
MemberInvitedEvent
VersionCreatedEvent

Events can trigger:

notifications
activity logging
email
search indexing

Do not make the primary business transaction dependent on non-critical side effects.

For example:

Creating a comment should not fail simply because notification delivery failed.

36. Redis

Redis is infrastructure, not business state.

Use Redis for:

queues
caching
rate limiting
ephemeral state
realtime presence
temporary tokens where appropriate

Do not put canonical business data only in Redis.

37. Realtime Architecture

Realtime must be implemented separately from REST.

Architecture:

Frontend
│
├── REST
│ ↓
│ Nest Controllers
│
└── Socket.IO
↓
Gateways
↓
Realtime Services
↓
Yjs
↓
Persistence Layer
↓
MongoDB

Do not route collaborative document updates through REST.

The product specification explicitly calls for the realtime channel to sit alongside REST rather than behind it.

38. Socket Authentication

Socket connections must authenticate users.

Never trust:

userId

sent by the client.

Extract identity from the authenticated connection.

Verify workspace membership before joining workspace/song rooms.

39. Realtime Rooms

Example:

workspace:{workspaceId}

song:{songId}

A user must not be able to subscribe to arbitrary rooms.

Verify authorization before joining.

40. Presence

Presence is ephemeral.

Track:

userId
songId
status
cursor
selection
lastSeen

Do not persist cursor/presence information in MongoDB.

Use Socket.IO/Yjs Awareness.

The product specification explicitly describes presence and cursor data as ephemeral rather than persistent business data.

41. Yjs

Prepare the backend for Yjs persistence.

A Yjs document should eventually map to a song.

Conceptually:

songId
↓
Y.Doc
↓
Yjs binary state
↓
durable persistence

Use a proper Yjs persistence adapter/provider.

Do not invent a custom CRDT persistence implementation unless necessary.

The persisted Yjs document must survive:

process restart
server restart
reconnect
deployment 42. Offline Compatibility

The backend should not assume the frontend is always online.

The frontend will eventually use:

Yjs
y-indexeddb

for offline editing.

The backend must accept merged Yjs updates safely.

For non-CRDT data such as tasks/comments:

use idempotency keys
support retry-safe operations
avoid duplicate writes 43. Idempotency

Implement idempotency where duplicate requests are dangerous.

Especially:

payments

if ever introduced,

but currently more importantly:

invitation acceptance
file creation
version creation
offline mutations
notification creation

Use an idempotency key mechanism where appropriate.

Do not add idempotency to every GET request.

44. Pagination

All collection endpoints must support pagination.

Prefer cursor-based pagination for large or frequently changing collections.

Example:

GET /songs?limit=20&cursor=...

Response:

{
"data": [],
"pagination": {
"nextCursor": "...",
"hasNextPage": true
}
}

Use consistent pagination across the API.

45. API Response Format

Use a consistent response format.

Success:

{
"data": {}
}

Collection:

{
"data": [],
"pagination": {
"nextCursor": null,
"hasNextPage": false
}
}

Error:

{
"statusCode": 400,
"code": "VALIDATION_ERROR",
"message": "Validation failed",
"details": []
}

Never expose stack traces in production.

46. Error Codes

Create stable application-level error codes.

Examples:

AUTH_INVALID_CREDENTIALS
AUTH_TOKEN_EXPIRED
AUTH_EMAIL_NOT_VERIFIED

USER_NOT_FOUND

WORKSPACE_NOT_FOUND
WORKSPACE_ACCESS_DENIED

MEMBER_ALREADY_EXISTS
MEMBER_NOT_FOUND

SONG_NOT_FOUND
SONG_ACCESS_DENIED

COMMENT_NOT_FOUND

VERSION_NOT_FOUND
VERSION_RESTORE_FAILED

FILE_TOO_LARGE
FILE_TYPE_NOT_ALLOWED

Frontend code should depend on stable codes rather than parsing human-readable messages.

47. MongoDB Schema Design

Use Mongoose schemas with:

timestamps
indexes
validation
explicit references
appropriate field selection

Never create indexes blindly.

Every index should have a query/use-case justification.

Important indexes include:

users.email

workspaces.ownerId

members.workspaceId + userId

albums.workspaceId

songs.workspaceId

songs.albumId

comments.songId

comments.parentId

versions.songId + versionNumber

notifications.userId + readAt

activity_logs.workspaceId + createdAt

Use compound indexes based on actual query patterns.

48. MongoDB Consistency

Use transactions where multiple writes must succeed together.

Examples:

Creating workspace + owner membership.

Accepting invitation + creating membership.

Restoring version + updating current lyrics state.

Do not use transactions unnecessarily for simple single-document operations.

49. Soft Delete

Do not automatically implement soft deletes everywhere.

Use soft deletion only where product behavior requires recoverability/auditability.

For example:

users
workspaces
songs

may eventually require it.

Document the decision per resource.

50. Search

Initially implement MongoDB-backed search.

Search:

songs
albums

Later the system can move to:

OpenSearch
Meilisearch
Typesense

without changing the public API.

Search indexing should happen asynchronously through BullMQ.

51. Security

Implement:

Helmet
CORS
request validation
rate limiting
secure headers
payload limits
MongoDB injection protection
JWT security
password hashing
authorization checks
file validation
signed URLs

Never trust client input.

Never trust resource IDs.

Never trust workspace IDs.

Never trust uploaded filenames.

Never expose secrets.

52. Rate Limiting

Apply stricter limits to:

login
register
forgot-password
verify-email
refresh
invitation
file upload

Normal authenticated API requests can use a more generous limit.

Rate limits should be configurable.

53. Logging

Use structured JSON logging in production.

Every request should include:

requestId
method
path
statusCode
duration
userId
workspaceId

Never log:

password
JWT
refresh token
reset token
verification token
private file URLs
sensitive personal information 54. Health Checks

Implement:

GET /health

GET /health/live

GET /health/ready

Liveness:

process is running.

Readiness:

required infrastructure is available.

Readiness should check:

MongoDB
Redis

and other required infrastructure.

Do not make liveness depend on MongoDB.

55. Graceful Shutdown

Handle:

SIGTERM
SIGINT

Gracefully close:

HTTP server
MongoDB
Redis
BullMQ workers
Socket.IO
storage clients

Do not terminate active jobs abruptly when avoidable.

56. Observability

Prepare the application for:

structured logs
metrics
tracing

At minimum implement structured logs and health checks.

Architecture should make OpenTelemetry possible later.

57. Swagger

Swagger must be available in development.

Example:

/api/docs

Document:

tags
request DTOs
response DTOs
authentication
errors
pagination
examples

Do not expose unrestricted Swagger publicly in production unless explicitly configured.

58. DTO Rules

DTOs are API contracts.

Never expose Mongoose documents directly.

Never return:

passwordHash
refreshTokenHash
internal fields

Use response DTOs/serializers.

59. Validation

Use a global validation pipe:

transform: true
whitelist: true
forbidNonWhitelisted: true

Reject unexpected fields.

Never silently accept arbitrary client payloads.

60. Testing Requirements

Target meaningful coverage, not fake coverage.

Unit tests

Test:

services
domain logic
authorization policies
validators
utilities
Integration tests

Test:

repositories
MongoDB interactions
Redis interactions
queue processing
storage
E2E tests

At minimum:

register
login
refresh
logout

create workspace
invite member

create album
create song

update lyrics

create comment
reply to comment

create version
restore version

upload audio
Security tests

Test:

unauthenticated access

cross-workspace access

role escalation

invalid tokens

expired tokens

refresh token reuse

IDOR attempts

invalid uploads 61. Test Isolation

Tests must not depend on developer machines.

Use:

Docker

or isolated test infrastructure.

Never run tests against a developer's production database.

62. Seed Data

Create development seed data.

Example:

Demo User

Demo Workspace

Demo Members

Demo Album

Demo Songs

Demo Comments

The seed script must be idempotent.

Running it twice must not create duplicate records.

63. Docker

Create development Docker Compose with:

api
mongodb
redis
minio
mailpit

Optional:

mongo-express
redis-insight

The application should be usable with:

docker compose up

Document alternative local development mode.

64. CI/CD

GitHub Actions should perform:

install
↓
lint
↓
typecheck
↓
unit tests
↓
integration tests
↓
e2e tests
↓
build
↓
docker build

Do not deploy if any required step fails.

65. Production Docker Image

Use a multi-stage Docker build.

Do not ship:

source maps unless explicitly required
development dependencies
test files
.env
secrets

Run as a non-root user.

Use a minimal production image.

66. Database Migration / Index Strategy

Mongoose does not give you the same migration semantics as relational systems.

Do not rely blindly on:

autoIndex=true

in production.

Create an explicit database initialization/index strategy.

Production index changes should be deliberate and observable.

67. API Contract

The frontend will consume this backend.

Therefore:

API contracts must be stable.

Do not randomly rename fields.

Do not change response structures without considering backwards compatibility.

Keep OpenAPI documentation synchronized with implementation.

68. Realtime Contract

Define realtime events centrally.

Example:

enum SongRealtimeEvent {
JOINED = 'song.joined',
LEFT = 'song.left',
UPDATED = 'song.updated',
CURSOR_UPDATED = 'song.cursor.updated',
PRESENCE_UPDATED = 'song.presence.updated',
}

Avoid magic event strings scattered through gateways.

69. Domain Events

Use typed event payloads.

Example:

SongCreatedEvent {
songId
workspaceId
createdBy
}

Events should contain identifiers and necessary metadata, not giant serialized domain objects.

70. Performance

Avoid:

N+1 queries

unbounded Mongo queries

large document responses

unnecessary population

loading entire workspaces

loading entire comment trees

Use:

projection
pagination
lean()
indexes
aggregation where appropriate
caching where justified

Do not optimize blindly.

Measure first.

71. API Design

Follow REST conventions.

Examples:

GET /workspaces
POST /workspaces

GET /songs/:songId
PATCH /songs/:songId
DELETE /songs/:songId

GET /songs/:songId/comments
POST /songs/:songId/comments

GET /songs/:songId/versions
POST /songs/:songId/versions
POST /songs/:songId/versions/:versionId/restore

Avoid RPC-style endpoints unless the operation genuinely represents a command.

72. Transactions and Side Effects

Never perform external side effects inside a database transaction when avoidable.

Bad:

Mongo transaction
↓
send email
↓
upload file

Prefer:

Database transaction
↓
commit
↓
publish event/job
↓
background worker performs side effect 73. Outbox Consideration

For important event delivery, design the architecture so an Outbox Pattern can be introduced.

Do not necessarily implement a complicated outbox system immediately unless required.

But avoid tightly coupling MongoDB writes and Redis/email side effects.

74. API Idempotency

Support:

Idempotency-Key

for mutation operations where duplicate requests can cause corruption.

Store:

key
userId
operation
requestHash
response
expiresAt

Do not blindly make every endpoint idempotent.

75. Caching

Cache only data where caching provides a clear benefit.

Potential candidates:

workspace metadata
user profile
permissions
public configuration

Never allow authorization decisions to become stale in a way that can cause security problems.

When membership/role changes:

invalidate relevant caches.

76. Authorization Architecture

Implement a centralized policy mechanism.

Example:

workspacePolicy.canRead(user, workspace)

workspacePolicy.canManageMembers(user, workspace)

songPolicy.canEdit(user, song)

commentPolicy.canDelete(user, comment)

Policies must be testable independently.

77. Resource Ownership

Every resource should have clear ownership semantics.

For example:

Workspace
ownerId

Song
workspaceId
createdBy

Comment
workspaceId
songId
authorId

Do not depend solely on frontend-provided relationships.

The backend is the source of truth.

78. Deletion Semantics

Define cascading behavior explicitly.

Example:

Deleting an album should NOT accidentally delete songs unless that is explicitly intended.

Deleting a workspace may require:

members
albums
songs
comments
versions
files
tasks
notifications
activity

Handle this deliberately.

Do not rely on MongoDB to cascade relationships automatically.

79. File Cleanup

When deleting a database record associated with a file:

Do not synchronously perform expensive storage cleanup inside the request.

Prefer:

delete database record
↓
publish cleanup job
↓
worker removes object from storage

Make cleanup jobs retryable.

80. Notification Architecture

Notifications should not block the main request.

Example:

Comment created
↓
MongoDB commit
↓
CommentCreatedEvent
↓
Notification job
↓
BullMQ
↓
Notification worker
↓
create notification
↓
optional realtime notification 81. Email Architecture

Create:

EmailService

with provider abstraction.

Development:

Mailpit

Production:

support an SMTP provider.

Emails:

verification
password reset
workspace invitation

Email sending must happen asynchronously.

82. Search Architecture

Create an abstraction:

SearchService

Initial implementation:

MongoSearchService

Later:

MeilisearchSearchService

or another search engine.

Do not expose the search implementation to controllers.

83. Realtime + REST Consistency

REST and realtime must not become two separate sources of truth.

MongoDB/business state remains authoritative for normal application data.

Realtime is a transport mechanism.

For collaborative lyrics:

Yjs document

becomes the authoritative collaborative state.

Derived representations such as plain text must be generated from that state.

84. Chords

Support inline chord metadata.

Example:

[C] Amazing [G] Grace

However, do not implement chord alignment logic inside the backend.

The backend should persist chord metadata/anchors.

Visual chord positioning belongs to the frontend editor.

The product specification explicitly identifies automatic chord alignment as a difficult collaborative-editor problem and recommends stable document anchors rather than raw string indexes.

85. Split Sheets

Implement co-writer credits.

Split sheet:

_id
songId
workspaceId
status
lockedAt
lockedBy
createdAt
updatedAt

Participants:

userId
percentage
confirmedAt

Requirements:

contributors must be workspace members
percentage must total exactly 100
contributors must confirm
once locked, percentages cannot be silently changed
locking must be timestamped
changes after locking require an explicit new version/revision

Export a simple PDF summary.

86. PDF Export

PDF generation should happen asynchronously.

Request:

POST /songs/:songId/split-sheet/export

Response should create a job.

Worker:

generate PDF
upload to storage
return signed download URL

Do not block the HTTP request while generating the PDF.

87. API Documentation

Create:

docs/
├── architecture.md
├── authentication.md
├── authorization.md
├── database.md
├── storage.md
├── queues.md
├── realtime.md
├── yjs.md
├── testing.md
├── deployment.md
└── api.md

Document important architectural decisions.

88. Architecture Decision Records

Create ADRs for major decisions.

At minimum:

ADR-001 Modular Monolith
ADR-002 MongoDB
ADR-003 JWT Authentication
ADR-004 Repository Architecture
ADR-005 Yjs Collaboration
ADR-006 Object Storage
ADR-007 BullMQ
ADR-008 Workspace Authorization

Each ADR should explain:

Context
Decision
Alternatives
Consequences 89. Code Quality

Strict TypeScript.

Do not use:

any

unless there is a documented unavoidable reason.

Avoid:

large services
god modules
god controllers
circular dependencies
static global state
hidden side effects
magic strings
magic numbers

Use dependency injection.

Use interfaces at meaningful architectural boundaries.

90. Circular Dependency Prevention

Modules must not create circular dependencies.

If:

Songs → Comments
Comments → Songs

becomes necessary, use:

domain events
application interfaces
shared abstractions

Do not immediately use forwardRef() as a solution.

forwardRef() can hide an architectural problem.

91. Dependency Direction

Prefer:

HTTP
↓
Application
↓
Domain

Infrastructure points inward through interfaces.

Domain must not depend on:

NestJS
Mongoose
Redis
Socket.IO
AWS

unless there is a compelling pragmatic reason.

92. Production Readiness Checklist

Before declaring the backend complete, verify:

Authentication

registration works

login works

refresh rotation works

logout works

password reset works

email verification works

token reuse detection works

Authorization

workspace isolation tested

role permissions tested

IDOR attempts tested

owner protection implemented

Database

indexes defined

indexes reviewed

transactions used where required

queries paginated

N+1 issues reviewed

API

/api/v1

Swagger

consistent errors

validation

pagination

stable response DTOs

Security

Helmet

CORS

rate limiting

secure JWT

Argon2

file validation

no secrets in logs

production configuration validated

Infrastructure

Docker

MongoDB

Redis

MinIO

Mailpit

graceful shutdown

health checks

Queues

retry strategy

backoff

idempotency

failed job handling

worker shutdown

Testing

unit tests

integration tests

E2E tests

authorization tests

authentication tests

file-upload tests

Observability

structured logs

request IDs

health checks

readiness checks

queue logging

database errors logged

93. Implementation Order

Do not randomly implement modules.

Use this sequence.

Phase 1 — Foundation

Implement:

NestJS bootstrap
configuration
logging
MongoDB
Redis
global validation
exception handling
Swagger
health checks
Docker
testing infrastructure
Phase 2 — Authentication

Implement:

Users
Auth
JWT
refresh tokens
email verification
password reset
authorization infrastructure
Phase 3 — Workspace

Implement:

Workspaces
Members
Invitations
Roles
Permissions
Workspace policies
Phase 4 — Content

Implement:

Albums
Songs
Lyrics
Comments
Phase 5 — Versioning

Implement:

Versions
restore
compare support
version metadata

The product specification explicitly defines manual version history as part of the MVP.

Phase 6 — Files

Implement:

Storage abstraction
MinIO
S3-compatible implementation
signed URLs
Audio Ideas
Phase 7 — Productivity

Implement:

Tasks
Notifications
Activity
Phase 8 — Background Processing

Implement:

BullMQ
email workers
notification workers
audio processing
cleanup
search indexing
PDF exports
Phase 9 — Split Sheets

Implement:

co-writers
percentage validation
confirmation
locking
PDF export
Phase 10 — Realtime

Implement:

Socket.IO
authentication
rooms
presence
cursor state
song collaboration

The specification deliberately places realtime after the MVP because it is a substantially more complex engineering problem.

Phase 11 — Yjs

Implement:

Y.Doc
Yjs persistence
Socket.IO transport
document synchronization
snapshots
Phase 12 — Production Hardening

Perform:

security audit
dependency audit
query analysis
load testing
memory profiling
queue testing
WebSocket testing
Docker hardening
CI/CD
backup strategy
logging review
observability review
API contract review 94. Coding Agent Behavior

You are an autonomous senior engineer.

Before modifying code:

Inspect the repository.
Understand the existing architecture.
Identify existing conventions.
Do not overwrite working code unnecessarily.
Identify dependencies and boundaries.
Implement the smallest coherent architectural change.
Run tests.
Run lint.
Run typecheck.
Build the application.
Fix errors.
Review the implementation.

Do not stop after generating files.

The implementation is only considered complete when it compiles and passes the relevant tests.

95. Do Not Generate Fake Implementations

Never create:

TODO
FIXME
throw new Error("Not implemented")
mock database logic
fake authentication
fake queues
fake storage
placeholder repositories

If something is intentionally deferred, document it explicitly.

Do not pretend a feature works when it does not.

96. Dependency Discipline

Before adding a dependency:

Determine whether NestJS or an existing dependency already provides the capability.
Determine whether the dependency is maintained.
Determine whether it is actually required.
Avoid duplicate libraries solving the same problem.

Do not install libraries simply because they are popular.

97. Backwards Compatibility

Treat API contracts as public contracts.

When changing:

DTOs
responses
events
database schemas

consider migration and compatibility.

Document breaking changes.

98. Final Definition of Done

The backend is complete only when:

npm/pnpm install works

development environment starts

Docker Compose starts

MongoDB connects

Redis connects

MinIO connects

Mailpit works

API starts

Swagger works

health checks work

authentication works

authorization works

workspace isolation works

songs work

lyrics work

comments work

versions work

files work

queues work

notifications work

tests pass

lint passes

typecheck passes

production build passes

Docker production build passes

The implementation should be clean enough that another senior engineer can clone the repository and understand the architecture without asking the original author.

Final Instruction

Do not optimize for the amount of code produced.

Optimize for:

Correctness
Security
Maintainability
Explicit boundaries
Testability
Developer experience
Production readiness
Future realtime collaboration

Verse should emerge from this implementation as a serious backend platform, not merely a collection of CRUD endpoints.
