// Playtest feedback: logs each run on this device and turns it into a message the player can send back.
// Nothing is uploaded. The code at the end of the message is read by playtest.html.

function logRun(win, why) {
  M.log = [
    ...(M.log || []),
    {
      v: VERSION,
      d: win ? DAYS : R.day - 1,
      w: win ? 1 : 0,
      y: win ? 'Won' : why,
      q: R.queen,
      n: R.winter,
      k: R.kills,
      c: R.dares.length,
    },
  ].slice(-30);
}
const FEEL = ['Too easy', 'About right', 'Too hard', 'Unfair'];
const encode = (o) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o))));

function feedbackText() {
  const f = M.fb || {},
    log = M.log || [],
    id = (M.id ??= Math.random().toString(36).slice(2, 10));
  const line = (a, b) => (b ? `${a}: ${b}\n` : '');
  return (
    `One More Bee feedback\n` +
    line('Name', f.name) +
    `Days survived each run: ${log.map((r) => r.d + (r.w ? ' (won)' : '')).join(', ') || 'no finished runs'}\n` +
    line('Difficulty', f.feel) +
    line('Best part', f.good) +
    line('Most annoying', f.bad) +
    `OMB1:${encode({ id, ...f, log })}:END`
  );
}

function feedback() {
  const f = (M.fb ??= {}),
    log = M.log || [],
    esc = (s = '') => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  mode = 'form';
  panel(
    `<h2>What did you think?</h2><p>${log.length ? `Your ${log.length === 1 ? 'run is' : log.length + ' runs are'} added automatically.` : 'Finish a run first if you can, so your results are included.'} Copy the message at the end and send it to whoever shared the game with you.</p>
 <label class="fld">Name (optional)<input id="fb_name" maxlength="40" value="${esc(f.name)}"></label>
 <fieldset class="fld"><legend>How hard was it?</legend><div class="row">${FEEL.map((t, i) => `<label class="pick"><input type="radio" name="feel" id="fb_f${i}" value="${t}" ${f.feel === t ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
 <label class="fld">What was the best part?<textarea id="fb_good" rows="2" maxlength="400">${esc(f.good)}</textarea></label>
 <label class="fld">What annoyed you most?<textarea id="fb_bad" rows="2" maxlength="400">${esc(f.bad)}</textarea></label>
 <div class="row"><button class="go" id="fb_copy">Copy feedback</button><button id="fb_back">Back to the hive</button><span id="fb_msg" role="status"></span></div>
 <textarea id="fb_out" rows="4" readonly hidden aria-label="Feedback message"></textarea>`,
    1,
    'feedback',
  );
  const read = () => {
    M.fb = {
      name: $('fb_name').value.trim(),
      feel: document.querySelector('[name=feel]:checked')?.value || '',
      good: $('fb_good').value.trim(),
      bad: $('fb_bad').value.trim(),
    };
    save();
  };
  $('ov').oninput = () => mode === 'form' && read();
  $('fb_back').onclick = () => pages.turn(home);
  $('fb_copy').onclick = async () => {
    read();
    const out = $('fb_out');
    out.value = feedbackText();
    save();
    try {
      await navigator.clipboard.writeText(out.value);
      $('fb_msg').textContent = 'Copied. Now paste it into a message.';
    } catch {
      out.hidden = false;
      out.focus();
      out.select();
      $('fb_msg').textContent = 'Copy the text below and paste it into a message.';
    }
  };
}
