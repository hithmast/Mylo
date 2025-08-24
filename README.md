# Mylo Email Manager

## Overview
Mylo is a modern email management platform built with React, Express, and Drizzle ORM. It features template management, organization support, user authentication, and a rich UI powered by Radix UI and Tailwind CSS.

## Features
- Email template creation and management
- Organization and user management
- Signature and contact management
- Audit logs
- Responsive dashboard UI
- Modern hooks and state management

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS, Radix UI
- **Backend:** Express, Drizzle ORM
- **Database:** (Drizzle ORM compatible)
- **Other:** React Query, Zod, Passport.js

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- npm

### Installation
Clone the repository and install dependencies:
```bash
git clone <repo-url>
cd Mylo
npm install
```

### Development
Start the development server:
```bash
npm run dev
```
This will start the backend and frontend. Visit the local URL shown in the terminal.

### Build & Production
To build the app:
```bash
npm run build
```
To start in production mode:
```bash
npm start
```

## Project Structure
```
client/      # Frontend React app
server/      # Express backend
shared/      # Shared types and utilities
```

## Scripts
- `npm run dev` - Start development server
- `npm run build` - Build frontend and backend
- `npm start` - Start production server

## License
MIT