// Prompt Anatomy Builder: assembles a structured prompt from independent blocks.
// No dependencies, no network calls. Everything happens in the page.

/** Each block becomes one form field and, when enabled, one section of the prompt. */
const BLOCKS = [
  { id: 'role', label: 'Role', hint: 'Who the model should be. Sent as the system prompt.', rows: 2 },
  { id: 'context', label: 'Context', tag: 'context', hint: 'Background the model needs: audience, domain, source material.', rows: 4 },
  { id: 'examples', label: 'Examples', tag: 'examples', hint: 'Few-shot pairs, one per line: input => output', rows: 3 },
  { id: 'task', label: 'Task', tag: 'task', hint: 'The single, specific thing to do.', rows: 3, required: true },
  { id: 'constraints', label: 'Constraints', tag: 'constraints', hint: 'One rule per line: length, tone, what to avoid.', rows: 3 },
  { id: 'format', label: 'Output format', tag: 'output_format', hint: 'Exactly what the answer should look like.', rows: 2 },
];

const PRESETS = {
  'Executive summary': {
    role: 'You are a chief of staff who writes crisp briefings for busy executives.',
    context: 'The attached document is a 12-page quarterly operations report for the leadership team.',
    examples: '',
    task: 'Summarize the report for the CEO.',
    constraints: 'Maximum 5 bullets\nLead with the biggest risk\nNo jargon or acronyms without expansion',
    format: 'A one-sentence headline, then bullets. End with one recommended decision.',
  },
  'Extract JSON': {
    role: 'You are a precise data-extraction engine.',
    context: 'Input is a free-text customer support email.',
    examples: 'My order #123 arrived broken => {"order_id": "123", "issue": "damaged", "sentiment": "negative"}',
    task: 'Extract the order id, the issue category and the customer sentiment.',
    constraints: 'Use null when a field is missing\nissue must be one of: damaged, late, wrong_item, other',
    format: 'Return only valid JSON with keys order_id, issue, sentiment. No prose.',
  },
  'Code review': {
    role: 'You are a senior engineer doing a careful, kind code review.',
    context: 'The diff below changes the retry logic in a payments service written in TypeScript.',
    examples: '',
    task: 'Review the diff for correctness bugs and risky edge cases.',
    constraints: 'Ignore style nits\nCite the exact line for every finding\nSay so plainly if you find nothing',
    format: 'A numbered list of findings, each with severity (high/medium/low), line and a suggested fix.',
  },
  Blank: { role: '', context: '', examples: '', task: '', constraints: '', format: '' },
};

const $ = (selector) => document.querySelector(selector);
const form = $('#builder');
const output = $('#output');

function renderForm() {
  form.innerHTML = '';
  for (const block of BLOCKS) {
    const wrap = document.createElement('fieldset');
    wrap.className = 'block';
    wrap.innerHTML = `
      <legend>
        <label class="toggle">
          <input type="checkbox" name="${block.id}-on" checked ${block.required ? 'disabled' : ''} />
          <span>${block.label}${block.required ? ' <em>(required)</em>' : ''}</span>
        </label>
      </legend>
      <textarea name="${block.id}" rows="${block.rows}" aria-describedby="${block.id}-hint"></textarea>
      <small id="${block.id}-hint">${block.hint}</small>`;
    form.append(wrap);
  }
}

function readState() {
  const data = new FormData(form);
  return Object.fromEntries(
    BLOCKS.map((b) => [b.id, { text: String(data.get(b.id) ?? '').trim(), on: b.required || data.get(`${b.id}-on`) === 'on' }]),
  );
}

function wrap(tag, body) {
  return `<${tag}>\n${body}\n</${tag}>`;
}

function formatBlock(block, text) {
  if (block.id === 'constraints') return text.split('\n').filter(Boolean).map((line) => `- ${line.replace(/^[-*]\s*/, '')}`).join('\n');
  if (block.id === 'examples')
    return text
      .split('\n')
      .filter((line) => line.includes('=>'))
      .map((line) => {
        const [input, ...rest] = line.split('=>');
        return wrap('example', `${wrap('input', input.trim())}\n${wrap('output', rest.join('=>').trim())}`);
      })
      .join('\n');
  return text;
}

/** Role becomes the system prompt; every other enabled block becomes a tagged section of the user turn. */
function assemble(state) {
  const system = state.role.on ? state.role.text : '';
  const sections = BLOCKS.filter((b) => b.tag && state[b.id].on && state[b.id].text)
    .map((b) => [b.tag, formatBlock(b, state[b.id].text)])
    .filter(([, body]) => body)
    .map(([tag, body]) => wrap(tag, body));
  const parts = [];
  if (system) parts.push(`SYSTEM\n${system}`);
  if (sections.length) parts.push(`USER\n${sections.join('\n\n')}`);
  return parts.join('\n\n');
}

function checklist(state) {
  const words = state.task.text.split(/\s+/).filter(Boolean).length;
  const exampleCount = state.examples.on ? state.examples.text.split('\n').filter((l) => l.includes('=>')).length : 0;
  return [
    { ok: Boolean(state.task.text), label: 'States a task' },
    { ok: words > 0 && words <= 60, label: 'Task is focused (60 words or fewer)' },
    { ok: state.role.on && Boolean(state.role.text), label: 'Sets a role in the system prompt' },
    { ok: state.context.on && Boolean(state.context.text), label: 'Gives context, delimited by tags' },
    { ok: state.format.on && Boolean(state.format.text), label: 'Specifies the output format' },
    { ok: exampleCount > 0, label: `Includes few-shot examples (${exampleCount})`, optional: true },
  ];
}

function update() {
  const state = readState();
  const prompt = assemble(state);
  output.textContent = prompt || 'Fill in the Task block to start…';
  $('#m-chars').textContent = prompt.length.toLocaleString();
  $('#m-tokens').textContent = Math.ceil(prompt.length / 4).toLocaleString();
  $('#m-blocks').textContent = BLOCKS.filter((b) => state[b.id].on && state[b.id].text).length;
  for (const block of BLOCKS) form.elements[block.id].disabled = !state[block.id].on;

  const list = $('#checklist');
  list.innerHTML = '';
  for (const item of checklist(state)) {
    const li = document.createElement('li');
    li.className = item.ok ? 'ok' : item.optional ? 'optional' : 'missing';
    li.textContent = item.label;
    li.setAttribute('aria-label', `${item.ok ? 'Done' : 'Not yet'}: ${item.label}`);
    list.append(li);
  }
}

function applyPreset(name) {
  const preset = PRESETS[name];
  for (const block of BLOCKS) {
    form.elements[block.id].value = preset[block.id] ?? '';
    const toggle = form.elements[`${block.id}-on`];
    if (!toggle.disabled) toggle.checked = true;
  }
  update();
}

async function copyPrompt() {
  const button = $('#copy');
  try {
    await navigator.clipboard.writeText(output.textContent);
  } catch {
    // Clipboard API can be blocked inside iframes; fall back to a selection copy.
    const range = document.createRange();
    range.selectNodeContents(output);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    document.execCommand('copy');
    getSelection().removeAllRanges();
  }
  button.textContent = 'Copied ✓';
  setTimeout(() => (button.textContent = 'Copy'), 1500);
}

renderForm();
const presetSelect = $('#preset');
presetSelect.innerHTML = Object.keys(PRESETS).map((name) => `<option>${name}</option>`).join('');
presetSelect.addEventListener('change', (e) => applyPreset(e.target.value));
form.addEventListener('input', update);
$('#copy').addEventListener('click', copyPrompt);
applyPreset(Object.keys(PRESETS)[0]);
