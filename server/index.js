const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "..", "data");
const NOTES_FILE = path.join(DATA_DIR, "notes.json");
const TODOS_FILE = path.join(DATA_DIR, "todos.json");

app.use(cors());
app.use(express.json());

function ensureData() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(NOTES_FILE)) {
    fs.writeFileSync(
      NOTES_FILE,
      JSON.stringify(
        [
          {
            id: randomUUID(),
            title: "Welcome to GoodNotes",
            body: "Capture ideas, meeting notes, and study points in one place.",
            color: "amber",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
        null,
        2
      )
    );
  }
  if (!fs.existsSync(TODOS_FILE)) {
    fs.writeFileSync(
      TODOS_FILE,
      JSON.stringify(
        [
          {
            id: randomUUID(),
            text: "Deploy this app on StackPilot",
            done: false,
            createdAt: new Date().toISOString(),
          },
          {
            id: randomUUID(),
            text: "Add custom domain (optional)",
            done: false,
            createdAt: new Date().toISOString(),
          },
        ],
        null,
        2
      )
    );
  }
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function writeJson(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

ensureData();

app.get("/api/health", (_, res) => res.json({ status: "ok", app: "goodnotes" }));

app.get("/api/notes", (_, res) => res.json(readJson(NOTES_FILE)));

app.post("/api/notes", (req, res) => {
  const notes = readJson(NOTES_FILE);
  const note = {
    id: randomUUID(),
    title: req.body.title?.trim() || "Untitled",
    body: req.body.body?.trim() || "",
    color: req.body.color || "sky",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  notes.unshift(note);
  writeJson(NOTES_FILE, notes);
  res.status(201).json(note);
});

app.put("/api/notes/:id", (req, res) => {
  const notes = readJson(NOTES_FILE);
  const idx = notes.findIndex((n) => n.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });
  notes[idx] = {
    ...notes[idx],
    title: req.body.title?.trim() ?? notes[idx].title,
    body: req.body.body?.trim() ?? notes[idx].body,
    color: req.body.color ?? notes[idx].color,
    updatedAt: new Date().toISOString(),
  };
  writeJson(NOTES_FILE, notes);
  res.json(notes[idx]);
});

app.delete("/api/notes/:id", (req, res) => {
  const notes = readJson(NOTES_FILE).filter((n) => n.id !== req.params.id);
  writeJson(NOTES_FILE, notes);
  res.status(204).end();
});

app.get("/api/todos", (_, res) => res.json(readJson(TODOS_FILE)));

app.post("/api/todos", (req, res) => {
  const todos = readJson(TODOS_FILE);
  const todo = {
    id: randomUUID(),
    text: req.body.text?.trim() || "New task",
    done: false,
    createdAt: new Date().toISOString(),
  };
  todos.unshift(todo);
  writeJson(TODOS_FILE, todos);
  res.status(201).json(todo);
});

app.patch("/api/todos/:id", (req, res) => {
  const todos = readJson(TODOS_FILE);
  const idx = todos.findIndex((t) => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });
  if (typeof req.body.done === "boolean") todos[idx].done = req.body.done;
  if (req.body.text) todos[idx].text = req.body.text.trim();
  writeJson(TODOS_FILE, todos);
  res.json(todos[idx]);
});

app.delete("/api/todos/:id", (req, res) => {
  const todos = readJson(TODOS_FILE).filter((t) => t.id !== req.params.id);
  writeJson(TODOS_FILE, todos);
  res.status(204).end();
});

const dist = path.join(__dirname, "..", "client", "dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get("*", (_, res) => res.sendFile(path.join(dist, "index.html")));
}

app.listen(PORT, () => console.log(`GoodNotes running on port ${PORT}`));
