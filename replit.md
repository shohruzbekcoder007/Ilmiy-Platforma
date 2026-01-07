# Ilmiy Maqolalar Nashr Qilish Platformasi

## Overview

This is a full-stack academic publishing platform in Uzbek language for managing scholarly article submissions, peer reviews, and publications. The platform supports multiple user roles including authors, reviewers, editors, and administrators, with a complete workflow for article submission, review assignment, and publication management.

The application is built with a React frontend and Express.js backend, using PostgreSQL for data persistence and Replit Auth for authentication.

## Recent Changes (January 2026)
- Implemented multi-step article submission form (4 steps: Article Info, Authors, File Upload, Review)
- Added server-side search and filtering for articles (title, abstract, category, sort options)
- Seeded 8 academic categories and 4 sample published articles with Uzbek content
- Fixed database query enrichment using Drizzle's `inArray` operator
- Configured queryClient with returnNull on 401 to support public browsing
- Added Material Design styling with scholarly aesthetic

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, using Vite as the build tool
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack React Query for server state management
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens for academic/scholarly aesthetic
- **Typography**: Inter (body), Merriweather (headings), JetBrains Mono (metadata/DOI)

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Pattern**: RESTful API endpoints under `/api/*` prefix
- **File Uploads**: Multer for handling PDF/DOC/DOCX uploads (10MB limit)
- **Session Management**: express-session with PostgreSQL-backed session store

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Key Tables**:
  - `users` and `sessions` - Authentication (required for Replit Auth)
  - `userProfiles` - Role-based user extensions (author, reviewer, editor, admin)
  - `articles` - Main article submissions with status workflow
  - `articleAuthors` - Many-to-many relationship for article authors
  - `categories` - Article categorization
  - `reviews` - Peer review data with ratings and recommendations
  - `notifications` - User notification system

### Authentication
- **Provider**: Replit Auth via OpenID Connect
- **Implementation**: Located in `server/replit_integrations/auth/`
- **Session Storage**: PostgreSQL-backed sessions table
- **Protected Routes**: Use `isAuthenticated` middleware for API protection

### Article Status Workflow
Articles progress through these states:
1. `submitted` - Initial submission
2. `under_review` - Assigned to reviewers
3. `revision_required` - Needs author revisions
4. `accepted` - Approved for publication
5. `rejected` - Not accepted
6. `published` - Publicly available

### Project Structure
```
client/src/           # React frontend
  components/         # Reusable UI components
  pages/              # Route-level page components
  hooks/              # Custom React hooks
  lib/                # Utilities and query client
server/               # Express backend
  replit_integrations/auth/  # Authentication system
  routes.ts           # API route definitions
  storage.ts          # Database access layer
shared/               # Shared types and schema
  schema.ts           # Drizzle ORM table definitions
  models/auth.ts      # Auth-related models
```

## External Dependencies

### Database
- PostgreSQL database (provisioned via Replit)
- Connection via `DATABASE_URL` environment variable
- Drizzle ORM for type-safe database operations

### Authentication
- Replit Auth (OpenID Connect)
- Requires `ISSUER_URL`, `REPL_ID`, and `SESSION_SECRET` environment variables

### File Storage
- Local file system storage in `./uploads` directory
- Supports PDF, DOC, DOCX formats up to 10MB

### Third-Party Libraries
- `react-pdf` - PDF viewing capability
- `date-fns` - Date formatting
- `zod` - Schema validation
- `lucide-react` - Icon library
- `wouter` - Lightweight routing

### Development Tools
- Vite for frontend bundling and HMR
- esbuild for production server bundling
- TypeScript for type safety across the stack