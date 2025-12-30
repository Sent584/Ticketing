# DISHA Intelligent Ticketing & Support Management Module

## Overview
An enterprise-ready Intelligent Ticketing System for DISHA (Digital Intelligence System for IITH Advancement). The system features AI-assisted ticket classification, role-based assignment, Kanban-driven resolution, and complete auditability.

## Features

### Screen 1: Intelligent Ticket Creation & Tracking
- **AI-Based Classification**: Automatically classifies tickets as:
  - Type: Issue or Query
  - Category: Technical or Functional
- **Smart Routing**:
  - Technical tickets → DISHA Support Executive
  - Functional tickets → HR Support Executive
- **Ticket History Panel**: View all submitted tickets with status tracking

### Screen 2: Role-Based Kanban Resolution Board
- **6 Column Workflow**: New → In Progress → Hold → Resolved → Closed → Invalid
- **Drag & Drop**: Move tickets between stages
- **Mandatory Comments**: Required for every status change
- **Role-Based Filtering**: Filter by DISHA Support or HR Support

### Screen 3: Ticket Detail View
- **Ticket Overview**: ID, status, priority, classification
- **Activity Timeline**: Complete history of all actions
- **Communication Thread**: Comments with internal notes support
- **Status Management**: Change status with mandatory comments

## Tech Stack
- **Frontend**: React 19, Tailwind CSS, Shadcn/UI
- **State Management**: React Context API
- **Drag & Drop**: @dnd-kit
- **Animations**: Framer Motion
- **Routing**: React Router v7

## Mock Data
The application uses mock data for demonstration purposes. No backend API integration - all data is stored in React Context.

## Design System
- Professional blue primary color (#2563EB)
- Google-like minimal UI
- Semantic status colors for different ticket states
- Responsive design (mobile-first)

## Routes
- `/` - Dashboard with stats and recent tickets
- `/create` - Ticket creation page with My Tickets tab
- `/kanban` - Kanban board for all tickets
- `/kanban?role=DISHA Support Executive` - Filtered technical tickets
- `/kanban?role=HR Support Executive` - Filtered HR tickets
- `/ticket/:id` - Ticket detail view
