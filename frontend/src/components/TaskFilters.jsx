const CATEGORIES = ['Work', 'Personal', 'Health', 'Learning', 'Finance', 'Other'];
const PRIORITIES = ['low', 'medium', 'high'];
const STATUSES = ['todo', 'in-progress', 'completed'];

export default function TaskFilters({ filters, onChange, onReset }) {
  const set = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <section className="filters-bar" aria-label="Search and filter tasks">
      <div className="filter-search">
        <input
          type="search"
          placeholder="Search tasks…"
          value={filters.search}
          onChange={(e) => set('search', e.target.value)}
          aria-label="Search tasks"
        />
      </div>

      <select value={filters.status} onChange={(e) => set('status', e.target.value)} aria-label="Filter by status">
        <option value="">All statuses</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>

      <select
        value={filters.priority}
        onChange={(e) => set('priority', e.target.value)}
        aria-label="Filter by priority"
      >
        <option value="">All priorities</option>
        {PRIORITIES.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </select>

      <select
        value={filters.category}
        onChange={(e) => set('category', e.target.value)}
        aria-label="Filter by category"
      >
        <option value="">All categories</option>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <select value={filters.sortBy} onChange={(e) => set('sortBy', e.target.value)} aria-label="Sort by">
        <option value="createdAt">Newest</option>
        <option value="deadline">Deadline</option>
        <option value="priority">Priority</option>
        <option value="title">Title</option>
        <option value="status">Status</option>
      </select>

      <select value={filters.order} onChange={(e) => set('order', e.target.value)} aria-label="Sort order">
        <option value="desc">Desc</option>
        <option value="asc">Asc</option>
      </select>

      <button type="button" className="btn btn-ghost" onClick={onReset}>
        Reset
      </button>
    </section>
  );
}
