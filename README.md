# Workorbit — Job Portal (RDBMS Package)

Full-stack Job Portal web application built with **React (Vite)**, **Node.js / Express**, **Prisma ORM**, and **MySQL**.

## Features

- **Authentication & Roles**: JWT-based registration and login with `APPLICANT` and `RECRUITER` roles and hashed passwords (`bcryptjs`).
- **Job Discovery**: Browse active jobs, search by keyword, and filter by category, location, and experience level.
- **Job Details & Application Flow**: View full job details and submit applications with a resume URL and cover letter (duplicate applications are prevented).
- **Applicant Dashboard**: Track application statuses (`PENDING`, `ACCEPTED`, `REJECTED`), filter by status, and withdraw pending applications.
- **Recruiter Dashboard**: Post new jobs, edit/close/reopen/delete posted jobs, view applicant details/cover letters/resumes, and accept or reject applications.
- **Profile & Theme**: Edit user profile/default resume URL and toggle between light and dark themes.

## Relational Database Schema (`server/prisma/schema.prisma`)

- `Profile` (`id`, `name`, `email`, `password`, `role`, `resumeUrls`, timestamps)
- `Job` (`id`, `title`, `company`, `category`, `location`, `level`, `description`, `isActive`, `postedById` -> `Profile.id`, timestamps)
- `Application` (`id`, `jobId` -> `Job.id`, `applicantId` -> `Profile.id`, `status`, `resumeUrl`, `coverLetter`, timestamps)

## Setup & Running Locally

### 1. Backend (`Workorbit/server`)

1. Ensure MySQL is running and create a database (e.g., `job-portal`).
2. Copy `.env.example` to `.env` and update `DATABASE_URL` and `JWT_SECRET`:
   ```bash
   cd server
   cp .env.example .env
   npm install
   npx prisma migrate deploy
   npm run seed
   npm run dev
   ```
   The API runs on `http://localhost:4000` by default.

   Seeded demo accounts (`server/prisma/seed.js`):
   - **Recruiter**: `recruiter@example.com` / `recruiter123`
   - **Applicant**: `applicant@example.com` / `applicant123`

### 2. Frontend (`Workorbit/client`)

```bash
cd client
npm install
npm run dev
```
The client runs on `http://localhost:5173`.
