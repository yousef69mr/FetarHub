# FetarHub — Source of Truth (SOT)

Version: 1.0
Status: Production Architecture
Owner: Core Engineering
Last Updated: 2026

## 1. Vision

FetarHub is a real-time collaborative order management system that allows users to:
- Create food orders (one-time or authenticated)
- Share orders via Link or QR
- Collaboratively edit orders
- Control granular permissions (view / edit / reorder)
- Support anonymous and authenticated workflows
- Maintain secure production-grade access control

The system is designed to scale from MVP to enterprise SaaS.

## 2. Core Principles
- **Security First** — Never trust frontend.
- **Centralized Permission Engine** — No scattered logic.
- **Real-Time Collaboration** — WebSocket-driven updates.
- **Extensible Architecture** — Future-ready for RBAC.
- **Token-Based Sharing** — Secure, expirable access.
- **Optimistic UI with Server Truth** — React Query cache model.

## 3. Tech Stack
| Layer | Technology |
| :--- | :--- |
| Framework | Next.js 16 (App Router) |
| State | React Query (TanStack Query) |
| Realtime | WebSockets (Socket.io or native WS) |
| DB | PostgreSQL |
| ORM | Prisma |
| Auth | Session-based + Anonymous tokens |
| Cache (future scale) | Redis |
| Deployment | Vercel / Docker |

## 4. High-Level Architecture
Client (React)  
   ↓  
React Query Cache  
   ↓  
Next.js API Routes  
   ↓  
Permission Middleware  
   ↓  
Permission Engine  
   ↓  
Database (Prisma)  
   ↓  
WebSocket Server (Event Sync)

## 5. Core Domain Model
### 5.1 Order
```typescript
Order {
  id: string
  title: string
  status: "draft" | "submitted" | "locked"
  ownerId: string?          // authenticated owner
  ownerAnonToken: string?   // anonymous owner
  shareMode: "private" | "view" | "edit" | "public"
  createdAt: Date
  updatedAt: Date
}
```

### 5.2 OrderItem
```typescript
OrderItem {
  id: string
  orderId: string
  name: string
  quantity: number
  notes: string?
  createdBy: string?
  createdAt: Date
}
```

### 5.3 OrderPermission
```typescript
OrderPermission {
  id: string
  orderId: string
  userId: string?
  email: string?
  permission: "view" | "edit" | "reorder"
  createdAt: Date
}
```

### 5.4 ShareToken
```typescript
ShareToken {
  id: string
  orderId: string
  token: string (unique)
  permission: "view" | "edit"
  expiresAt: Date?
  maxUses: number?
  usageCount: number
  createdAt: Date
}
```

## 6. Permission System
### 6.1 Supported Actions
```typescript
type PermissionAction =
  | "order:view"
  | "order:edit"
  | "order:delete"
  | "order:reorder"
  | "order:share"
```

### 6.2 Permission Evaluation Priority
1. Owner (authenticated)
2. Anonymous owner token
3. Explicit user permission
4. Share token permission
5. Public share mode
6. Deny

## 7. Folder Structure
```
/app          # App Router (Pages & API)
/components   # Shared UI Components
/features     # Domain-driven feature sets (auth, orders, items, etc.)
/lib          # Infrastructure & Shared logic (db, permissions, auth)
/server       # Server-only logic (socket, redis, logger)
/types        # Shared TypeScript types
/hooks        # Reusable React hooks
/config       # Global environment & project configs
/public       # Static assets
/prisma       # DB Schema & Migrations
```

## 8. Definition of Done
Project is considered production-ready when:
- All routes use permission middleware
- Anonymous flow works end-to-end
- Share tokens enforce expiration
- Real-time sync works across multiple clients
- Audit logs record edits
- Order locking prevents mutation
- Reorder creates new draft order
- Security testing completed
