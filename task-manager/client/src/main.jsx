import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Archive,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Filter,
  FolderPlus,
  LogOut,
  Moon,
  Pin,
  Plus,
  Search,
  Star,
  Sun,
  Tags,
  TimerReset,
  Trash2
} from 'lucide-react';
import './styles.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const emptyTask = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  category: '',
  tags: '',
  startDate: '',
  dueDate: '',
  reminderAt: '',
  estimatedMinutes: 30,
  actualMinutes: 0,
  progress: 0,
  location: '',
  energy: 'medium',
  recurrenceFrequency: 'none',
  recurrenceInterval: 1,
  recurrenceEndsAt: '',
  dependencyNotes: '',
  sharedWith: '',
  isPrivate: true,
  isPinned: false,
  isFavorite: false,
  attachments: '',
  subtasks: ''
};

function toIsoOrUndefined(value) {
  return value ? new Date(value).toISOString() : undefined;
}

function taskPayload(form) {
  return {
    title: form.title,
    description: form.description,
    status: form.status,
    priority: form.priority,
    category: form.category || undefined,
    tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
    startDate: toIsoOrUndefined(form.startDate),
    dueDate: toIsoOrUndefined(form.dueDate),
    reminderAt: toIsoOrUndefined(form.reminderAt),
    estimatedMinutes: Number(form.estimatedMinutes) || 0,
    actualMinutes: Number(form.actualMinutes) || 0,
    progress: Number(form.progress) || 0,
    location: form.location,
    energy: form.energy,
    recurrence: {
      frequency: form.recurrenceFrequency,
      interval: Number(form.recurrenceInterval) || 1,
      endsAt: toIsoOrUndefined(form.recurrenceEndsAt)
    },
    dependencyNotes: form.dependencyNotes,
    sharedWith: form.sharedWith.split(',').map((email) => email.trim()).filter(Boolean),
    isPrivate: form.isPrivate,
    isPinned: form.isPinned,
    isFavorite: form.isFavorite,
    attachments: form.attachments.split('\n').map((line) => {
      const [name, url] = line.split('|').map((part) => part?.trim());
      return name && url ? { name, url, type: 'link' } : null;
    }).filter(Boolean),
    subtasks: form.subtasks.split('\n').map((title) => title.trim()).filter(Boolean).map((title) => ({ title }))
  };
}

function useApi(token, onUnauthorized) {
  return useMemo(() => async (path, options = {}) => {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {})
      }
    });

    if (response.status === 401) onUnauthorized?.();
    if (response.status === 204) return null;

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Request failed');
    return data;
  }, [token, onUnauthorized]);
}

function ThemeButton({ theme, onToggle }) {
  const Icon = theme === 'dark' ? Sun : Moon;

  return (
    <button className="theme-toggle" onClick={onToggle} title="Toggle theme" type="button">
      <Icon size={17} />
    </button>
  );
}

