const API_BASE = "/tasks";

const taskList = document.getElementById("task-list");
const form = document.getElementById("task-form");
const titleInput = document.getElementById("task-title");
const statusEl = document.getElementById("status");
const loadingEl = document.getElementById("loading");
const filterButtons = document.querySelectorAll(".filter");

let currentFilter = "all";

async function toJsonOrThrow(res) {
  let payload;
  try {
    payload = await res.json();
  } catch {
    throw new Error("Server returned an invalid response");
  }

  if (!res.ok) {
    throw new Error(payload.message || "Request failed");
  }

  return payload;
}

function setLoading(isLoading) {
  loadingEl.classList.toggle("hidden", !isLoading);
}

function setStatus(message, type = "error") {
  if (!message) {
    statusEl.textContent = "";
    statusEl.classList.add("hidden");
    return;
  }

  statusEl.textContent = message;
  statusEl.className = `status ${type}`;
}

function getTaskId(task) {
  return task.id || task._id;
}

function taskItemTemplate(task) {
  const li = document.createElement("li");
  li.className = `task${task.completed ? " completed" : ""}`;
  const taskId = getTaskId(task);

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = task.completed;
  checkbox.addEventListener("change", () => toggleTask(taskId, checkbox.checked));

  const title = document.createElement("span");
  title.className = task.completed ? "completed" : "";
  title.textContent = task.title;

  const meta = document.createElement("small");
  const date = new Date(task.createdAt);
  meta.textContent = `Created ${date.toLocaleString()}`;

  const editBtn = document.createElement("button");
  editBtn.className = "ghost";
  editBtn.textContent = "Edit";
  editBtn.addEventListener("click", () => editTaskTitle(task));

  const delBtn = document.createElement("button");
  delBtn.className = "danger";
  delBtn.textContent = "Delete";
  delBtn.addEventListener("click", () => deleteTask(taskId));

  const left = document.createElement("div");
  left.className = "left";
  left.appendChild(checkbox);
  left.appendChild(title);

  const right = document.createElement("div");
  right.className = "right";
  right.appendChild(editBtn);
  right.appendChild(delBtn);

  const topRow = document.createElement("div");
  topRow.className = "row";
  topRow.appendChild(left);
  topRow.appendChild(right);

  li.appendChild(topRow);
  li.appendChild(meta);

  return li;
}

async function fetchTasks() {
  setLoading(true);
  setStatus("");
  try {
    const query = currentFilter === "all" ? "" : `?status=${currentFilter}`;
    const res = await fetch(`${API_BASE}${query}`);
    const data = await toJsonOrThrow(res);

    renderTasks(data.data);
  } catch (err) {
    setStatus(err.message);
  } finally {
    setLoading(false);
  }
}

function renderTasks(tasks) {
  taskList.innerHTML = "";

  if (!tasks.length) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "No tasks yet";
    taskList.appendChild(empty);
    return;
  }

  tasks.forEach((task) => {
    taskList.appendChild(taskItemTemplate(task));
  });
}

async function addTask(title) {
  setStatus("");
  try {
    const res = await fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    await toJsonOrThrow(res);

    titleInput.value = "";
    setStatus("Task added", "success");
    await fetchTasks();
  } catch (err) {
    setStatus(err.message);
  }
}

async function toggleTask(id, completed) {
  setStatus("");
  try {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed }),
    });
    await toJsonOrThrow(res);

    await fetchTasks();
  } catch (err) {
    setStatus(err.message);
  }
}

async function deleteTask(id) {
  if (!id) {
    setStatus("Task id missing. Please refresh and try again.");
    return;
  }

  setStatus("");
  try {
    const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
    await toJsonOrThrow(res);

    setStatus("Task deleted", "success");
    await fetchTasks();
  } catch (err) {
    setStatus(err.message);
  }
}

async function editTaskTitle(task) {
  const taskId = getTaskId(task);
  if (!taskId) {
    setStatus("Task id missing. Please refresh and try again.");
    return;
  }

  const nextTitle = prompt("Edit task title", task.title);
  if (nextTitle === null) return;
  if (!nextTitle.trim()) {
    setStatus("Title cannot be empty");
    return;
  }

  setStatus("");
  try {
    const res = await fetch(`${API_BASE}/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: nextTitle.trim() }),
    });
    await toJsonOrThrow(res);

    setStatus("Task updated", "success");
    await fetchTasks();
  } catch (err) {
    setStatus(err.message);
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  if (!title) {
    setStatus("Please enter a task title");
    return;
  }
  addTask(title);
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    fetchTasks();
  });
});

fetchTasks();
