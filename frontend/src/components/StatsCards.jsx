export default function StatsCards({ stats, loading }) {
  const items = [
    { key: 'total', label: 'Total tasks', value: stats?.total ?? 0 },
    { key: 'todo', label: 'To do', value: stats?.todo ?? 0 },
    { key: 'inProgress', label: 'In progress', value: stats?.inProgress ?? 0 },
    { key: 'completed', label: 'Completed', value: stats?.completed ?? 0 },
    { key: 'overdue', label: 'Overdue', value: stats?.overdue ?? 0, tone: 'danger' },
    {
      key: 'completionRate',
      label: 'Completion',
      value: `${stats?.completionRate ?? 0}%`,
      tone: 'accent',
    },
  ];

  return (
    <section className="stats-grid" aria-label="Task statistics">
      {items.map((item) => (
        <article key={item.key} className={`stat-card ${item.tone || ''}`}>
          <p>{item.label}</p>
          <strong>{loading ? '—' : item.value}</strong>
        </article>
      ))}
    </section>
  );
}
