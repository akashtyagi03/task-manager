import { useState, useEffect, useCallback } from "react";

const API_BASE = "http://localhost:3001";

const api = {
  getTasks: () => fetch(`${API_BASE}/tasks`).then((r) => r.json()),
  createTask: (title) =>
    fetch(`${API_BASE}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    }).then((r) => r.json()),
  updateTask: (id, patch) =>
    fetch(`${API_BASE}/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    }).then((r) => r.json()),
  deleteTask: (id) =>
    fetch(`${API_BASE}/tasks/${id}`, { method: "DELETE" }).then((r) => r.json()),
};

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [input, setInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [inputError, setInputError] = useState("");
  const [filter, setFilter] = useState("all"); // all | active | completed
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState("");

  const loadTasks = useCallback(async () => {
    try {
      setError(null);
      const res = await api.getTasks();
      if (res.success) setTasks(res.data);
      else throw new Error(res.error);
    } catch (e) {
      setError("Could not connect to the server. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const handleAdd = async () => {
    if (!input.trim()) { setInputError("Task title cannot be empty."); return; }
    setInputError("");
    setSubmitting(true);
    try {
      const res = await api.createTask(input.trim());
      if (res.success) {
        setTasks((prev) => [...prev, res.data]);
        setInput("");
      } else {
        setInputError(res.error);
      }
    } catch {
      setInputError("Failed to add task. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (task) => {
    const original = tasks;
    setTasks((prev) => prev.map((t) => t.id === task.id ? { ...t, completed: !t.completed } : t));
    try {
      const res = await api.updateTask(task.id, { completed: !task.completed });
      if (!res.success) setTasks(original);
    } catch {
      setTasks(original);
    }
  };

  const handleDelete = async (id) => {
    const original = tasks;
    setTasks((prev) => prev.filter((t) => t.id !== id));
    try {
      const res = await api.deleteTask(id);
      if (!res.success) setTasks(original);
    } catch {
      setTasks(original);
    }
  };

  const startEdit = (task) => { setEditingId(task.id); setEditValue(task.title); };
  const cancelEdit = () => { setEditingId(null); setEditValue(""); };

  const saveEdit = async (id) => {
    if (!editValue.trim()) return;
    const original = tasks;
    setTasks((prev) => prev.map((t) => t.id === id ? { ...t, title: editValue.trim() } : t));
    setEditingId(null);
    try {
      const res = await api.updateTask(id, { title: editValue.trim() });
      if (!res.success) setTasks(original);
    } catch {
      setTasks(original);
    }
  };

  const filtered = tasks.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const completedCount = tasks.filter((t) => t.completed).length;
  const progress = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Header */}
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>Task Manager</h1>
            <p style={styles.subtitle}>
              {tasks.length === 0 ? "No tasks yet" : `${completedCount} of ${tasks.length} completed`}
            </p>
          </div>
          {tasks.length > 0 && (
            <div style={styles.progressRing}>
              <svg width="56" height="56" viewBox="0 0 56 56">
                <circle cx="28" cy="28" r="22" fill="none" stroke="#e5e7eb" strokeWidth="5" />
                <circle
                  cx="28" cy="28" r="22" fill="none"
                  stroke="#6366f1" strokeWidth="5"
                  strokeDasharray={`${2 * Math.PI * 22}`}
                  strokeDashoffset={`${2 * Math.PI * 22 * (1 - progress / 100)}`}
                  strokeLinecap="round"
                  transform="rotate(-90 28 28)"
                  style={{ transition: "stroke-dashoffset 0.5s ease" }}
                />
              </svg>
              <span style={styles.progressLabel}>{progress}%</span>
            </div>
          )}
        </div>

        {/* Add Task Input */}
        <div style={styles.inputRow}>
          <input
            style={{ ...styles.input, ...(inputError ? styles.inputErr : {}) }}
            placeholder="Add a new task..."
            value={input}
            onChange={(e) => { setInput(e.target.value); setInputError(""); }}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            disabled={submitting}
          />
          <button style={{ ...styles.btn, opacity: submitting ? 0.6 : 1 }} onClick={handleAdd} disabled={submitting}>
            {submitting ? "Adding…" : "+ Add"}
          </button>
        </div>
        {inputError && <p style={styles.errText}>{inputError}</p>}

        {/* Filter Tabs */}
        <div style={styles.tabs}>
          {["all", "active", "completed"].map((f) => (
            <button
              key={f}
              style={{ ...styles.tab, ...(filter === f ? styles.tabActive : {}) }}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
              <span style={styles.tabCount}>
                {f === "all" ? tasks.length : f === "active" ? tasks.length - completedCount : completedCount}
              </span>
            </button>
          ))}
        </div>

        {/* Task List */}
        <div style={styles.list}>
          {loading && <p style={styles.stateMsg}>Loading tasks…</p>}
          {error && <p style={{ ...styles.stateMsg, color: "#ef4444" }}>{error}</p>}
          {!loading && !error && filtered.length === 0 && (
            <p style={styles.stateMsg}>{filter === "all" ? "No tasks yet. Add one above!" : `No ${filter} tasks.`}</p>
          )}
          {filtered.map((task) => (
            <div key={task.id} style={{ ...styles.taskRow, opacity: task.completed ? 0.65 : 1 }}>
              {/* Checkbox */}
              <button style={styles.check} onClick={() => handleToggle(task)} title="Toggle complete">
                <div style={{ ...styles.checkBox, ...(task.completed ? styles.checkBoxDone : {}) }}>
                  {task.completed && (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
              </button>

              {/* Title / Edit */}
              <div style={styles.taskBody}>
                {editingId === task.id ? (
                  <input
                    style={styles.editInput}
                    value={editValue}
                    autoFocus
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") saveEdit(task.id); if (e.key === "Escape") cancelEdit(); }}
                  />
                ) : (
                  <span style={{ ...styles.taskTitle, ...(task.completed ? styles.taskDone : {}) }}>
                    {task.title}
                  </span>
                )}
                <span style={styles.taskDate}>{formatDate(task.createdAt)}</span>
              </div>

              {/* Actions */}
              <div style={styles.actions}>
                {editingId === task.id ? (
                  <>
                    <button style={styles.actionBtn} onClick={() => saveEdit(task.id)} title="Save">✓</button>
                    <button style={styles.actionBtn} onClick={cancelEdit} title="Cancel">✕</button>
                  </>
                ) : (
                  <>
                    <button style={styles.actionBtn} onClick={() => startEdit(task)} title="Edit">✎</button>
                    <button style={{ ...styles.actionBtn, ...styles.deleteBtn }} onClick={() => handleDelete(task.id)} title="Delete">🗑</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #f0f4ff 0%, #faf5ff 100%)",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "center",
    padding: "48px 16px",
    fontFamily: "'Segoe UI', system-ui, sans-serif",
  },
  card: {
    background: "#fff",
    borderRadius: "20px",
    boxShadow: "0 8px 40px rgba(99,102,241,0.10)",
    padding: "36px",
    width: "100%",
    maxWidth: "560px",
  },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" },
  title: { margin: 0, fontSize: "26px", fontWeight: 700, color: "#1e1b4b", letterSpacing: "-0.5px" },
  subtitle: { margin: "4px 0 0", color: "#6b7280", fontSize: "14px" },
  progressRing: { position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center" },
  progressLabel: { position: "absolute", fontSize: "11px", fontWeight: 700, color: "#6366f1" },
  inputRow: { display: "flex", gap: "10px", marginBottom: "6px" },
  input: {
    flex: 1, padding: "12px 16px", borderRadius: "10px",
    border: "2px solid #e5e7eb", fontSize: "15px", outline: "none",
    transition: "border-color 0.2s",
  },
  inputErr: { borderColor: "#ef4444" },
  btn: {
    padding: "12px 20px", borderRadius: "10px", border: "none",
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    color: "#fff", fontWeight: 600, fontSize: "14px", cursor: "pointer",
    whiteSpace: "nowrap",
  },
  errText: { color: "#ef4444", fontSize: "13px", margin: "0 0 8px" },
  tabs: { display: "flex", gap: "6px", margin: "16px 0 20px" },
  tab: {
    flex: 1, padding: "8px", borderRadius: "8px", border: "2px solid #e5e7eb",
    background: "transparent", cursor: "pointer", fontSize: "13px", fontWeight: 500,
    color: "#6b7280", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
    transition: "all 0.15s",
  },
  tabActive: { borderColor: "#6366f1", background: "#eef2ff", color: "#4f46e5" },
  tabCount: {
    background: "#e5e7eb", borderRadius: "20px", padding: "1px 7px",
    fontSize: "11px", fontWeight: 700,
  },
  list: { display: "flex", flexDirection: "column", gap: "8px" },
  stateMsg: { textAlign: "center", color: "#9ca3af", padding: "24px 0", fontSize: "14px" },
  taskRow: {
    display: "flex", alignItems: "center", gap: "12px",
    padding: "14px 14px", borderRadius: "12px",
    border: "1.5px solid #f3f4f6",
    background: "#fafafa",
    transition: "all 0.15s",
  },
  check: { background: "none", border: "none", cursor: "pointer", padding: 0, flexShrink: 0 },
  checkBox: {
    width: "22px", height: "22px", borderRadius: "6px", border: "2px solid #d1d5db",
    display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s",
  },
  checkBoxDone: { background: "#6366f1", borderColor: "#6366f1" },
  taskBody: { flex: 1, display: "flex", flexDirection: "column", gap: "2px", minWidth: 0 },
  taskTitle: { fontSize: "15px", fontWeight: 500, color: "#111827", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  taskDone: { textDecoration: "line-through", color: "#9ca3af" },
  taskDate: { fontSize: "11px", color: "#9ca3af" },
  editInput: {
    fontSize: "15px", fontWeight: 500, border: "none", borderBottom: "2px solid #6366f1",
    outline: "none", background: "transparent", color: "#111827", width: "100%",
  },
  actions: { display: "flex", gap: "4px", flexShrink: 0 },
  actionBtn: {
    background: "none", border: "none", cursor: "pointer",
    fontSize: "15px", padding: "4px 6px", borderRadius: "6px",
    color: "#6b7280", transition: "background 0.1s",
  },
  deleteBtn: { color: "#ef4444" },
};
