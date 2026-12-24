// Student feedback (admin/feedback.html, all staff): what students sent from the Give feedback link (wireframe/feedback.js).
// Rows come from atlas_feedback (supabase/migrations/20261224120000_atlas_feedback.sql); until it runs the page says so.
Admin.feedback = (() => {
  const { $, esc, icons, when } = Admin;
  const KIND = { mistake: 'Something looks wrong', confusing: 'Something is confusing', idea: 'An idea', other: 'Something else', survey: 'Survey' };
  let G = null, rows = [], showDone = false;
  // only a student page of this site becomes a link: the address came from a visitor
  const link = r => /^[a-z-]+\.html([?#][^\s"'<>]*)?$/.test(r.page || '') ? `<a href="../wireframe/${esc(r.page)}">${esc(r.page_title || r.page)}</a>` : esc(r.page_title || '');
  const S = window.ATLAS_SURVEY || { questions: [], scale: [] };
  const answers = a => a && typeof a === 'object' ? `<dl>${Object.entries(a).map(([k, v]) => { const note = /_note$/.test(k), x = S.questions.find(z => z.id === k.replace(/_note$/, ''));
    return `<dt>${esc(x ? x.title + (note ? ', comment' : '') : k)}</dt><dd>${esc(x && !x.text && !note && S.scale[v - 1] ? `${v}, ${S.scale[v - 1]}` : String(v))}</dd>`; }).join('')}</dl>` : '';
  // the survey at a glance: how many answered each question, and the average from 1 to 5. Every survey counts, handled or not.
  function summary(){
    const A = rows.filter(r => r.kind === 'survey' && r.answers).map(r => r.answers);
    $('fbSum').innerHTML = A.length ? `<section class="fb-sum"><h2>Survey: ${A.length} ${A.length === 1 ? 'response' : 'responses'}</h2><table><tr><th>Question</th><th>Average (1 to 5)</th><th>Agree</th><th class="b"></th></tr>${S.questions.filter(x => !x.text).map(x => {
      const v = A.map(a => +a[x.id]).filter(n => n >= 1 && n <= 5), m = v.length ? v.reduce((p, n) => p + n, 0) / v.length : 0;
      return `<tr><td>${esc(x.title)}</td><td>${v.length ? m.toFixed(1) : 'none yet'}</td><td>${v.length ? `${v.filter(n => n > 3).length} of ${v.length}` : ''}</td><td class="b"><i style="width:${m / 5 * 100}%"></i></td></tr>`; }).join('')}</table></section>` : '';
  }
  function render(){
    const open = rows.filter(r => !r.done_at), done = rows.length - open.length, list = showDone ? rows : open;
    $('fbAll').classList.toggle('hidden', !done); $('fbAll').textContent = showDone ? 'Hide done' : `Show done (${done})`;
    $('fbList').innerHTML = list.map(r => `<article class="${r.done_at ? 'done' : ''}" data-id="${esc(r.id)}">
      <div class="m"><b>${esc(KIND[r.kind] || r.kind)}</b><span>${when(r.created_at)}</span><span>${link(r)}</span></div>
      ${r.body ? `<p class="t">${esc(r.body)}</p>` : ''}${answers(r.answers)}
      <button class="btn sm" type="button"><i data-lucide="${r.done_at ? 'undo-2' : 'check'}"></i>${r.done_at ? 'Put back' : 'Mark done'}</button></article>`).join('')
      || `<p class="note">${rows.length ? 'Everything here is handled.' : 'Nothing yet. Comments show up here as students send them.'}</p>`;
    $('fbList').querySelectorAll('article button').forEach(b => b.onclick = () => mark(b.closest('article').dataset.id, b));
    icons();
  }
  async function mark(id, b){
    const r = rows.find(x => String(x.id) === id); b.disabled = true;
    const { error } = await (await Atlas.client()).rpc('atlas_feedback_done', { p_id: r.id, p_done: !r.done_at });
    if (error) { b.disabled = false; Admin.say('Could not save that: ' + error.message, 'err'); return; }
    r.done_at = r.done_at ? null : new Date().toISOString(); Admin.say(''); render();
  }
  async function start(){
    G = await Admin.gate(); if (!G) return;
    const { data, error } = await (await Atlas.client()).from('atlas_feedback').select('*').order('created_at', { ascending: false }).limit(500);
    if (error) { Admin.say(/PGRST205|42P01/.test(error.code) ? 'Student feedback is not switched on yet: the database step (20261224120000_atlas_feedback.sql) still has to be run.' : 'Could not load the feedback: ' + error.message, 'warn'); return; }
    rows = data || []; $('fbAll').onclick = () => { showDone = !showDone; render(); }; summary(); render();
  }
  return { start };
})();
