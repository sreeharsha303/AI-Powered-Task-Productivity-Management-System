/**
 * AI service with optional OpenAI integration.
 * If OPENAI_API_KEY is missing or the request fails, a deterministic mock
 * response is returned so the product remains fully usable offline.
 */

const ACTION_VERBS = [
  'Clarify',
  'Research',
  'Draft',
  'Review',
  'Schedule',
  'Prepare',
  'Confirm',
  'Organize',
  'Follow up',
  'Finalize',
];

const CATEGORY_HINTS = {
  Work: 'align stakeholders and deliverables',
  Personal: 'keep the plan realistic for your day',
  Health: 'focus on consistency and recovery',
  Learning: 'break concepts into practice sessions',
  Finance: 'track numbers and next actions clearly',
  Other: 'keep steps concrete and time-bound',
};

function mockDescription({ title, category, priority }) {
  const hint = CATEGORY_HINTS[category] || CATEGORY_HINTS.Other;
  const urgency =
    priority === 'high'
      ? 'Prioritize this soon and remove blockers early.'
      : priority === 'low'
        ? 'You can pace this steadily without rushing.'
        : 'Aim for steady progress with clear checkpoints.';

  return (
    `${title}: break this into a focused outcome you can finish in one sitting. ` +
    `Context (${category}): ${hint}. ${urgency} ` +
    `Define success criteria, list required materials, and note any dependencies before you start.`
  );
}

function mockSubtasks({ title, category }) {
  const base = title.replace(/[.!?]+$/, '').trim() || 'this task';
  const steps = [
    `Clarify the goal for "${base}" and write a one-line definition of done.`,
    `Gather the resources needed (${category}) and remove obvious blockers.`,
    `Complete the core work in a focused block, then review for gaps.`,
    `Polish the result and capture any follow-up actions.`,
    `Mark progress, share updates if needed, and schedule the next step.`,
  ];

  return steps.map((step, index) => ({
    title: `${ACTION_VERBS[index % ACTION_VERBS.length]}: ${step}`,
    completed: false,
  }));
}

function mockSuggestions(tasks = []) {
  const open = tasks.filter((t) => t.status !== 'completed');
  const overdue = open.filter((t) => t.deadline && new Date(t.deadline) < new Date());
  const high = open.filter((t) => t.priority === 'high');

  const tips = [];

  if (overdue.length) {
    tips.push({
      type: 'warning',
      title: 'Clear overdue work first',
      message: `You have ${overdue.length} overdue task${overdue.length > 1 ? 's' : ''}. Start with the oldest high-priority item to regain momentum.`,
    });
  }

  if (high.length) {
    tips.push({
      type: 'focus',
      title: 'Protect deep-work time',
      message: `${high.length} high-priority task${high.length > 1 ? 's' : ''} need attention. Block 45–60 minutes and tackle one without switching.`,
    });
  }

  if (open.length === 0) {
    tips.push({
      type: 'success',
      title: 'Inbox zero energy',
      message: 'No open tasks. Capture one meaningful goal for tomorrow so you start with direction.',
    });
  } else if (open.length > 8) {
    tips.push({
      type: 'insight',
      title: 'Shrink the active list',
      message: `You have ${open.length} open tasks. Move lower-priority items to later this week so today stays focused.`,
    });
  } else {
    tips.push({
      type: 'insight',
      title: 'Batch similar work',
      message: 'Group tasks by category (email, writing, errands) to reduce context switching and finish faster.',
    });
  }

  tips.push({
    type: 'habit',
    title: 'End-of-day review',
    message: 'Spend 5 minutes updating statuses and setting tomorrow’s top 3 before you close the dashboard.',
  });

  return tips.slice(0, 4);
}

async function callOpenAI(prompt) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.7,
      messages: [
        {
          role: 'system',
          content:
            'You are a concise productivity assistant. Return only the requested content without preamble.',
        },
        { role: 'user', content: prompt },
      ],
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`OpenAI request failed (${response.status}): ${text.slice(0, 200)}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content?.trim() || null;
}

async function generateDescription(payload) {
  const { title, category = 'Other', priority = 'medium' } = payload;

  try {
    const content = await callOpenAI(
      `Write a clear 2-3 sentence task description for: "${title}". Category: ${category}. Priority: ${priority}. Be practical and actionable.`
    );
    if (content) {
      return { description: content, provider: 'openai' };
    }
  } catch (error) {
    console.warn('OpenAI description failed, using mock:', error.message);
  }

  return { description: mockDescription({ title, category, priority }), provider: 'mock' };
}

async function breakDownTask(payload) {
  const { title, description = '', category = 'Other' } = payload;

  try {
    const content = await callOpenAI(
      `Break this task into 4-6 short actionable subtasks as a JSON array of strings only (no keys, no markdown).\nTitle: ${title}\nDescription: ${description}\nCategory: ${category}`
    );
    if (content) {
      const cleaned = content.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed) && parsed.length) {
        return {
          subtasks: parsed.slice(0, 8).map((titleText) => ({
            title: String(titleText).trim(),
            completed: false,
          })),
          provider: 'openai',
        };
      }
    }
  } catch (error) {
    console.warn('OpenAI breakdown failed, using mock:', error.message);
  }

  return { subtasks: mockSubtasks({ title, category }), provider: 'mock' };
}

async function generateSuggestions(tasks) {
  return { suggestions: mockSuggestions(tasks), provider: process.env.OPENAI_API_KEY ? 'openai' : 'mock' };
}

module.exports = {
  generateDescription,
  breakDownTask,
  generateSuggestions,
};
