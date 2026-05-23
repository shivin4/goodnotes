const COLORS = {
  sky: "#38bdf8",
  amber: "#fbbf24",
  rose: "#fb7185",
  violet: "#a78bfa",
};

let notes = [];
let todos = [];
let activeId = null;
let color = "sky";

const $ = (id) => document.getElementById(id);

function apiBase() {
  const parts = window.location.pathname.split("/").filter(Boolean);
  if (parts[0] === "apps" && parts[1]) {
    return `/apps/${parts[1]}/api`;
  }
  return "/api";
}

async function api(path, opts) {
  const r = await fetch(apiBase() + path, {
    headers: { "Content-Type": "application/json" },
    ...opts,
  });
  if (r.status === 204) return null;
  if (!r.ok) throw new Error(`API error ${r.status}`);
  return r.json();
}

function renderColors() {
  $("colorPick").innerHTML = Object.keys(COLORS)
    .map(
      (c) =>
        `<button type="button" class="color-btn ${c === color ? "on" : ""}" data-c="${c}" style="background:${COLORS[c]}" aria-label="${c}"></button>`
    )
    .join("");
  $("colorPick").querySelectorAll(".color-btn").forEach((btn) => {
    btn.onclick = () => {
      color = btn.dataset.c;
      renderColors();
    };
  });
}

function renderNotes() {
  $("noteCount").textContent = `${notes.length} notes`;
  const list = $("notesList");
  if (!notes.length) {
    list.innerHTML = '<li class="empty">No notes yet</li>';
    return;
  }
  list.innerHTML = notes
    .map(
      (n) =>
        `<li class="${n.id === activeId ? "active" : ""}" data-id="${n.id}">
          <strong>${esc(n.title)}</strong>
          ${esc((n.body || "").slice(0, 80))}
          <small>${new Date(n.updatedAt).toLocaleString()}</small>
        </li>`
    )
    .join("");
  list.querySelectorAll("li[data-id]").forEach((li) => {
    li.onclick = () => selectNote(li.dataset.id);
  });
}

function renderTodos() {
  const done = todos.filter((t) => t.done).length;
  $("todoCount").textContent = `${done}/${todos.length} tasks done`;
  const list = $("todoList");
  if (!todos.length) {
    list.innerHTML = '<li class="empty">No tasks</li>';
    return;
  }
  list.innerHTML = todos
    .map(
      (t) =>
        `<li class="${t.done ? "done" : ""}">
          <input type="checkbox" ${t.done ? "checked" : ""} data-id="${t.id}" />
          <span>${esc(t.text)}</span>
          <button type="button" class="x" data-del="${t.id}">×</button>
        </li>`
    )
    .join("");
  list.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.onchange = async () => {
      await api(`/todos/${cb.dataset.id}`, {
        method: "PATCH",
        body: JSON.stringify({ done: cb.checked }),
      });
      await load();
    };
  });
  list.querySelectorAll("[data-del]").forEach((btn) => {
    btn.onclick = async () => {
      await api(`/todos/${btn.dataset.del}`, { method: "DELETE" });
      await load();
    };
  });
}

function esc(s) {
  const d = document.createElement("div");
  d.textContent = s;
  return d.innerHTML;
}

function selectNote(id) {
  activeId = id;
  const n = notes.find((x) => x.id === id);
  if (!n) return;
  $("noteTitle").value = n.title;
  $("noteBody").value = n.body;
  color = n.color || "sky";
  $("delNote").hidden = false;
  renderColors();
  renderNotes();
}

function clearEditor() {
  activeId = null;
  $("noteTitle").value = "";
  $("noteBody").value = "";
  color = "sky";
  $("delNote").hidden = true;
  renderColors();
  renderNotes();
}

async function load() {
  try {
    [notes, todos] = await Promise.all([api("/notes"), api("/todos")]);
    if (!Array.isArray(notes)) notes = [];
    if (!Array.isArray(todos)) todos = [];
  } catch {
    notes = [];
    todos = [];
    $("noteCount").textContent = "API offline";
    $("todoCount").textContent = "check deploy";
    renderNotes();
    renderTodos();
    return;
  }
  if (!activeId && notes[0]) selectNote(notes[0].id);
  renderNotes();
  renderTodos();
}

$("saveNote").onclick = async () => {
  const body = {
    title: $("noteTitle").value,
    body: $("noteBody").value,
    color,
  };
  if (activeId) await api(`/notes/${activeId}`, { method: "PUT", body: JSON.stringify(body) });
  else {
    const n = await api("/notes", { method: "POST", body: JSON.stringify(body) });
    activeId = n.id;
    $("delNote").hidden = false;
  }
  await load();
};

$("newNote").onclick = clearEditor;
$("delNote").onclick = async () => {
  if (!activeId) return;
  await api(`/notes/${activeId}`, { method: "DELETE" });
  clearEditor();
  await load();
};

$("todoForm").onsubmit = async (e) => {
  e.preventDefault();
  const text = $("todoInput").value.trim();
  if (!text) return;
  await api("/todos", { method: "POST", body: JSON.stringify({ text }) });
  $("todoInput").value = "";
  await load();
};

renderColors();
load();
