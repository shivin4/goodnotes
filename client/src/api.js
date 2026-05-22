const API = "/api";

export async function getNotes() {
  const r = await fetch(`${API}/notes`);
  return r.json();
}

export async function createNote(data) {
  const r = await fetch(`${API}/notes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return r.json();
}

export async function updateNote(id, data) {
  const r = await fetch(`${API}/notes/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return r.json();
}

export async function deleteNote(id) {
  await fetch(`${API}/notes/${id}`, { method: "DELETE" });
}

export async function getTodos() {
  const r = await fetch(`${API}/todos`);
  return r.json();
}

export async function createTodo(text) {
  const r = await fetch(`${API}/todos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  return r.json();
}

export async function toggleTodo(id, done) {
  const r = await fetch(`${API}/todos/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ done }),
  });
  return r.json();
}

export async function deleteTodo(id) {
  await fetch(`${API}/todos/${id}`, { method: "DELETE" });
}
