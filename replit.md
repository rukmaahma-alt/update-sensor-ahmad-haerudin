# HeartBeat Monitor - Patient Monitoring Dashboard

## Overview

A real-time patient heart rate monitoring dashboard built for healthcare IoT applications. The system allows medical staff to register patients, view live vital signs with animated charts, and monitor patient status from a central dashboard. The application features a dark medical-themed UI inspired by professional healthcare dashboards like Epic and Philips IntelliVue.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side router)
- **State Management**: TanStack React Query for server state caching and synchronization
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom dark medical theme (CSS variables for theming)
- **Charts**: Recharts for real-time heart rate visualization, Chart.js for patient monitor page
- **Forms**: React Hook Form with Zod validation via @hookform/resolvers

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ES modules
- **API Design**: RESTful JSON API with typed route definitions in shared/routes.ts
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Build Tool**: Vite for frontend, esbuild for server bundling

### Data Storage
- **Database**: PostgreSQL (configured via DATABASE_URL environment variable)
- **Schema**: Drizzle schema definitions in shared/schema.ts
- **Migrations**: Drizzle Kit for database migrations (drizzle-kit push)

### Project Structure
```
├── client/           # React frontend application
│   └── src/
│       ├── components/   # UI components including shadcn/ui
│       ├── hooks/        # Custom React hooks (use-patients, use-toast)
│       ├── pages/        # Route pages (Dashboard, PatientMonitor)
│       └── lib/          # Utilities and query client
├── server/           # Express backend
│   ├── routes.ts     # API route handlers
│   ├── storage.ts    # Database access layer
│   └── db.ts         # Database connection
├── shared/           # Shared types and schemas
│   ├── schema.ts     # Drizzle database schema
│   └── routes.ts     # API route type definitions
└── migrations/       # Database migrations
```

### Key Design Patterns
- **Storage Pattern**: DatabaseStorage class implements IStorage interface for database operations, enabling easy testing/swapping
- **Shared Types**: Schema and route definitions shared between frontend and backend for type safety
- **API Type Safety**: Zod schemas validate both input and output, shared across client and server

## External Dependencies

### Database
- **PostgreSQL**: Primary data store, connection via DATABASE_URL environment variable
- **Drizzle ORM**: Type-safe database queries and schema management

### UI/Charting
- **Radix UI**: Accessible component primitives (dialogs, dropdowns, forms, etc.)
- **Recharts**: Real-time line charts for heart rate monitoring
- **Chart.js**: Additional charting for patient monitor page
- **Lucide React**: Icon library

### Development Tools
- **Vite**: Frontend dev server with HMR and production builds
- **Replit Plugins**: Runtime error overlay, cartographer, dev banner for Replit environment
- **tsx**: TypeScript execution for development server

### Fonts
- **Google Fonts**: Outfit (display), Inter (body text) loaded via CDN