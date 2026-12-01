# Workorbit — Job Portal

A full-stack Job Portal web application built with React (Vite), Node.js, Express, Prisma ORM, and MySQL.

## Tech Stack

- **Frontend:** React, Vite, React Router, Axios
- **Backend:** Node.js, Express, JWT, bcryptjs
- **Database:** MySQL with Prisma ORM

## Setup

### Backend (`server`)
```bash
cd server
cp .env.example .env
npm install
npx prisma migrate deploy
npm run seed
npm run dev
```
Update `server/.env` with your MySQL `DATABASE_URL` and `JWT_SECRET`.

### Frontend (`client`)
```bash
cd client
npm install
npm run dev
```
