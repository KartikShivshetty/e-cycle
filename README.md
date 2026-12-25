# 🌿 E-Cycle — AI-Powered E-Waste Management System

> **“Give electronics a responsible second life.”**

[![SDG 11](https://img.shields.io/badge/UN%20SDG-11%20Sustainable%20Cities-F59E0B)](https://sdgs.un.org/goals/goal11)
[![SDG 12](https://img.shields.io/badge/UN%20SDG-12%20Responsible%20Consumption-10B981)](https://sdgs.un.org/goals/goal12)
[![Next.js 14](https://img.shields.io/badge/Next.js-14.2%20App%20Router-black)](https://nextjs.org)
[![Express.js](https://img.shields.io/badge/Express.js-4.19-lightgrey)](https://expressjs.com)
[![MySQL 8.0](https://img.shields.io/badge/MySQL-8.0%20Relational-blue)](https://www.mysql.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6)](https://www.typescriptlang.org)

E-Cycle is a full-stack e-waste management platform developed as a **College Major Project**. It connects urban households with verified local e-waste recyclers, provides structured disposal safety recommendations, manages doorstep pickups and facility drop-offs, and tracks real physical environmental impact metrics.

---

## 📑 Table of Contents

1. [Problem Statement](#-problem-statement)
2. [Project Objectives & SDG Alignment](#-project-objectives--sdg-alignment)
3. [Technology Stack](#-technology-stack)
4. [System Architecture](#-system-architecture)
5. [Database Design & ER Model](#-database-design--er-model)
6. [Core Workflow & Key Features](#-core-workflow--key-features)
7. [Design System (Eco Minimal + Apple-Inspired)](#-design-system-eco-minimal--apple-inspired)
8. [Demonstration Credentials](#-demonstration-credentials)
9. [Local Setup & Installation Instructions](#-local-setup--installation-instructions)
10. [AI Integration Architecture (Future Roadmap)](#-ai-integration-architecture-future-roadmap)
11. [Transparent Compliance Disclosures](#-transparent-compliance-disclosures)

---

## 🎯 Problem Statement

> *“AI-Powered E-Waste Management System: Connects users with verified recyclers and helps classify electronic waste for responsible disposal.”*

Electronic waste is the world's fastest-growing municipal waste stream. Most consumer electronics end up either burned in open pits or dumped in urban landfills, causing severe toxic lead, mercury, and flame-retardant contamination. Citizens lack clear guidance on how to safely dispose of swollen batteries or extract data before recycling, while local recyclers lack structured digital logistics channels.

---

## 🌍 Project Objectives & SDG Alignment

| SDG Target | E-Cycle Platform Implementation |
| :--- | :--- |
| **SDG 11: Sustainable Cities & Communities** *(Target 11.6: Municipal Waste)* | Reduces open dumping and informal wire incineration across urban Bengaluru districts by organizing scheduled doorstep pickups and designated drop-off collection kiosks. |
| **SDG 12: Responsible Consumption & Production** *(Target 12.4 & 12.5: Chemical & Resource Recovery)* | Routes repairable devices to refurbishment collectives for schools and channels unrecoverable scrap to certified dismantlers for secondary raw material recovery (copper, aluminum, and precious traces). |

---

## 💻 Technology Stack

### Frontend Application (`/frontend`)
- **Framework**: Next.js 14.2 (App Router, Server Components & Client Hydration)
- **Language**: TypeScript 5.5
- **Styling**: Tailwind CSS 3.4 (Custom Eco Minimal + Apple Design System)
- **Component Tooling**: Lucide React
- **Analytics Visualization**: Recharts 2.12
- **Port**: `http://localhost:3000`

### Backend REST API (`/backend`)
- **Runtime**: Node.js v24 + Express.js 4.19
- **Architecture**: Modular layered architecture (Controllers, Middleware, Services, Repositories, Utils)
- **Authentication**: `express-session` with `express-mysql-session` (Secure, HTTP-only, SameSite cookies) + `bcryptjs` password hashing
- **File Handling**: Multer (Strict MIME validation for JPEG/PNG/WebP, 5MB file size limit)
- **Port**: `http://localhost:5000` (`/api/*`)
- **Health Check**: `http://localhost:5000/api/health`

### Database (`/database`)
- **RDBMS**: MySQL Server 8.0 (`ecycle_db`)
- **Client**: `mysql2/promise` connection pooling
- **Design**: 14 normalized relational tables with foreign keys, cascading constraints, unique compound indexes, and ACID transaction isolation.

---

## 🏗️ System Architecture

```
                                  +---------------------------------------+
                                  |   E-Cycle Next.js Frontend (Port 3000)|
                                  |   Eco Minimal + Apple Design System   |
                                  +-------------------+-------------------+
                                                      |
                                           REST API (Cookie Auth)
                                                      |
                                  +-------------------v-------------------+
                                  |   E-Cycle Express API (Port 5000)     |
                                  |   Modular Layered Services            |
                                  +---------+---------+---------+---------+
                                            |         |         |
                  +-------------------------+         |         +-------------------------+
                  |                                   |                                   |
                  v                                   v                                   v
+-----------------------------------+ +-------------------------------+ +---------------------------------+
| Recommendation Engine             | | Auth & Session Management     | | Future AI Vision Classifier     |
| (Category & condition rules,      | | (MySQL session store,         | | (Decoupled IAIClassification    |
| lithium battery safety protocols) | | bcrypt password hashing)      | | Service contract for v2.0)      |
+-----------------------------------+ +-------------------------------+ +---------------------------------+
                  |                                   |                                   |
                  +-----------------------------------+-----------------------------------+
                                                      |
                                          mysql2 Connection Pool
                                                      |
                                  +-------------------v-------------------+
                                  |   MySQL 8.0 Database (ecycle_db)      |
                                  |   14 Relational Tables & Records      |
                                  +---------------------------------------+
```

---

## 🗄️ Database Design & ER Model

Database: `ecycle_db`

```
 [users] 1 ──── 1 [user_profiles]
   │
   ├────── 1 ──── 1 [recycler_profiles] 1 ──── N [recycler_categories] ──── N:1 [waste_categories]
   │                      │
   ├────── 1 ──── N [waste_items] 1 ──── N:1 [waste_categories]
   │                      │
   │                      │ 1
   │                      │
   │                      └─── N [disposal_requests] 1 ──── 1 [recycling_records]
   │                                     │
   ├─────────────────────────────────────┴────── 1 ──── 1 [reward_transactions]
   │
   ├────── 1 ──── N [notifications]
   ├────── 1 ──── N [complaints]
   └────── 1 ──── N [user_achievements] ──── N:1 [achievements]
```

### Table Inventory:
1. `users`: Core authentication, username, bcrypt password hash, role (`user`, `recycler`, `admin`), active flag.
2. `user_profiles`: Full name, phone, address, Bengaluru locality, PIN code.
3. `recycler_profiles`: Business name, contact person, phone, email, recycler type, pickup/drop-off flags, account status.
4. `waste_categories`: 7 canonical categories with UI icons.
5. `recycler_categories`: Many-to-many relationship linking recyclers to accepted waste categories.
6. `waste_items`: User-submitted electronic hardware, description, quantity, condition, image path.
7. `disposal_requests`: Pickup/Drop-off request linking user, recycler, and item with strict workflow status enum.
8. `recycling_records`: **Physical verified records logged by recycler** with actual scale weight (kg) and processing notes.
9. `reward_transactions`: Point ledger granting 50 points **only upon completed recycling records** (Unique constraint prevents duplicate awards).
10. `achievements`: Definition of 5 sustainability badges.
11. `user_achievements`: Earned badges unlocked by users.
12. `notifications`: In-app persistent activity feed.
13. `complaints`: User grievances with status tracking (`Open`, `Under Review`, `Resolved`, `Rejected`).
14. `sessions`: Server-side session store managed by `express-mysql-session`.

---

## 🔄 Core Workflow & Key Features

### 1. Classification & Precautionary Safety Engine
- Users select an e-waste category from 7 standard types or upload a device photograph.
- The backend **Recommendation Engine** dynamically outputs safety handling instructions, battery thermal runaway precautions, and data-erasure advice.
- Condition types: *Working*, *Repairable*, *Dead/Damaged*, or *Broken Parts*.

### 2. Recycler Discovery & Filtering
- Search through verified Bengaluru recycler listings by locality (*Indiranagar*, *Jayanagar*, *Whitefield*, *Vijayanagar*, *Malleshwaram*, *Electronic City*).
- Filter by Recycler Type:
  - *Authorized recycling companies*
  - *Local collection centres*
  - *Electronic repair and refurbishment*
  - *NGOs & e-waste collection drives*
- Filter by Doorstep Pickup and Facility Drop-Off availability.

### 3. Accountable Disposal Request Management
Strict backend status state-machine transitions:
```
[Pending] ──> [Accepted] ──> [Scheduled] ──> [Collected] ──> [Received] ──> [Processing] ──> [Completed]
    │              │
    v              v
[Rejected]    [Cancelled]
```
- **Strict Rule**: Users cannot mark their own items as recycled.
- **Physical Verification**: Recycler must input the physical scale weight in kg and processing notes before setting status to `Completed`.

### 4. Environmental Impact Analytics
- Live calculations tracking **Total Recycled Weight in kg**, **Items Diverted**, and **CO₂e Offset**.
- **Important Distinction**: Maintains separate counts for *Submitted*, *Collected*, *Received*, and *Physically Recycled*.
- Interactive category-wise and logistics charts rendered with Recharts.

### 5. Gamified Reward & Badge System
- Users earn **50 EcoPoints** only when their request reaches `Completed` status with recorded weight.
- Badges unlock automatically:
  1. *First Recycler* (First completed disposal)
  2. *Responsible Citizen* (3+ completed diversions)
  3. *E-Waste Champion* (250+ points)
  4. *Sustainability Enthusiast* (Hazardous component diversion)
  5. *Recycling Regular* (Recurring e-waste steward)

---

## 🎨 Design System (Eco Minimal + Apple-Inspired)

The interface follows an **Eco Minimal + Apple-inspired** visual language designed for clarity, trust, and restraint:

| Token | Value | Role |
| :--- | :--- | :--- |
| **Primary Background** | `#F7F8F4` | Calming natural off-white canvas |
| **Main Surface** | `#FFFFFF` | Crisp elevated content cards |
| **Primary Forest Green** | `#285B43` | Brand identity, primary CTAs, active highlights |
| **Secondary Muted Green** | `#8DAA91` | Secondary actions and soft badges |
| **Subtle Green Tint** | `#EAF1E9` | Light tags, icon containers, active pill navs |
| **Primary Text** | `#1C2420` | High-contrast readable typography |
| **Secondary Muted Text** | `#737B75` | Captions, timestamps, secondary labels |
| **Borders** | `#E4E8E2` | Thin, restrained borders replacing heavy shadows |

---

## 🔑 Demonstration Credentials

All seeded demonstration accounts use the password: **`Password123!`**

| Role | Username | Password | Locality / Details |
| :--- | :--- | :--- | :--- |
| **Citizen User** | `arjun_sharma` | `Password123!` | Indiranagar, Bengaluru (Has active & completed requests) |
| **Citizen User** | `kavya_nair` | `Password123!` | Jayanagar, Bengaluru |
| **Citizen User** | `rohit_verma` | `Password123!` | Whitefield, Bengaluru |
| **Recycler** | `eco_recyclers_blr` | `Password123!` | EcoRecycle Solutions (Authorized recycling company, Whitefield) |
| **Recycler** | `green_tech_solutions` | `Password123!` | GreenTech Hub (Local collection centre, Jayanagar) |
| **Recycler** | `bengaluru_refurb_hub` | `Password123!` | Refurb & Repair Collective (Indiranagar) |
| **Administrator** | `admin_priya` | `Password123!` | Priya Sunder (E-Cycle System Governance) |

*(One-click demo buttons are also integrated on the `/login` page for fast review demonstrations!)*

---

## 🚀 Local Setup & Installation Instructions

### Prerequisites
- Node.js v18+ (tested on Node v24)
- npm v9+
- MySQL Server 8.0+ running on port `3306`

### Step 1: Clone or Navigate to Project
```bash
cd C:\E-Cycle
```

### Step 2: Database Initialization
Ensure your MySQL server is running, then run:
```bash
# Using the automated batch script:
init-db.bat

# OR manually via MySQL CLI:
mysql --host=127.0.0.1 --port=3306 --user=root --password=1234 -e "source database/schema.sql;"
mysql --host=127.0.0.1 --port=3306 --user=root --password=1234 -e "source database/seed.sql;"
```

### Step 3: Install Dependencies
```bash
# Backend dependencies
cd C:\E-Cycle\backend
npm install

# Frontend dependencies
cd C:\E-Cycle\frontend
npm install
```

### Step 4: Run the Application

#### Option A: Quick Windows Launchers
Double click:
1. `start-backend.bat` (Starts Express API on `http://localhost:5000`)
2. `start-frontend.bat` (Starts Next.js on `http://localhost:3000`)

#### Option B: Terminal Commands
In Terminal 1 (Backend):
```bash
cd C:\E-Cycle\backend
npm run start
```

In Terminal 2 (Frontend):
```bash
cd C:\E-Cycle\frontend
npm run start
```

Open your browser to: **`http://localhost:3000`**

---

## 🤖 AI Integration Architecture (Future Roadmap)

In accordance with academic review integrity, **the current MVP strictly relies on manual classification and does not generate fake AI inferences**.

However, the architecture has been intentionally engineered with a decoupled service contract in `backend/src/services/aiClassification.interface.ts`:

```typescript
export interface IAIClassificationService {
  classifyWasteImage(input: AIImageClassificationInput): Promise<AIClassificationResult>;
}
```

### Planned v2.0 AI Vision Inference Pipeline:
1. **Image Validation**: User uploads device photograph; image dimensions, brightness, and MIME type are verified.
2. **Vision Model Inference**: Handled via locally hosted vision models (e.g. YOLOv8-Waste or fine-tuned LLaVA-1.6).
3. **Hardware Classification**: Predicts electronic device class (e.g. Lithium battery, PCB, CRT TV) with confidence score ($0.0 - 1.0$).
4. **Hazard & Chemical Flagging**: Flags potential risks (swollen pouch, mercury backlights, leaded glass).
5. **Mandatory User Confirmation**: User reviews and confirms or corrects predicted category before final request creation.

---

## 🛡️ Transparent Compliance Disclosures

- **Recycler Verification**: For the initial pilot, formal ISO/pollution control board certificate verification is not implemented. All recyclers carry transparent status tags: *Registered Recycler*, *Active Listing*, *Profile Submitted*, or *Verification Not Implemented*.
- **Environmental Formulas**: Carbon offset calculations are documented estimates based on US EPA WARM factors ($1.44\text{ kg CO}_2\text{e}/\text{kg}$ e-waste). Physical weights represent actual scale readings.
- **Safety**: The system does not provide DIY dismantling instructions for hazardous components (batteries, microwave magnetrons, CRT tubes).

---

Developed for **College Major Project Review** • E-CYCLE: Identify. Connect. Recycle.
