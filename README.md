# AI Chat & Subscription Service (TypeScript + Prisma + Express)

## Overview

This project implements a **mock AI chat service** with **subscription bundles** using **TypeScript**, **Express**, and **PostgreSQL (via Prisma)**. It follows **Clean Architecture** and **Domain-Driven Design (DDD)** principles.

The project is split into two main modules:

### 1. AI Chat Module

* Accepts a user question via a REST API.
* Returns a **mocked AI response**.
* Tracks **monthly usage per user** (3 free messages per month).
* Supports multiple **subscription bundles** (Basic, Pro, Enterprise).
* Deducts usage from the **latest remaining quota**.
* Automatically resets free quota on the 1st of each month.
* Throws structured errors if the user exceeds their quota.

### 2. Subscription Bundle Module

* Allows users to create subscription bundles with **tier**, **billing cycle**, and **auto-renew** options.
* Each subscription includes max messages, price, start/end date, renewal date.
* Simulates billing logic:

  * Auto-renews subscriptions if enabled.
  * Marks subscription inactive on random payment failure.
* Supports subscription cancellation (ends current billing cycle, prevents renewal, preserves usage history).

## Architecture

* **Clean Architecture / DDD style**:

  * `domain/entities` - core entities
  * `services` - business logic
  * `repositories` - database interactions
  * `controllers` - Express route handlers
* Modules are **independent**:

  * `chat/`
  * `subscriptions/`
* **TypeScript-first** implementation.
* Configured **ESLint** and **Prettier** for consistent code style.
* Background jobs implemented using `node-cron` for:

  * Resetting free monthly quota
  * Auto-renewing subscriptions

## Getting Started

### Prerequisites

* Node.js >= 18
* PostgreSQL (local or Docker)
* npm (or yarn)

### Installation

```bash
git clone <repo-url>
cd ai-chat-subscriptions
npm install
```

### Environment Variables

Copy the example env file:

```bash
cp .env.example .env
```

Then edit `.env` and set your PostgreSQL connection URL:

```
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/aichatdb?schema=public
PORT=4000
```

### Database Setup

```bash
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
```

### Running the Server

```bash
npm run dev
```

Server runs on the port specified in `.env` (default 4000).

### API Endpoints

#### Chat Module

* **POST** `/chat/ask`

  * Headers: `x-user-id` (or body `userId`)
  * Body:

  ```json
  {
    "userId": "<USER_ID>",
    "question": "What is AI?"
  }
  ```

  * Response:

  ```json
  {
    "answer": "Mocked answer to: What is AI?",
    "from": "free|Basic|Pro|Enterprise",
    "tokens": 42
  }
  ```

#### Subscription Module

* **POST** `/subscriptions`

  * Create a subscription
  * Body:

  ```json
  {
    "userId": "<USER_ID>",
    "type": "Basic|Pro|Enterprise",
    "billingCycle": "monthly|yearly",
    "autoRenew": true
  }
  ```
* **POST** `/subscriptions/:id/cancel`

  * Cancel a subscription

### Testing Scenarios

1. Send up to 3 free chat messages per month.
2. Exceed free quota → should get a structured error.
3. Create Basic, Pro, Enterprise subscription bundles.
4. Use chat messages → deducts from subscription quota.
5. Cancel subscription → prevents renewal, preserves history.
6. Simulate auto-renewal and payment failure with cron jobs.
7. Reset free quota manually by calling the reset job.

### Development Notes

* **Prisma Client** used for DB access.
* **Node-cron** for scheduled jobs.
* Mocked AI responses simulate delay (700–1500ms).
* Error handling via `AppError` class.
* Code formatted with ESLint + Prettier.

### Running Prisma Studio

```bash
npx prisma studio
```

* Visualize your database, users, subscriptions, and chat messages.

---

This project is ready for local development and testing. Use the provided Postman/Thunder Client to test all scenarios.
