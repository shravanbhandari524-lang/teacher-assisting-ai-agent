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

# About

A pracrtice project to demonstrate a simple ai agent to manage student records , with insert accessing updating.

## Features

- Student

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

## Usage

### Start the api server

```bash
npm run dev
```

### Start agent in command line

```bash
npm run startCLI
```

## Project Structure

```text
project/
├── config/          # database and app config
├── controllers/     # request handlers
├── routes/          # route definitions
├── agent.js         # main logic
├── .env.example     # sample environment variables
└── README.md
```
