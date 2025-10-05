# ProductivityHub - Replit Project

## Overview
ProductivityHub is a comprehensive task and habit tracking application built with React, TypeScript, Vite, and shadcn-ui. It helps users track daily goals, build consistent habits, and analyze their productivity over time.

## Current State
- Fully functional productivity tracking application
- Frontend-only application (no backend)
- Uses localStorage for data persistence
- Successfully running on Replit environment

## Project Architecture

### Technology Stack
- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite 5
- **UI Components**: shadcn-ui (Radix UI primitives)
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **State Management**: TanStack Query (React Query)
- **Data Storage**: Browser localStorage
- **Charts**: Recharts
- **Date Handling**: date-fns

### Project Structure
```
src/
├── components/
│   ├── ui/              # shadcn-ui components
│   ├── AnalyticsChart.tsx
│   ├── DailyNotes.tsx
│   ├── DataBackup.tsx
│   ├── StatsPanel.tsx
│   ├── StreakCalendar.tsx
│   ├── TaskManager.tsx
│   └── YearlyCalendar.tsx  # LeetCode-style yearly heatmap
├── pages/
│   ├── Index.tsx        # Main dashboard
│   ├── Analytics.tsx    # Analytics page with yearly calendar
│   └── NotFound.tsx
├── hooks/
├── lib/
└── App.tsx
```

### Features
1. **Task Management**
   - Create, edit, and delete tasks
   - Categorize tasks (Fitness, Learning, Wellness)
   - Set priorities (High, Medium, Low)
   - Drag-and-drop reordering
   - Filter by category and priority
   - **Task journals**: Add personal notes/reflections to individual tasks
   - **Retroactive completion**: Date picker allows marking tasks as complete on any past date

2. **Progress Tracking**
   - Streak tracking (current and best)
   - Calendar view with progress visualization
   - Daily completion percentage
   - Task history
   - **Historical view**: Click any calendar date to see tasks, journals, and completion status
   - **LeetCode-style yearly calendar**: Heatmap visualization with multi-year navigation

3. **Journaling**
   - **Task journals**: Write notes specific to each task
   - **Daily journals**: Add reflections for each day
   - View all journals through the calendar interface
   - Persistent storage in localStorage

4. **Analytics**
   - **LeetCode-style yearly calendar**: 10px squares, vertical weeks (Sun-Sat), month labels on top, green color scheme
   - **Multi-year navigation**: Navigate backwards through 5+ years of progress history
   - **Category-based filtering**: Filter all analytics by task category
   - Completion rate trends
   - Category breakdown charts
   - Weekly progress overview
   - Real-time updates when tasks are completed

5. **Data Management**
   - Export all data to JSON
   - Import data from backup files
   - All data stored locally in browser

## Replit Configuration

### Development Setup
- **Port**: 5000 (configured for Replit)
- **Host**: 0.0.0.0 (allows external access)
- **Dev Server**: Vite with HMR enabled
- **Workflow**: "Start application" runs `npm run dev`

### Deployment
- **Type**: Autoscale (static site)
- **Build**: `npm run build`
- **Start**: `npm run preview`

### Environment Variables
None required - all data stored locally in browser.

## Recent Changes
- 2025-10-04: Color system and statistics improvements
  - **Unified green gradient**: Both monthly and yearly calendars now use consistent light-to-dark green gradient (0% → 100%)
    - 0%: muted gray
    - <25%: light green
    - <50%: medium-light green
    - <75%: medium green
    - <100%: darker green
    - 100%: darkest green (perfect day)
  - **Category-wise statistics**: New comprehensive CategoryStats component showing:
    - Total days with tasks per category
    - Perfect days (100% completion) per category
    - Average daily completion percentage per category
    - Total tasks completed and overall completion rate per category
    - Real-time updates when tasks change
    - Supports time period filtering (7, 14, 30, 90 days, or custom range)
  - **Fixed streak calculation logic**: Corrected monthly calendar streak calculation to start from today instead of end of month, ensuring accurate current streak display
  - **Streak system confirmed**: 100% completion = perfect day = contributes 1 to streak count

- 2025-10-04: Redesigned yearly calendar with traditional layout and interactive features
  - **Traditional calendar layout**: Replaced vertical LeetCode-style with standard horizontal monthly calendar:
    - 12 mini-calendars displayed in responsive grid (4 columns on desktop)
    - Each month shows proper calendar alignment starting from day 1
    - Month names positioned at the top of each mini-calendar
    - Days properly aligned with correct weekdays (S M T W T F S)
    - Green color scheme with "Less" to "More" gradient legend
  - **Smart year navigation**: Limited to years with actual task data (no infinite backward navigation)
    - Automatically detects earliest year with data
    - Previous year button disabled when reaching earliest data
    - Next year button disabled when reaching current year
  - **Interactive dialog on click**: Clicking any date opens detailed view showing:
    - All tasks for that date with completion checkboxes
    - Task journals displayed under each task
    - Daily journal section for overall day reflections
    - Edit mode to add/delete tasks and edit journals
    - Completion percentage and stats
  - **Real-time updates**: Calendar automatically refreshes when tasks are modified through the dialog
  - **Category-based analytics filtering**: Added filter dropdown to view analytics by specific task category

- 2025-10-04: Added journal functionality
  - **Task journals**: Each task can now have personal notes/reflections (accessible via book icon button)
  - **Calendar dialog enhancement**: Clicking calendar dates now shows:
    - All tasks for that date with completion status
    - Task journals displayed under each task
    - Daily journal section for overall day reflections
  - Daily journal integrates with existing DailyNotes component storage
  - All journal data persists in localStorage with tasks
  
- 2025-10-04: Initial Replit import and configuration
  - Updated vite.config.ts for Replit environment (port 5000, host 0.0.0.0, allowedHosts for .replit.dev)
  - Configured workflow for automatic startup
  - Set up deployment configuration
  - Verified application functionality

## Data Persistence
The application uses browser localStorage for all data:
- Tasks and their metadata (including task journals)
- Daily journals (notes-<date> format)
- User preferences
- Progress history
- Streak information

**Important**: Users should regularly export their data using the built-in backup feature, as localStorage data can be lost if browser cache is cleared.

## Development Notes
- No backend server required
- No database setup needed
- All dependencies managed through npm
- Uses bun as package manager (but npm also works)

## User Preferences
- None documented yet

## Maintenance
- Dependencies are locked to specific versions
- Regular backups recommended for users
- Annual dependency updates suggested
- No breaking changes expected for 5+ years
