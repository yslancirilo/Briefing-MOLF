const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxb4EjGQt_aJJ61UTRiDx-lZq8j_RPPQBij3bZZynFrjym4VWj-Tj9drHOFWrtso4Zu/exec';
const ADMIN_TOKEN     = 'ADM';
const ADMIN_USER      = 'admin';
const SESSION_KEY     = 'clinica_admin_session';

async function sha256(msg) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(msg));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

let REAL_HASH = '';
sha256('ADM').then(h => { REAL_HASH = h; });

function isLoggedIn() { return sessionStorage.getItem(SESSION_KEY) === '1'; }

function showPanel() {
  document.getElementById('loginSection').classList.add('hidden');
  document.getElementById('adminSection').classList.remove('hidden');
  loadRespostas();
}

function showLogin() {
  document.getElementById('loginSection').classList.remove('hidden');
  document.getElementById('adminSection').classList.add('hidden');
}

if (isLoggedIn()) showPanel();

document.getElementById('loginForm').addEventListener('submit', async function (e) {
  e.preventDefault();
  const user  = document.getElementById('adminUser').value.trim();
  const pass  = document.getElementById('adminPass').value;
  const errEl = document.getElementById('loginError');
  const hash  = await sha256(pass);

  if (user === ADMIN_USER && hash === REAL_HASH) {
    sessionStorage.setItem(SESSION_KEY, '1');
    errEl.textContent = '';
    showPanel();
  } else {
    errEl.textContent = 'Usuário ou senha incorretos.';
    document.getElementById('adminPass').value = '';
  }
});

document.getElementById('btnLogout').addEventListener('click', function () {
  sessionStorage.removeItem(SESSION_KEY);
  showLogin();
});

let allData = [];

async function loadRespostas() {
  const tbody = document.getElementById('tableBody');
  tbody.innerHTML = '<tr><td colspan="29" style="text-align:center;padding:24px;color:#999">Carregando...</td></tr>';
  document.getElementById('emptyMsg').classList.add('hidden');

  try {
    const url = `${APPS_SCRIPT_URL}?token=${encodeURIComponent(ADMIN_TOKEN)}`;
    const res  = await fetch(url, { redirect: 'follow' });
    const text = await res.text();
    const json = JSON.parse(text);
    if (json.status !== 'ok') throw new Error(json.message || 'Não autorizado');
    allData = json.data || [];
    renderTable(document.getElementById('searchInput').value.toLowerCase().trim());
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="29" style="text-align:center;padding:24px;color:#e53935">Erro: ${esc(err.message)}</td></tr>`;
  }
}

function formatDate(raw) {
  const d = new Date(raw);
  return isNaN(d) ? raw : d.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
}

function renderTable(filter = '') {
  const tbody      = document.getElementById('tableBody');
  const emptyMsg   = document.getElementById('emptyMsg');
  const totalCount = document.getElementById('totalCount');

  const filtered = filter
    ? allData.filter(r => Object.values(r).some(v => String(v).toLowerCase().includes(filter)))
    : allData;

  totalCount.textContent = `Total: ${allData.length} resposta(s)${filter ? ` — ${filtered.length} encontrada(s)` : ''}`;
  tbody.innerHTML = '';

  if (!filtered.length) { emptyMsg.classList.remove('hidden'); return; }
  emptyMsg.classList.add('hidden');

  filtered.forEach((r, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><span class="badge-num">${i + 1}</span></td>
      <td>${esc(formatDate(r.dataEnvio))}</td>
      <td>${esc(r.p1_1)}</td>
      <td>${esc(r.p1_2)}</td>
      <td>${esc(r.p1_3)}</td>
      <td>${esc(r.p1_4)}</td>
      <td>${esc(r.p1_5)}</td>
      <td>${esc(r.p2_1)}</td>
      <td>${esc(r.p2_2)}</td>
      <td>${esc(r.p2_3)}</td>
      <td>${esc(r.p2_4)}</td>
      <td>${esc(r.p3_1)}</td>
      <td>${esc(r.p3_2)}</td>
      <td>${esc(r.p3_3)}</td>
      <td>${esc(r.p4_1)}</td>
      <td>${esc(r.p4_2)}</td>
      <td>${esc(r.p4_3)}</td>
      <td>${esc(r.p5_1)}</td>
      <td>${esc(r.p5_2)}</td>
      <td>${esc(r.p5_3)}</td>
      <td>${esc(r.p5_4)}</td>
      <td>${esc(r.p5_5)}</td>
      <td>${esc(r.p6_1)}</td>
      <td>${esc(r.p6_2)}</td>
      <td>${esc(r.p6_3)}</td>
      <td>${esc(r.p7_1)}</td>
      <td>${esc(r.p7_1_outros)}</td>
      <td>${esc(r.p8)}</td>
      <td>${esc(r.p9)}</td>
    `;
    tbody.appendChild(tr);
  });
}

function esc(str) {
  return String(str ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

document.getElementById('searchInput').addEventListener('input', function () {
  renderTable(this.value.toLowerCase().trim());
});

document.getElementById('btnExport').addEventListener('click', function () {
  if (!allData.length) { alert('Nenhuma resposta para exportar.'); return; }

  const headers = [
    '#','Data',
    '1.1 O que é a Select Car','1.2 Serviços','1.3 Tempo','1.4 Como começou','1.5 Diferencial',
    '2.1 Por que mudar','2.2 O que não gosta','2.3 O que manter','2.4 Visão de futuro',
    '3.1 Cliente hoje','3.2 Cliente ideal','3.3 Preocupações',
    '4.1 Personalidade','4.2 Palavras da marca','4.3 Sensação',
    '5.1 Cores manter','5.2 Cores evitar','5.3 Discreto/Chamativo','5.4 Moderna/Clássica','5.5 Estilo de logo',
    '6.1 Marcas admiradas','6.2 Marcas não gosta','6.3 Restrições',
    '7.1 Aplicações','7.1 Outros usos',
    '8 Frase da marca','9 Extras'
  ];
  const rows = allData.map((r, i) => [
    i + 1, r.dataEnvio,
    r.p1_1, r.p1_2, r.p1_3, r.p1_4, r.p1_5,
    r.p2_1, r.p2_2, r.p2_3, r.p2_4,
    r.p3_1, r.p3_2, r.p3_3,
    r.p4_1, r.p4_2, r.p4_3,
    r.p5_1, r.p5_2, r.p5_3, r.p5_4, r.p5_5,
    r.p6_1, r.p6_2, r.p6_3,
    r.p7_1, r.p7_1_outros,
    r.p8, r.p9,
  ].map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';'));

  const csv  = '\uFEFF' + [headers.join(';'), ...rows].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `briefing-selectcar-${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById('btnClearAll').addEventListener('click', loadRespostas);