function AuthScreen({ onAuth, theme, onThemeToggle }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      const path = mode === 'login' ? '/auth/login' : '/auth/register';
      const response = await fetch(`${API_URL}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      onAuth(data);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="auth-shell">
      <ThemeButton theme={theme} onToggle={onThemeToggle} />
      <section className="auth-panel">
        <div>
          <p className="eyebrow">MERN workspace</p>
          <h1>Task Manager</h1>
          <p className="muted">Plan work, categories, reminders, subtasks, comments, files, sharing, recurrence, and progress in one place.</p>
        </div>
        <form onSubmit={submit} className="auth-form">
          <div className="segmented">
            <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Login</button>
            <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Register</button>
          </div>
          {mode === 'register' && <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />}
          <input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          {error && <p className="error">{error}</p>}
          <button className="primary" type="submit">{mode === 'login' ? 'Login' : 'Create account'}</button>
        </form>
      </section>
    </main>
  );
}

function TaskForm({ categories, onCreate }) {
  const [form, setForm] = useState(emptyTask);
  const [open, setOpen] = useState(true);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    await onCreate(taskPayload(form));
    setForm(emptyTask);
  }

  return (
    <section className="composer">
      <button className="section-toggle" onClick={() => setOpen(!open)} type="button">
        <Plus size={18} /> New task
      </button>
      {open && (
        <form className="task-form" onSubmit={submit}>
          <input className="wide" required placeholder="Task title" value={form.title} onChange={(e) => update('title', e.target.value)} />
          <textarea className="wide" placeholder="Description" value={form.description} onChange={(e) => update('description', e.target.value)} />
          <select value={form.status} onChange={(e) => update('status', e.target.value)}>
            <option value="todo">Todo</option>
            <option value="in_progress">In progress</option>
            <option value="blocked">Blocked</option>
            <option value="review">Review</option>
            <option value="done">Done</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select value={form.priority} onChange={(e) => update('priority', e.target.value)}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
          <select value={form.category} onChange={(e) => update('category', e.target.value)}>
            <option value="">No category</option>
            {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
          </select>
          <input placeholder="Tags, comma separated" value={form.tags} onChange={(e) => update('tags', e.target.value)} />
          <label>Start <input type="datetime-local" value={form.startDate} onChange={(e) => update('startDate', e.target.value)} /></label>
          <label>Due <input type="datetime-local" value={form.dueDate} onChange={(e) => update('dueDate', e.target.value)} /></label>
          <label>Reminder <input type="datetime-local" value={form.reminderAt} onChange={(e) => update('reminderAt', e.target.value)} /></label>
          <label>Estimate <input type="number" min="0" value={form.estimatedMinutes} onChange={(e) => update('estimatedMinutes', e.target.value)} /></label>
          <label>Actual <input type="number" min="0" value={form.actualMinutes} onChange={(e) => update('actualMinutes', e.target.value)} /></label>
          <label>Progress <input type="range" min="0" max="100" value={form.progress} onChange={(e) => update('progress', e.target.value)} /></label>
          <input placeholder="Location / context" value={form.location} onChange={(e) => update('location', e.target.value)} />
          <select value={form.energy} onChange={(e) => update('energy', e.target.value)}>
            <option value="low">Low energy</option>
            <option value="medium">Medium energy</option>
            <option value="high">High energy</option>
          </select>
          <select value={form.recurrenceFrequency} onChange={(e) => update('recurrenceFrequency', e.target.value)}>
            <option value="none">No repeat</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
          <label>Every <input type="number" min="1" value={form.recurrenceInterval} onChange={(e) => update('recurrenceInterval', e.target.value)} /></label>
          <label>Repeat ends <input type="date" value={form.recurrenceEndsAt} onChange={(e) => update('recurrenceEndsAt', e.target.value)} /></label>
          <textarea placeholder="Subtasks, one per line" value={form.subtasks} onChange={(e) => update('subtasks', e.target.value)} />
          <textarea placeholder="Attachments: name | https://link, one per line" value={form.attachments} onChange={(e) => update('attachments', e.target.value)} />
          <textarea placeholder="Dependency notes" value={form.dependencyNotes} onChange={(e) => update('dependencyNotes', e.target.value)} />
          <input placeholder="Share with emails, comma separated" value={form.sharedWith} onChange={(e) => update('sharedWith', e.target.value)} />
          <div className="checks">
            <label><input type="checkbox" checked={form.isPrivate} onChange={(e) => update('isPrivate', e.target.checked)} /> Private</label>
            <label><input type="checkbox" checked={form.isPinned} onChange={(e) => update('isPinned', e.target.checked)} /> Pinned</label>
            <label><input type="checkbox" checked={form.isFavorite} onChange={(e) => update('isFavorite', e.target.checked)} /> Favorite</label>
          </div>
          <button className="primary wide" type="submit"><Plus size={16} /> Add task</button>
        </form>
      )}
    </section>
  );
}

function CategoryManager({ categories, onCreate }) {
  const [form, setForm] = useState({ name: '', color: '#2f80ed', icon: 'folder', description: '' });

  async function submit(event) {
    event.preventDefault();
    await onCreate(form);
    setForm({ name: '', color: '#2f80ed', icon: 'folder', description: '' });
  }

  return (
    <section className="category-panel">
      <h2><FolderPlus size={18} /> Categories</h2>
      <form onSubmit={submit} className="category-form">
        <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
        <input placeholder="Icon name" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
        <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button type="submit"><Plus size={16} /></button>
      </form>
      <div className="category-list">
        {categories.map((category) => (
          <span key={category._id} style={{ '--category': category.color }}>{category.name}</span>
        ))}
      </div>
    </section>
  );
}

function Filters({ filters, setFilters, categories }) {
  return (
    <section className="filters">
      <label className="search"><Search size={16} /><input placeholder="Search tasks" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} /></label>
      <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
        <option value="all">All statuses</option>
        <option value="todo">Todo</option>
        <option value="in_progress">In progress</option>
        <option value="blocked">Blocked</option>
        <option value="review">Review</option>
        <option value="done">Done</option>
        <option value="cancelled">Cancelled</option>
      </select>
      <select value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>
        <option value="all">All priorities</option>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
        <option value="urgent">Urgent</option>
      </select>
      <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
        <option value="all">All categories</option>
        {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
      </select>
      <select value={filters.due} onChange={(e) => setFilters({ ...filters, due: e.target.value })}>
        <option value="">Any due date</option>
        <option value="today">Today</option>
        <option value="overdue">Overdue</option>
      </select>
      <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}>
        <option value="newest">Newest</option>
        <option value="oldest">Oldest</option>
        <option value="due">Due date</option>
        <option value="priority">Priority</option>
        <option value="progress">Progress</option>
      </select>
    </section>
  );
}

function TaskCard({ task, onPatch, onDelete }) {
  const due = task.dueDate ? new Date(task.dueDate).toLocaleString() : 'No due date';
  const category = task.category;

  return (
    <article className={`task-card priority-${task.priority}`}>
      <div className="task-top">
        <div>
          <h3>{task.title}</h3>
          <p>{task.description || 'No description'}</p>
        </div>
        <div className="icon-actions">
          <button title="Pin" onClick={() => onPatch(task._id, { isPinned: !task.isPinned })}><Pin size={16} fill={task.isPinned ? 'currentColor' : 'none'} /></button>
          <button title="Favorite" onClick={() => onPatch(task._id, { isFavorite: !task.isFavorite })}><Star size={16} fill={task.isFavorite ? 'currentColor' : 'none'} /></button>
          <button title="Archive" onClick={() => onPatch(task._id, { isArchived: !task.isArchived })}><Archive size={16} /></button>
          <button title="Delete" onClick={() => onDelete(task._id)}><Trash2 size={16} /></button>
        </div>
      </div>
      <div className="meta-grid">
        <span><CheckCircle2 size={14} /> {task.status.replace('_', ' ')}</span>
        <span><Filter size={14} /> {task.priority}</span>
        <span><CalendarClock size={14} /> {due}</span>
        <span><Clock3 size={14} /> {task.estimatedMinutes || 0}m est / {task.actualMinutes || 0}m actual</span>
        <span><TimerReset size={14} /> {task.recurrence?.frequency || 'none'}</span>
        <span><Tags size={14} /> {task.tags?.join(', ') || 'No tags'}</span>
      </div>
      {category && <span className="category-pill" style={{ '--category': category.color }}>{category.name}</span>}
      <div className="progress"><span style={{ width: `${task.progress}%` }} /></div>
      <div className="subtasks">
        {task.subtasks?.slice(0, 4).map((subtask) => <label key={subtask._id}><input type="checkbox" checked={subtask.completed} readOnly /> {subtask.title}</label>)}
      </div>
      <div className="task-footer">
        <select value={task.status} onChange={(e) => onPatch(task._id, { status: e.target.value })}>
          <option value="todo">Todo</option>
          <option value="in_progress">In progress</option>
          <option value="blocked">Blocked</option>
          <option value="review">Review</option>
          <option value="done">Done</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <input type="range" min="0" max="100" value={task.progress} onChange={(e) => onPatch(task._id, { progress: Number(e.target.value) })} />
      </div>
    </article>
  );
}

function Dashboard({ user, token, onLogout, theme, onThemeToggle }) {
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState({ total: 0, overdue: 0, byStatus: [], byPriority: [] });
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ search: '', status: 'all', priority: 'all', category: 'all', due: '', sort: 'newest' });
  const api = useApi(token, onLogout);

  async function load() {
    const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
    const [taskData, categoryData, statData] = await Promise.all([
      api(`/tasks?${params}`),
      api('/categories'),
      api('/tasks/stats')
    ]);
    setTasks(taskData.tasks);
    setCategories(categoryData);
    setStats(statData);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, [filters]);

  async function createTask(payload) {
    await api('/tasks', { method: 'POST', body: JSON.stringify(payload) });
    await load();
  }

  async function patchTask(id, payload) {
    await api(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });
    await load();
  }

  async function deleteTask(id) {
    await api(`/tasks/${id}`, { method: 'DELETE' });
    await load();
  }

  async function createCategory(payload) {
    await api('/categories', { method: 'POST', body: JSON.stringify(payload) });
    await load();
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Signed in as {user.name}</p>
          <h1>Task Manager</h1>
        </div>
        <div className="header-actions">
          <ThemeButton theme={theme} onToggle={onThemeToggle} />
          <button className="ghost" onClick={onLogout}><LogOut size={16} /> Logout</button>
        </div>
      </header>

      <section className="stats">
        <div><strong>{stats.total}</strong><span>Total active</span></div>
        <div><strong>{stats.overdue}</strong><span>Overdue</span></div>
        <div><strong>{stats.byStatus.find((item) => item._id === 'done')?.count || 0}</strong><span>Done</span></div>
        <div><strong>{stats.byPriority.find((item) => item._id === 'urgent')?.count || 0}</strong><span>Urgent</span></div>
      </section>

      {error && <p className="error">{error}</p>}

      <div className="workspace">
        <aside>
          <CategoryManager categories={categories} onCreate={createCategory} />
          <TaskForm categories={categories} onCreate={createTask} />
        </aside>
        <section className="task-area">
          <Filters filters={filters} setFilters={setFilters} categories={categories} />
          <div className="task-list">
            {tasks.map((task) => <TaskCard key={task._id} task={task} onPatch={patchTask} onDelete={deleteTask} />)}
            {!tasks.length && <div className="empty">No tasks match the current filters.</div>}
          </div>
        </section>
      </div>
    </main>
  );
}

function App() {
  const [session, setSession] = useState(() => {
    const saved = localStorage.getItem('task-manager-session');
    return saved ? JSON.parse(saved) : null;
  });
  const [theme, setTheme] = useState(() => localStorage.getItem('task-manager-theme') || 'light');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('task-manager-theme', theme);
  }, [theme]);

  function setAuth(data) {
    localStorage.setItem('task-manager-session', JSON.stringify(data));
    setSession(data);
  }

  function logout() {
    localStorage.removeItem('task-manager-session');
    setSession(null);
  }

  function toggleTheme() {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'));
  }

  return session
    ? <Dashboard user={session.user} token={session.token} onLogout={logout} theme={theme} onThemeToggle={toggleTheme} />
    : <AuthScreen onAuth={setAuth} theme={theme} onThemeToggle={toggleTheme} />;
}

createRoot(document.getElementById('root')).render(<App />);
