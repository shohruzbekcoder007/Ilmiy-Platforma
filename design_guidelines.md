# Academic Publishing Platform - Design Guidelines

## Design Approach
**System**: Material Design with productivity focus (Google Scholar, ResearchGate influence)
**Rationale**: Academic publishing requires trust, clarity, and efficient information processing. Material Design provides proven patterns for complex workflows while maintaining professional credibility.

## Typography System

**Font Families**:
- Primary: Inter (body text, UI elements) - via Google Fonts
- Headings: Merriweather (article titles, section headers) - scholarly feel
- Monospace: JetBrains Mono (DOI, metadata display)

**Hierarchy**:
- Article Titles: text-3xl md:text-4xl font-bold (Merriweather)
- Dashboard Headers: text-2xl md:text-3xl font-semibold (Inter)
- Section Titles: text-xl font-semibold
- Body Text: text-base leading-relaxed
- Metadata/Labels: text-sm font-medium text-gray-600
- Captions: text-xs

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, and 8 consistently
- Component padding: p-4 or p-6
- Section spacing: gap-6 or gap-8
- Page margins: px-4 md:px-6 lg:px-8
- Card spacing: space-y-4

**Container Strategy**:
- Main content: max-w-7xl mx-auto (dashboards, listings)
- Article reader: max-w-4xl mx-auto (optimal reading width)
- Forms: max-w-2xl mx-auto
- Full-width tables: w-full with horizontal scroll on mobile

## Component Library

### Navigation
**Top Bar**: Fixed header with logo left, main nav center, user menu right. Height h-16, shadow-sm, bg-white, border-b
**Sidebar** (Dashboards): w-64 fixed left, collapsible on mobile, containing role-specific navigation with icons (Heroicons)

### Cards
**Article Card**: Elevated (shadow-md), rounded-lg, p-6, with clear visual hierarchy:
- Title (font-bold)
- Authors (text-sm)
- Abstract preview (text-gray-600, line-clamp-3)
- Status badge (top-right)
- Metadata row (bottom: date, category, stats)

**Review Card**: Similar structure with rating indicators, progress bars for deadline tracking

### Forms
**Multi-Step Forms** (Article Submission): 
- Stepper at top showing progress (circles connected by lines)
- Each step in dedicated card
- Navigation buttons bottom-right
- Auto-save indicator top-right

**Input Fields**: Consistent spacing (space-y-4), labels above inputs (font-medium text-sm), helper text below (text-xs text-gray-500)

### Tables
**Article Management Tables**:
- Striped rows for readability (even:bg-gray-50)
- Sortable headers with caret icons
- Status badges in color-coded pills
- Action buttons right-aligned
- Sticky header on scroll

### Status System
**Badge Components**: Rounded-full px-3 py-1 text-xs font-semibold
- Different background shades for each status
- Icons paired with text (e.g., clock for "Under Review")

### Document Viewer
**PDF Viewer Layout**: 
- Left: document viewer (flex-1)
- Right sidebar (w-80): metadata, citation tools, download
- Toolbar above viewer: zoom, navigation controls
- Full-screen mode option

### Dashboard Layout
**Three-Column Grid** (desktop):
- Left sidebar: navigation (w-64)
- Center: main content area (flex-1, min-w-0)
- Right panel (w-80): notifications, quick stats (collapsible)

**Mobile**: Stack to single column, bottom navigation

### Notifications
**In-App**: Slide-in panel from right, max-w-md, with dismiss and mark-read actions
**Toast Notifications**: Top-right, auto-dismiss after 5s

## Specific Page Patterns

### Homepage (Public)
**Hero Section**: h-[70vh], centered content:
- Platform title (text-5xl font-bold Merriweather)
- Tagline (text-xl text-gray-600)
- Search bar (max-w-2xl, prominent)
- Key stats row (publications, researchers, institutions)

**Browse Section**: 3-column grid (lg:grid-cols-3) of category cards with article counts

**Recent Publications**: Article cards in 2-column layout, pagination at bottom

### Author Dashboard
**Stats Row**: 4-column grid showing: Total Articles, Under Review, Published, Citations
**Main Area**: Tabbed interface (My Articles, Submissions in Progress, Drafts)
**Article List**: Sortable table with inline status updates

### Reviewer Dashboard
**Priority Queue**: Articles requiring review in order of deadline urgency
**Review Form**: Multi-section form with rating sliders, text areas for detailed feedback, recommendation radio buttons

### Editor Dashboard
**Workflow Kanban**: Columns for each status, draggable article cards
**Batch Actions**: Checkbox selection with bulk assign/approve capabilities

## Icons
**Library**: Heroicons (outline for navigation, solid for status indicators)
- Document icons for articles
- User icons for authors/reviewers
- Chart icons for analytics
- Calendar for deadlines

## Images
**Hero Image**: Abstract academic imagery (books, research, collaboration) - full-width background with overlay gradient for text readability
**Empty States**: Illustration-style images for "No articles yet" states
**User Avatars**: Circular, fallback to initials with distinct background colors

**Implementation Note**: Hero section buttons use backdrop-blur-sm and bg-white/20 for glass-morphism effect