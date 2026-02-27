async function api(path, opts = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    ...opts,
  });
  const ct = res.headers.get('content-type') || '';
  const data = ct.includes('application/json') ? await res.json() : await res.text();
  if (!res.ok) {
    const msg = (data && data.error) ? data.error : (typeof data === 'string' ? data : 'Request failed');
    throw new Error(msg);
  }
  return data;
}

async function getMe() {
  try {
    return await api('/api/me');
  } catch {
    return { email: null, isAdmin: false };
  }
}

function fmtDate(iso) {
  try {
    return new Date(iso).toLocaleString(undefined, { year:'numeric', month:'short', day:'2-digit', hour:'2-digit', minute:'2-digit' });
  } catch { return iso; }
}

async function loadComments(memorialSlug, containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = '<div class="small">Loading comments…</div>';

  const me = await getMe();
  const { comments } = await api(`/api/comments/list?memorial=${encodeURIComponent(memorialSlug)}`);

  if (!comments.length) {
    el.innerHTML = '<div class="small">No comments yet.</div>';
    return;
  }

  el.innerHTML = '';
  for (const c of comments) {
    const row = document.createElement('div');
    row.className = 'comment';

    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.innerHTML = `<span>${escapeHtml(c.author_email || 'Unknown')}</span><span>${escapeHtml(fmtDate(c.created_at))}</span>`;

    const body = document.createElement('div');
    body.className = 'body';
    body.textContent = c.body;

    row.appendChild(meta);
    row.appendChild(body);

    if (me.isAdmin) {
      const actions = document.createElement('div');
      actions.style.marginTop = '10px';

      const del = document.createElement('button');
      del.className = 'btn btn-danger';
      del.textContent = 'Delete';
      del.onclick = async () => {
        if (!confirm('Delete this comment?')) return;
        await api('/api/comments/delete', { method: 'POST', body: JSON.stringify({ id: c.id }) });
        await loadComments(memorialSlug, containerId);
      };

      actions.appendChild(del);
      row.appendChild(actions);
    }

    el.appendChild(row);
  }
}

async function wireCommentForm(memorialSlug, formId, textareaId, statusId, listContainerId) {
  const form = document.getElementById(formId);
  const ta = document.getElementById(textareaId);
  const status = document.getElementById(statusId);
  if (!form || !ta) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = '';
    const body = (ta.value || '').trim();
    if (body.length < 3) {
      status.textContent = 'Please write at least 3 characters.';
      return;
    }
    if (body.length > 2000) {
      status.textContent = 'Please keep it under 2000 characters.';
      return;
    }

    try {
      await api('/api/comments/create', {
        method: 'POST',
        body: JSON.stringify({ memorial: memorialSlug, body })
      });
      ta.value = '';
      status.textContent = 'Posted.';
      if (listContainerId) await loadComments(memorialSlug, listContainerId);
    } catch (err) {
      status.textContent = err.message || 'Failed.';
    }
  });
}

function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
