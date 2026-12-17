import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../api/client';
import Layout from '../components/Layout';
import StatsCards from '../components/StatsCards';
import TaskFilters from '../components/TaskFilters';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import Modal from '../components/Modal';
import AiPanel from '../components/AiPanel';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

const defaultFilters = {
  search: '',
  status: '',
  priority: '',
  category: '',
  sortBy: 'createdAt',
  order: 'desc',
};

export default function Dashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState(defaultFilters);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [toast, setToast] = useState('');

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    return params.toString();
  }, [filters]);

  const showToast = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2800);
  };

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const { data } = await api.get('/tasks/stats/summary');
      setStats(data.data.stats);
    } catch (err) {
      console.error(err);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/tasks?${queryString}`);
      setTasks(data.data.tasks);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [queryString]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    loadStats();
  }, [loadStats, refreshKey]);

  const refreshAll = async () => {
    await Promise.all([loadTasks(), loadStats()]);
    setRefreshKey((k) => k + 1);
  };

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (task) => {
    setEditing(task);
    setModalOpen(true);
  };

  const handleSave = async (payload) => {
    if (editing) {
      await api.put(`/tasks/${editing._id}`, payload);
      showToast('Task updated');
    } else {
      await api.post('/tasks', payload);
      showToast('Task created');
    }
    setModalOpen(false);
    setEditing(null);
    await refreshAll();
  };

  const handleDelete = async (task) => {
    const ok = window.confirm(`Delete “${task.title}”? This cannot be undone.`);
    if (!ok) return;
    try {
      await api.delete(`/tasks/${task._id}`);
      showToast('Task deleted');
      await refreshAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/tasks/${id}`, { status });
      await refreshAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  return (
    <Layout>
      <div className="dashboard">
        <section className="hero-strip">
          <div>
            <p className="eyebrow">{greeting}</p>
            <h1>{user?.name?.split(' ')[0] || 'there'}, here’s your focus board</h1>
            <p className="hero-copy">
              Track progress, filter what matters, and use AI to turn vague work into clear steps.
            </p>
          </div>
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            + New task
          </button>
        </section>

        <StatsCards stats={stats} loading={statsLoading} />

        <div className="dashboard-grid">
          <div className="dashboard-main">
            <TaskFilters
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(defaultFilters)}
            />

            {error ? (
              <div className="banner error">
                <span>{error}</span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={loadTasks}>
                  Retry
                </button>
              </div>
            ) : null}

            {loading ? (
              <LoadingSpinner label="Loading your tasks…" />
            ) : tasks.length === 0 ? (
              <EmptyState
                title="No tasks match this view"
                description="Create a task or clear filters to see everything on your board."
                action={
                  <button type="button" className="btn btn-primary" onClick={openCreate}>
                    Create your first task
                  </button>
                }
              />
            ) : (
              <div className="task-grid">
                {tasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onEdit={openEdit}
                    onDelete={handleDelete}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </div>
            )}
          </div>

          <AiPanel refreshKey={refreshKey} />
        </div>
      </div>

      <Modal
        open={modalOpen}
        title={editing ? 'Edit task' : 'Create task'}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        wide
      >
        <TaskForm
          initial={editing}
          onSubmit={handleSave}
          onCancel={() => {
            setModalOpen(false);
            setEditing(null);
          }}
        />
      </Modal>

      {toast ? <div className="toast">{toast}</div> : null}
    </Layout>
  );
}
