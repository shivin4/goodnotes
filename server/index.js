const express = require("express");
const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "..", "data");
const PUBLIC_DIR = path.join(__dirname, "..", "public");
const NOTES_FILE = path.join(DATA_DIR, "notes.json");
const TODOS_FILE = path.join(DATA_DIR, "todos.json");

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
            title: "Welcome",
            body: "Lightweight GoodNotes — built for StackPilot on small VMs.",
            color: "sky",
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
        [{ id: randomUUID(), text: "Deploy on StackPilot", done: false }],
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
    title: (req.body.title || "").trim() || "Untitled",
    body: (req.body.body || "").trim(),
    color: req.body.color || "sky",
    updatedAt: new Date().toISOString(),
  };
  notes.unshift(note);
  writeJson(NOTES_FILE, notes);
  res.status(201).json(note);
});

app.put("/api/notes/:id", (req, res) => {
  const notes = readJson(NOTES_FILE);
  const i = notes.findIndex((n) => n.id === req.params.id);
  if (i === -1) return res.status(404).json({ error: "Not found" });
  notes[i] = {
    ...notes[i],
    title: (req.body.title ?? notes[i].title).trim(),
    body: (req.body.body ?? notes[i].body).trim(),
    color: req.body.color ?? notes[i].color,
    updatedAt: new Date().toISOString(),
  };
  writeJson(NOTES_FILE, notes);
  res.json(notes[i]);
});

app.delete("/api/notes/:id", (req, res) => {
  writeJson(
    NOTES_FILE,
    readJson(NOTES_FILE).filter((n) => n.id !== req.params.id)
  );
  res.status(204).end();
});

app.get("/api/todos", (_, res) => res.json(readJson(TODOS_FILE)));

app.post("/api/todos", (req, res) => {
  const todos = readJson(TODOS_FILE);
  const todo = {
    id: randomUUID(),
    text: (req.body.text || "").trim() || "Task",
    done: false,
  };
  todos.unshift(todo);
  writeJson(TODOS_FILE, todos);
  res.status(201).json(todo);
});

app.patch("/api/todos/:id", (req, res) => {
  const todos = readJson(TODOS_FILE);
  const i = todos.findIndex((t) => t.id === req.params.id);
  if (i === -1) return res.status(404).json({ error: "Not found" });
  if (typeof req.body.done === "boolean") todos[i].done = req.body.done;
  writeJson(TODOS_FILE, todos);
  res.json(todos[i]);
});

app.delete("/api/todos/:id", (req, res) => {
  writeJson(
    TODOS_FILE,
    readJson(TODOS_FILE).filter((t) => t.id !== req.params.id)
  );
  res.status(204).end();
});

app.use(express.static(PUBLIC_DIR));
app.get("*", (_, res) => res.sendFile(path.join(PUBLIC_DIR, "index.html")));

app.listen(PORT, "0.0.0.0", () =>
  console.log(`GoodNotes on http://0.0.0.0:${PORT}`)
);
