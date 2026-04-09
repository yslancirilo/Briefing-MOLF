const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxb4EjGQt_aJJ61UTRiDx-lZq8j_RPPQBij3bZZynFrjym4VWj-Tj9drHOFWrtso4Zu/exec';

document.getElementById('year').textContent = new Date().getFullYear();

const form       = document.getElementById('formClinica');
const successMsg = document.getElementById('successMsg');
const btnSubmit  = form.querySelector('button[type="submit"]');

// Campos obrigatórios de texto/textarea
const REQUIRED_TEXT = ['p1_1','p1_2','p1_3','p1_4','p1_5','p2_1','p2_2','p2_4','p3_1','p3_2','p4_1','p4_2','p6_1','p6_2','p8'];
// Campos obrigatórios de radio
const REQUIRED_RADIO = ['p5_3','p5_4'];
// Campos obrigatórios de checkbox (pelo menos 1)
const REQUIRED_CHECK = ['p3_3','p4_3','p5_5','p7_1'];

function sanitize(str) {
  return String(str).replace(/[<>"'`]/g, '').trim().slice(0, 2000);
}

function setError(id, msg) {
  const err = document.getElementById('err-' + id);
  if (err) err.textContent = msg;
  const el = document.getElementById(id);
  if (el) el.classList.toggle('invalid', !!msg);
  const group = form.querySelector(`[id="${id}"]`);
  if (group && group.classList.contains('checkbox-group')) group.classList.toggle('invalid-group', !!msg);
  if (group && group.classList.contains('radio-group')) group.classList.toggle('invalid-group', !!msg);
}

function clearErrors() {
  [...REQUIRED_TEXT, ...REQUIRED_RADIO, ...REQUIRED_CHECK].forEach(id => setError(id, ''));
}

function getRadio(name) {
  const checked = form.querySelector(`input[name="${name}"]:checked`);
  return checked ? checked.value : '';
}

function getCheckboxes(name) {
  return [...form.querySelectorAll(`input[name="${name}"]:checked`)].map(el => el.value).join(', ');
}

function validate(data) {
  let ok = true;
  REQUIRED_TEXT.forEach(id => {
    if (!data[id] || data[id].length < 2) { setError(id, 'Por favor, responda esta pergunta.'); ok = false; }
  });
  REQUIRED_RADIO.forEach(id => {
    if (!data[id]) { setError(id, 'Selecione uma opção.'); ok = false; }
  });
  REQUIRED_CHECK.forEach(id => {
    if (!data[id]) { setError(id, 'Selecione ao menos uma opção.'); ok = false; }
  });
  return ok;
}

function submitViaIframe(data) {
  const iframe = document.createElement('iframe');
  iframe.name = 'hidden_iframe';
  iframe.style.display = 'none';
  document.body.appendChild(iframe);

  const hiddenForm = document.createElement('form');
  hiddenForm.method = 'POST';
  hiddenForm.action = APPS_SCRIPT_URL;
  hiddenForm.target = 'hidden_iframe';
  hiddenForm.style.display = 'none';

  Object.entries(data).forEach(([key, val]) => {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = key;
    input.value = val;
    hiddenForm.appendChild(input);
  });

  document.body.appendChild(hiddenForm);
  hiddenForm.submit();

  setTimeout(() => {
    document.body.removeChild(hiddenForm);
    document.body.removeChild(iframe);
  }, 5000);
}

form.addEventListener('submit', function (e) {
  e.preventDefault();
  clearErrors();

  const data = {
    p1_1: sanitize(document.getElementById('p1_1').value),
    p1_2: sanitize(document.getElementById('p1_2').value),
    p1_3: sanitize(document.getElementById('p1_3').value),
    p1_4: sanitize(document.getElementById('p1_4').value),
    p1_5: sanitize(document.getElementById('p1_5').value),
    p2_1: sanitize(document.getElementById('p2_1').value),
    p2_2: sanitize(document.getElementById('p2_2').value),
    p2_3: sanitize(document.getElementById('p2_3').value),
    p2_4: sanitize(document.getElementById('p2_4').value),
    p3_1: sanitize(document.getElementById('p3_1').value),
    p3_2: sanitize(document.getElementById('p3_2').value),
    p3_3: getCheckboxes('p3_3'),
    p4_1: sanitize(document.getElementById('p4_1').value),
    p4_2: sanitize(document.getElementById('p4_2').value),
    p4_3: getCheckboxes('p4_3'),
    p5_1: sanitize(document.getElementById('p5_1').value),
    p5_2: sanitize(document.getElementById('p5_2').value),
    p5_3: getRadio('p5_3'),
    p5_4: getRadio('p5_4'),
    p5_5: getCheckboxes('p5_5'),
    p6_1: sanitize(document.getElementById('p6_1').value),
    p6_2: sanitize(document.getElementById('p6_2').value),
    p6_3: sanitize(document.getElementById('p6_3').value),
    p7_1: getCheckboxes('p7_1'),
    p7_1_outros: sanitize(document.getElementById('p7_1_outros').value),
    p8:   sanitize(document.getElementById('p8').value),
    p9:   sanitize(document.getElementById('p9').value),
  };

  if (!validate(data)) return;

  btnSubmit.disabled    = true;
  btnSubmit.textContent = 'Enviando...';

  submitViaIframe(data);

  form.classList.add('hidden');
  successMsg.classList.remove('hidden');
});
