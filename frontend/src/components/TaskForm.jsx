import { useEffect, useState } from 'react';
import api from '../api/client';
import LoadingSpinner from './LoadingSpinner';

const CATEGORIES = ['Work', 'Personal', 'Health', 'Learning', 'Finance', 'Other'];
const empty = {
  title: '',
  description: '',
  priority: 'medium',
  status: 'todo',
  category: 'Other',
  deadline: '',
  subtasks: [],
};

export default function TaskForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState(empty);
  const [aiLoading, setAiLoading] = useState('');
  const [aiError, setAiError] = useState('');
  const [aiMeta, setAiMeta] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initial) {
      setForm({
        title: initial.title || '',
        description: initial.description || '',
        priority: initial.priority || 'medium',
        status: initial.status || 'todo',
        category: initial.category || 'Other',
        deadline: initial.deadline ? initial.deadline.slice(0, 10) : '',
        subtasks: initial.subtasks || [],
      });
    } else {
      setForm(empty);
    }
  }, [initial]);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleGenerateDescription = async () => {
    if (!form.title.trim()) {
      setAiError('Add a title first so AI can draft a description.');
      return;
    }
    setAiError('');
    setAiLoading('describe');
    try {
      const { data } = await api.post('/ai/describe', {
        title: form.title,
        category: form.category,
        priority: form.priority,
      });
      update('description', data.data.description);
      setAiMeta(`Description from ${data.data.provider} AI`);
    } catch (err) {
      setAiError(err.message);
    } finally {
      setAiLoading('');
    }
  };

  const handleBreakDown = async () => {
    if (!form.title.trim()) {
      setAiError('Add a title first so AI can break the task down.');
      return;
    }
    setAiError('');
    setAiLoading('breakdown');
    try {
      const { data } = await api.post('/ai/breakdown', {
        title: form.title,
        description: form.description,
        category: form.category,
        taskId: initial?._id,
        apply: Boolean(initial?._id),
      });
      update('subtasks', data.data.subtasks);
      setAiMeta(`Subtasks from ${data.data.provider} AI`);
    } catch (err) {
      setAiError(err.message);
    } finally {
      setAiLoading('');
    }
  };

  const toggleSubtask = (index) => {
    setForm((prev) => ({
      ...prev,
      subtasks: prev.subtasks.map((s, i) =>
        i === index ? { ...s, completed: !s.completed } : s
      ),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onSubmit({
        ...form,
        deadline: form.deadline || null,
        aiGenerated: Boolean(form.subtasks?.length && aiMeta),
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <label>
        Title
        <input
          required
          maxLength={120}
          value={form.title}
          onChange={(e) => update('title', e.target.value)}
          placeholder="What needs to get done?"
        />
      </label>

      <label>
        Description
        <textarea
          rows={4}
          maxLength={2000}
          value={form.description}
          onChange={(e) => update('description', e.target.value)}
          placeholder="Optional details, success criteria, notes…"
        />
      </label>

      <div className="ai-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleGenerateDescription}
          disabled={Boolean(aiLoading)}
        >
          {aiLoading === 'describe' ? 'Generating…' : 'AI: Write description'}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleBreakDown}
          disabled={Boolean(aiLoading)}
        >
          {aiLoading === 'breakdown' ? 'Breaking down…' : 'AI: Break into steps'}
        </button>
      </div>

      {aiLoading ? <LoadingSpinner label="Talking to AI…" size="sm" /> : null}
      {aiError ? <p className="form-error">{aiError}</p> : null}
      {aiMeta ? <p className="form-hint">{aiMeta}</p> : null}

      {form.subtasks?.length ? (
        <div className="subtask-editor">
          <h4>Actionable steps</h4>
          <ul>
            {form.subtasks.map((s, i) => (
              <li key={`sub-${i}`}>
                <label>
                  <input type="checkbox" checked={s.completed} onChange={() => toggleSubtask(i)} />
                  <span className={s.completed ? 'done' : ''}>{s.title}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="form-grid">
        <label>
          Priority
          <select value={form.priority} onChange={(e) => update('priority', e.target.value)}>
            <option value="low">low</option>
            <option value="medium">medium</option>
            <option value="high">high</option>
          </select>
        </label>
        <label>
          Status
          <select value={form.status} onChange={(e) => update('status', e.target.value)}>
            <option value="todo">todo</option>
            <option value="in-progress">in-progress</option>
            <option value="completed">completed</option>
          </select>
        </label>
        <label>
          Category
          <select value={form.category} onChange={(e) => update('category', e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label>
          Deadline
          <input
            type="date"
            value={form.deadline}
            onChange={(e) => update('deadline', e.target.value)}
          />
        </label>
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving…' : initial ? 'Update task' : 'Create task'}
        </button>
      </div>
    </form>
  );
}
