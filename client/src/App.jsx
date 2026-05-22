import { useEffect, useState } from "react";
import * as api from "./api";

const COLORS = ["amber", "sky", "rose", "violet"];

export default function App() {
  const [notes, setNotes] = useState([]);
  const [todos, setTodos] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [color, setColor] = useState("sky");
  const [todoText, setTodoText] = useState("");

  const active = notes.find((n) => n.id === activeId);

  useEffect(() => {
    refresh();
  }, []);

  useEffect(() => {
    if (active) {
      setTitle(active.title);
      setBody(active.body);
      setColor(active.color);
    }
  }, [activeId]);

  async function refresh() {
    const [n, t] = await Promise.all([api.getNotes(), api.getTodos()]);
    setNotes(n);
    setTodos(t);
    if (!activeId && n.length) setActiveId(n[0].id);
  }

  async function saveNote() {
    if (activeId) {
      await api.updateNote(activeId, { title, body, color });
    } else {
      const created = await api.createNote({ title, body, color });
      setActiveId(created.id);
    }
    await refresh();
  }

  async function newNote() {
    setActiveId(null);
    setTitle("");
    setBody("");
    setColor("sky");
  }

  async function removeNote() {
    if (!activeId) return;
    await api.deleteNote(activeId);
    setActiveId(null);
    setTitle("");
    setBody("");
    await refresh();
  }

  async function addTodo(e) {
    e.preventDefault();
    if (!todoText.trim()) return;
    await api.createTodo(todoText);
    setTodoText("");
    await refresh();
  }

  const doneCount = todos.filter((t) => t.done).length;

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1 className="logo">GoodNotes</h1>
          <p className="subtitle">Beautiful notes & tasks — deployable on StackPilot</p>
        </div>
        <div className="stats">
          <div className="stat">
            <strong>{notes.length}</strong>
            <span>Notes</span>
          </div>
          <div className="stat">
            <strong>{doneCount}/{todos.length}</strong>
            <span>Tasks done</span>
          </div>
        </div>
      </header>

      <div className="grid">
        <section className="panel">
          <h2>Notes</h2>
          <div className="form-row">
            <input
              placeholder="Note title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <textarea
              placeholder="Write your note..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
            <div className="color-pick">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`color-dot ${color === c ? "active" : ""}`}
                  style={{
                    background:
                      c === "amber"
                        ? "#fbbf24"
                        : c === "sky"
                          ? "#38bdf8"
                          : c === "rose"
                            ? "#fb7185"
                            : "#a78bfa",
                  }}
                  onClick={() => setColor(c)}
                  aria-label={c}
                />
              ))}
            </div>
            <div className="actions">
              <button type="button" className="btn btn-primary" onClick={saveNote}>
                {activeId ? "Save changes" : "Create note"}
              </button>
              <button type="button" className="btn btn-ghost" onClick={newNote}>
                New
              </button>
              {activeId && (
                <button type="button" className="btn btn-danger" onClick={removeNote}>
                  Delete
                </button>
              )}
            </div>
          </div>
          <div className="notes-list">
            {notes.length === 0 && <p className="empty">No notes yet — create one above.</p>}
            {notes.map((n) => (
              <article
                key={n.id}
                className={`note-card ${n.color} ${n.id === activeId ? "active" : ""}`}
                onClick={() => setActiveId(n.id)}
              >
                <h3>{n.title}</h3>
                <p>{n.body.slice(0, 120) || "Empty note"}</p>
                <div className="note-meta">
                  {new Date(n.updatedAt).toLocaleString()}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>Tasks</h2>
          <form className="todo-input" onSubmit={addTodo}>
            <input
              placeholder="Add a task..."
              value={todoText}
              onChange={(e) => setTodoText(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              Add
            </button>
          </form>
          <ul className="todos">
            {todos.length === 0 && <li className="empty">All clear — add a task.</li>}
            {todos.map((t) => (
              <li key={t.id} className={`todo-item ${t.done ? "done" : ""}`}>
                <input
                  type="checkbox"
                  className="todo-check"
                  checked={t.done}
                  onChange={() => api.toggleTodo(t.id, !t.done).then(refresh)}
                />
                <span className="todo-text">{t.text}</span>
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ padding: "0.35rem 0.5rem", fontSize: "0.8rem" }}
                  onClick={() => api.deleteTodo(t.id).then(refresh)}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <p className="footer">GoodNotes · Node + React · Ready for Docker & StackPilot</p>
    </div>
  );
}
