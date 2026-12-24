// Student feedback (launch meeting, Dec 24, 2026): a "Give feedback" link in the top bar of every student page. No sign-in and
// no name; a comment is saved with the page (and walk-through step) it was written on. Staff read them on admin/feedback.html.
// The link shows only once the database part is there (supabase/migrations/20261224120000_atlas_feedback.sql).
(() => {
  if (window.AtlasFeedback || !window.Atlas || Atlas.backend !== 'supabase' || window.ATLAS_EMBED) return;
  // Dr. Maykovich's survey is in feedback-questions.js; with it loaded the form has a second tab.
  const SURVEY = window.ATLAS_SURVEY || { questions: [], scale: [] }, QUESTIONS = SURVEY.questions, NOTE = 400;   // 11 notes of 400 fit the database's 8,000 characters
  const KINDS = [['mistake', 'Something looks wrong'], ['confusing', 'Something is confusing'], ['idea', 'An idea'], ['other', 'Something else']];
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const where = () => { try { return window.ClaudeNotesContext ? window.ClaudeNotesContext() : null; } catch (e) { return null; } };
  const page = () => (location.pathname.split('/').pop() || 'home.html') + location.search + location.hash;
  const title = () => { const c = where(), t = (document.title || '').replace(/, Histology Atlas$/, ''); return c && c.label ? `${t}, ${c.label}` : t; };
  const visitor = () => { const K = 'atlas-visitor'; try { let v = localStorage.getItem(K); if (!v) { v = crypto.randomUUID(); localStorage.setItem(K, v); } return v; } catch (e) { return null; } };
  const CSS = `
  #fbDlg{border:1px solid #cfd6df;border-radius:12px;padding:0;width:min(460px,calc(100vw - 24px));max-height:calc(100vh - 24px);color:#1b2430;background:#fff;font:15px/1.45 var(--sans,system-ui,sans-serif);box-shadow:0 14px 44px rgba(0,0,0,.28)}
  #fbDlg::backdrop{background:rgba(20,28,38,.45)}
  #fbDlg form{padding:18px 20px 20px;display:flex;flex-direction:column;gap:14px}
  #fbDlg header{display:flex;align-items:center;justify-content:space-between;gap:10px}
  #fbDlg h2{font-size:19px;margin:0}
  #fbDlg p{margin:0;color:#4d5a69;font-size:14px}
  #fbDlg fieldset{border:0;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
  #fbDlg legend{font-weight:600;padding:0;margin-bottom:6px}
  #fbDlg label{display:flex;align-items:center;gap:9px;min-height:32px;cursor:pointer}
  #fbDlg input[type=radio]{accent-color:#1f3a5f;width:17px;height:17px;margin:0;flex:none}
  #fbDlg textarea{width:100%;box-sizing:border-box;min-height:104px;resize:vertical;border:1px solid #8b98a8;border-radius:8px;padding:9px 11px;font:inherit}
  #fbDlg .fb-x{border:0;background:none;font-size:24px;line-height:1;width:40px;height:40px;cursor:pointer;color:#4d5a69}
  #fbDlg .fb-go{align-self:flex-end;min-height:42px;padding:0 20px;border:0;border-radius:8px;background:#1f3a5f;color:#fff;font:600 15px/1 inherit;font-family:inherit;cursor:pointer}
  #fbDlg .fb-go:disabled{opacity:.6}
  #fbDlg .fb-q{border-top:1px solid #dfe4ea;padding-top:14px}
  #fbDlg p.fb-qt{color:#1b2430;font-size:15px;margin-bottom:4px}
  #fbDlg details{margin-top:6px}#fbDlg summary{cursor:pointer;min-height:30px;color:#1f5fbf}#fbDlg .fb-q textarea{min-height:72px;margin-top:6px}
  #fbDlg .fb-err{color:#8a4b00;font-weight:600}
  #fbDlg .fb-tabs{display:flex;gap:6px}
  #fbDlg .fb-tabs button{border:1px solid #8b98a8;background:#fff;border-radius:16px;min-height:34px;padding:0 13px;font:inherit;font-size:14px;cursor:pointer}
  #fbDlg .fb-tabs button[aria-pressed=true]{background:#1f3a5f;border-color:#1f3a5f;color:#fff}
  html.ui .topbar button.fb-open{display:inline-flex;align-items:center;height:36px;padding:0 8px;border:0;background:none;border-radius:var(--r,6px);color:var(--ink-muted,#555);font:inherit;font-size:13.5px;cursor:pointer;white-space:nowrap}
  html.ui .topbar button.fb-open:hover{background:var(--paper-sunk,#eee);color:var(--ink,#111)}
  html.ui .topbar .fb-s{display:none}
  @media (max-width:520px){html.ui .topbar button.fb-open{padding:0 4px}html.ui .topbar .fb-l{display:none}html.ui .topbar .fb-s{display:inline}}`;
  let dlg = null, tab = 'comment', kept = {};
  const qHtml = (x, i) => `<fieldset class="fb-q"><legend>${x.text ? '' : i + 1 + '. '}${E(x.title)}</legend><p class="fb-qt">${E(x.q)}</p>${x.text ? `<textarea name="q_${E(x.id)}" maxlength="${NOTE}" aria-label="${E(x.q)}"></textarea>`
    : `${SURVEY.scale.map((o, n) => `<label><input type="radio" name="q_${E(x.id)}" value="${n + 1}">${n + 1}, ${E(o)}</label>`).join('')}
      <details><summary>Add a comment (optional)</summary>${x.note ? `<p>${E(x.note)}</p>` : ''}<textarea name="q_${E(x.id)}_note" maxlength="${NOTE}" aria-label="${E(x.note || 'Optional comment: ' + x.title)}"></textarea></details>`}</fieldset>`;
  function draw(){
    const survey = tab === 'survey';
    dlg.innerHTML = `<form><header><h2>Give feedback</h2><button type="button" class="fb-x" aria-label="Close">&times;</button></header>
      ${QUESTIONS.length ? `<div class="fb-tabs"><button type="button" data-t="comment" aria-pressed="${!survey}">A comment</button><button type="button" data-t="survey" aria-pressed="${survey}">Survey (${QUESTIONS.filter(x => !x.text).length} questions)</button></div>` : ''}
      ${survey ? `<p>${E(SURVEY.intro)} You can skip any question.</p>` + QUESTIONS.map(qHtml).join('') : `<fieldset><legend>What is it about?</legend>${KINDS.map(([v, l], i) => `<label><input type="radio" name="kind" value="${v}"${i ? '' : ' checked'}>${l}</label>`).join('')}</fieldset>
      <div><textarea name="body" maxlength="2000" aria-label="Your comment" placeholder="Tell us what you noticed"></textarea></div>
      <p>About: ${E(title())}. We save which page you were on.</p>`}
      <p>It's anonymous, so leave out names and anything about a patient.</p>
      <p class="fb-err" role="alert" hidden></p><button class="fb-go">Send</button></form>`;
    dlg.querySelector('.fb-x').onclick = () => dlg.close();
    const f = dlg.querySelector('form'); (kept[tab] || []).forEach(([k, v]) => { const x = f.elements[k]; if (x) x.value = v; if (/_note$/.test(k) && v) f.querySelector(`[name="${k}"]`).closest('details').open = true; });
    dlg.querySelectorAll('.fb-tabs button').forEach(b => b.onclick = () => { kept[tab] = [...new FormData(f)]; tab = b.dataset.t; draw(); dlg.scrollTop = 0; });
    dlg.querySelector('form').onsubmit = send;
  }
  async function send(e){
    e.preventDefault(); const f = e.target, d = new FormData(f), err = f.querySelector('.fb-err'), go = f.querySelector('.fb-go'), survey = tab === 'survey';
    const body = survey ? null : String(d.get('body') || '').trim(), answers = {};
    if (survey) QUESTIONS.forEach(x => [x.id, x.id + '_note'].forEach(k => { const v = String(d.get('q_' + k) || '').trim(); if (v) answers[k] = k === x.id && !x.text ? +v : v; }));
    const fail = m => { err.textContent = m; err.hidden = false; go.disabled = false; go.textContent = 'Send'; };
    if (survey ? !Object.keys(answers).length : !body) return fail(survey ? 'Answer at least one question first.' : 'Write a comment first.');
    go.disabled = true; go.textContent = 'Sending...'; err.hidden = true;
    try {
      const { error } = await (await Atlas.client()).rpc('atlas_send_feedback', { p_kind: survey ? 'survey' : d.get('kind'), p_body: body, p_page: page(), p_title: title(), p_visitor: visitor(), p_answers: survey ? answers : null });
      if (error) return fail(error.code === '23514' ? error.message + '.' : 'That did not send. Check your connection and try again.');
      kept[tab] = null; dlg.innerHTML = '<form method="dialog"><h2>Thank you</h2><p>We got it, and someone on the team will read it.</p><button class="fb-go">Close</button></form>'; dlg.querySelector('button').focus();
    } catch (x) { fail('That did not send. Check your connection and try again.'); }
  }
  function open(){
    if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'fbDlg'; dlg.setAttribute('aria-label', 'Give feedback'); document.body.append(dlg);
      dlg.addEventListener('keydown', e => e.stopPropagation());   // the slide viewer listens for single keys
      dlg.addEventListener('click', e => { if (e.target === dlg) { const r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close(); } }); }
    tab = 'comment'; draw(); dlg.showModal();
  }
  async function start(){
    const bar = document.querySelector('.topbar'); if (!bar || bar.querySelector('.fb-open')) return;
    try { const { data, error } = await (await Atlas.client()).rpc('atlas_feedback_open'); if (error || data !== true) return; } catch (e) { return; }
    const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'fb-open'; b.innerHTML = '<span class="fb-l">Give feedback</span><span class="fb-s">Feedback</span>'; b.onclick = open;
    const f = document.getElementById('facultyLink'); if (f) f.before(b); else bar.append(b);
  }
  window.AtlasFeedback = { open };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
