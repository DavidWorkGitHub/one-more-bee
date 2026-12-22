// Reads the codes in pasted feedback messages and summarises them. Data stays in this browser.

const $ = (i) => document.getElementById(i),
  KEY = 'one-more-bee-playtest',
  DAYS = 10;
let T = {},
  example = false;
try {
  T = JSON.parse(localStorage.getItem(KEY)) || {};
} catch {}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const one = (n) => n.toFixed(1);
const count = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

function parse(text) {
  const found = [];
  for (const [, code] of text.matchAll(/OMB1:([A-Za-z0-9+/=\s]+?):END/g)) {
    try {
      const o = JSON.parse(
        new TextDecoder().decode(Uint8Array.from(atob(code.replace(/\s/g, '')), (c) => c.charCodeAt(0))),
      );
      if (o && o.id && Array.isArray(o.log))
        found.push({
          id: String(o.id),
          name: o.name,
          feel: o.feel,
          good: o.good,
          bad: o.bad,
          log: o.log.map((r) => ({
            v: String(r.v),
            d: Math.max(0, Math.min(DAYS, Number(r.d) || 0)),
            w: r.w ? 1 : 0,
            y: r.y,
            c: Number(r.c) || 0,
          })),
        });
    } catch {}
  }
  return found;
}

const bars = (rows, bad) => {
  const m = Math.max(1, ...rows.map((r) => r[1]));
  return rows
    .map(
      ([l, n], i) =>
        `<div class="bar"><span>${esc(l)}</span><i class="${bad && bad(i) ? 'b' : ''}" style="width:${(n / m) * 100}%"></i><span>${n}</span></div>`,
    )
    .join('');
};

function show() {
  const P = Object.values(T).map((p) => ({ ...p, log: p.log.filter((r) => !r.c) }));
  if (!P.length) {
    $('out').innerHTML = '<p>No results yet. Players get their message from "Give feedback" in the game.</p>';
    return;
  }
  const runs = P.flatMap((p) => p.log),
    firsts = P.filter((p) => p.log[0]).map((p) => p.log[0].d),
    wins = runs.filter((r) => r.w).length;
  const ends = [...Array(DAYS)]
    .map((_, i) => [`Day ${i + 1}`, runs.filter((r) => !r.w && r.d === i).length])
    .concat([['Won', wins]]);
  const worst = Math.max(...ends.slice(0, DAYS).map((e) => e[1]));
  const vs = [...new Set(runs.map((r) => r.v))].sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true }),
  );
  $('out').innerHTML = `${example ? '<p><b>Example data, not real players.</b></p>' : ''}
  <section class="nums"><div><div class="big">${P.length}</div>${P.length === 1 ? 'player' : 'players'}</div><div><div class="big">${runs.length}</div>${runs.length === 1 ? 'run' : 'runs'}</div><div><div class="big">${one(avg(firsts))}</div>days survived on the first run, on average</div><div><div class="big">${one(avg(runs.map((r) => r.d)))}</div>days survived on all runs, on average</div></section>
  <div class="two"><section><h2>Where runs ended</h2><div>${bars(ends, (i) => i < DAYS && worst > 0 && ends[i][1] === worst)}</div></section>
  <section><h2>How hard it felt</h2><div>${bars(['Too easy', 'About right', 'Too hard', 'Unfair'].map((f) => [f, P.filter((p) => p.feel === f).length]))}</div>
  <h2>By game version</h2><table><thead><tr><th>Version</th><th>Runs</th><th>Average days</th><th>Wins</th></tr></thead><tbody>${vs
    .map((v) => {
      const r = runs.filter((x) => x.v === v);
      return `<tr><td>${esc(v)}</td><td>${r.length}</td><td>${one(avg(r.map((x) => x.d)))}</td><td>${r.filter((x) => x.w).length}</td></tr>`;
    })
    .join('')}</tbody></table></section></div>
  <section><h2>What players said</h2><table class="tst"><thead><tr><th>Player</th><th>Days survived</th><th>Difficulty</th><th>Best part</th><th>Most annoying</th></tr></thead><tbody>${P.map(
    (p, i) =>
      `<tr>${[
        ['Player', p.name || `Player ${i + 1}`],
        ['Days survived', p.log.map((r) => r.d + (r.w ? ' (won)' : '')).join(', ')],
        ['Difficulty', p.feel],
        ['Best part', p.good],
        ['Most annoying', p.bad],
      ]
        .map(([l, x]) => `<td data-l="${l}">${esc(x)}</td>`)
        .join('')}</tr>`,
  ).join('')}</tbody></table>
  <div class="row"><button id="csv">Download as CSV</button><button id="clear">${example ? 'Clear the example' : 'Delete all results'}</button></div></section>`;
  $('csv').onclick = csv;
  $('clear').onclick = (e) => {
    if (!example && !e.target.dataset.sure) {
      e.target.dataset.sure = 1;
      e.target.textContent = 'Click again to delete';
      return;
    }
    if (example) load();
    else {
      T = {};
      store();
    }
    example = false;
    show();
  };
}

function csv() {
  // a leading apostrophe stops spreadsheets running text as a formula
  const cell = (x) =>
    `"${String(x ?? '')
      .replace(/^[=+\-@]/, "'$&")
      .replace(/"/g, '""')}"`;
  const rows = [
    [
      'player',
      'run',
      'version',
      'days_survived',
      'won',
      'ended_by',
      'difficulty',
      'best_part',
      'most_annoying',
    ],
    ...Object.values(T).flatMap((p, i) =>
      p.log.map((r, n) => [p.name || `Player ${i + 1}`, n + 1, r.v, r.d, r.w, r.y, p.feel, p.good, p.bad]),
    ),
  ];
  const a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' }),
  );
  a.download = 'one-more-bee-playtest.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const store = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(T));
  } catch {}
};
const load = () => {
  try {
    T = JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    T = {};
  }
};

$('add').onclick = () => {
  const f = parse($('box').value);
  if (!f.length) {
    $('msg').textContent = 'No feedback code found. Paste the whole message, including the last line.';
    return;
  }
  if (example) {
    load();
    example = false;
  }
  // a second message from the same player replaces their first
  for (const p of f) T[p.id] = p;
  store();
  $('box').value = '';
  $('msg').textContent = `Added ${count(f.length, 'player')}.`;
  show();
};
$('demo').onclick = () => {
  const r = (v, ...d) => d.map((x) => ({ v, d: x, w: x === 10 ? 1 : 0, y: '' }));
  example = true;
  T = {
    a: {
      id: 'a',
      name: 'Example A',
      feel: 'Too hard',
      good: 'The music',
      bad: 'Lost to the hornet twice',
      log: r('1.1', 2, 4, 4),
    },
    b: {
      id: 'b',
      name: 'Example B',
      feel: 'About right',
      good: 'Combining upgrades',
      bad: 'Day 3 target',
      log: [...r('1.1', 2, 5), ...r('1.2', 7)],
    },
    c: { id: 'c', name: 'Example C', feel: 'Too easy', good: 'Dashing', bad: '', log: r('1.2', 6, 10) },
  };
  $('msg').textContent = '';
  show();
};
show();
