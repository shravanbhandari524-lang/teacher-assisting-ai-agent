# TEACHER ASSIST AGENT (PRACTICE PROJECT)

Simple project to help teachers maanage student.

---

## TABLE OF CONTENT

- [About](#About)
- [Features](#Features)
- [Tech Stach](#tech-stack)
- [Getting Started](#getting-started)
- [Usage](#usage)
- [Project structure](#project-structure)
- [Api reference](#api-reference)
- [Environment Variables](#environment-variables)

## About

A pracrtice project to demonstrate a simple ai agent to manage student records , with insert accessing updating.

## Features

- Add a new student with marks (the agent checks the id isn't already taken)
- Look up a student by id
- Update a student's name or marks
- Chat with the agent in plain English from the command line
- No delete, by design
- zod validation on every route (both from and to)

## Tech Stack

| Part             | Technology        |
| ---------------- | ----------------- |
| Backend          | Node js , Express |
| Database         | Postgres          |
| LLM api provider | GROQ              |

## Getting started

### Prerequistes

- Node.js v18 or higher
- PostgreSQL installed in system and used locally
- Any API keys required (see [Environment Variables](#environment-variables))

### Installation

```bash
# 1. clone the repo from github
git clone https://github.com/shravanbhandari524-lang/teacher-assisting-ai-agent.git

# 2. Go into the teacher-assisting-ai-agent
cd teacher-assisting-ai-agent

# 3. Install dependencies
npm install

# 4. create ur env file
cp .env.example .env

# 5. (Optional) If u want a seed of students rows
npm run seed

# 6. start the project
npm run dev
```

### Database setup (postgres)

```sql
CREATE TABLE MARKS (
    ID BIGINT PRIMARY KEY,
    NAME TEXT NOT NULL,
    MATH INTEGER NOT NULL,
    SCIENCE INTEGER NOT NULL
);
```

## Usage

### Start the api server

```bash
npm run dev
```

### Start agent in command line

```bash
npm run startCLI
```

### Example

```text
Input:  update student 101 name to shravan
Output: Student 101 updated.
```

## Project Structure

```text
project/
.
├── agent.js #agent loop
├── commandline.js #command line setup
├── config
│   └── db.js #database connection configuration
├── controllers
│   ├── agent.schema.js # zod schema objects
│   ├── student.schema.js # zod schemas objects
│   ├── agent.controller.js #agent request handlers
│   └── student.controller.js #student request handlers
├── index.js #api
├── package.json
├── package-lock.json
├── README.MD
└── script.js
```

## Api reference

| Method | Endpoint | Description        |
| ------ | -------- | ------------------ |
| GET    | `/:id`   | Get a record by id |
| POST   | `/`      | Create a record    |
| PUT    | `/:id`   | Update a record    |

## Environment Variables

Create a `.env` file in the root folder:

```env
DB_HOST="url of the database"
DB_PORT="port where the db hosted"
DB_USER="db user name"
DB_NAME="db name"
DB_PASSWORD="your name"
GROQ_API_KEY="your groq api key"
```

Never commit your real `.env` file. Commit `.env.example` with fake values instead.
