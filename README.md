# GoodNotes

A modern **notes + todo** web app with a polished UI. Built to demo deploy on [StackPilot](https://github.com/shivin4/StackPilot).

## Features

- Create, edit, delete color-coded notes
- Todo list with checkboxes and progress
- REST API + React frontend
- Docker-ready for PaaS deploy

## Run locally

```bash
npm install
cd client && npm install && cd ..
npm run build
npm start
```

Open http://localhost:3000

## Deploy on StackPilot

1. Open StackPilot dashboard
2. New project → repo: `https://github.com/shivin4/goodnotes.git`
3. Deploy → open live URL `/apps/<id>/`

## Tech

- **Backend:** Node.js, Express
- **Frontend:** React, Vite
- **Storage:** JSON files (`data/`)

## API

- `GET/POST /api/notes`
- `PUT/DELETE /api/notes/:id`
- `GET/POST /api/todos`
- `PATCH/DELETE /api/todos/:id`
