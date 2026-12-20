import { RACES } from './tables.js';
import { generateNPC, generateLevel, formatHeight, formatNPC, formatNPCSummary, formatNPCSummaryHTML, formatNPCStats, formatNPCStatsHTML } from './generator.js';

const byId = id => document.getElementById(id);
const put = (id, value) => { byId(id).textContent = value; };
let currentNPC = null;
let currentLevel = null;
let selectedGender = 'both';

function modifier(value) {
  return value === 0 ? '—' : value > 0 ? '+' + value : String(value);
}

function renderNPC(npc) {
  byId('placeholder').hidden = true;
  byId('character').hidden = false;
  byId('copy').disabled = false;
  byId('copy-summary').disabled = false;
  byId('copy-stats').disabled = false;
  put('stats-copy-status', '');
  put('copy-status', '');
  put('identity', npc.race + ' · ' + npc.gender);
  put('physical', [formatHeight(npc.height), npc.weight + ' lb', npc.age + ' years old'].join(' · '));
  put('hand', npc.handedness === 'Ambidextrous' ? npc.handedness : npc.handedness + '-handed');
  put('trait', npc.trait);
  put('background', npc.background);
  for (const row of document.querySelectorAll('#score-rows tr')) {
    const key = row.dataset.score;
    for (let i = 0; i < npc.scores.length; i++) {
      const value = npc.scores[i][key];
      const cell = row.cells[i + 1];
      const isMod = key === 'racial' || key === 'aging';
      cell.textContent = isMod ? modifier(value) : value;
      cell.classList.toggle('positive', isMod && value > 0);
      cell.classList.toggle('negative', isMod && value < 0);
    }
  }
  put('weight-base', npc.baseWeight + ' lb');
  put('weight-racial', '× ' + npc.weightFactor);
  const percent = Math.round((npc.strengthFactor - 1) * 1000) / 10;
  put('weight-strength', modifier(percent) + (percent === 0 ? '' : '%'));
  put('weight-total', npc.weight + ' lb');
  put('age-base', npc.humanAge + ' years');
  put('age-racial', '× ' + npc.ageFactor);
  put('age-total', npc.age + ' years');
}

for (const [key, race] of Object.entries(RACES)) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = race.name;
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    currentNPC = generateNPC(key, selectedGender);
    renderNPC(currentNPC);
    for (const other of byId('race-buttons').children) other.setAttribute('aria-pressed', String(other === button));
  });
  byId('race-buttons').append(button);
}

for (const button of document.querySelectorAll('[data-gender]')) {
  button.addEventListener('click', () => {
    selectedGender = button.dataset.gender;
    for (const other of document.querySelectorAll('[data-gender]')) {
      other.setAttribute('aria-pressed', String(other === button));
    }
  });
}

for (const button of document.querySelectorAll('[data-level]')) {
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    currentLevel = generateLevel(button.dataset.level);
    put('level-output', currentLevel);
    for (const other of document.querySelectorAll('[data-level]')) other.setAttribute('aria-pressed', String(other === button));
    put('copy-status', '');
  });
}

byId('copy').addEventListener('click', async () => {
  if (!currentNPC) return;
  try {
    await navigator.clipboard.writeText(formatNPC(currentNPC, currentLevel));
    put('copy-status', 'NPC copied.');
  } catch {
    put('copy-status', 'Clipboard unavailable in this browser. Select and copy the character details instead.');
  }
});

async function copyDocumentLine(plain, html, statusId, label) {
  try {
    await navigator.clipboard.write([new ClipboardItem({
      'text/plain': new Blob([plain], { type: 'text/plain' }),
      'text/html': new Blob([html], { type: 'text/html' })
    })]);
    put(statusId, label + ' copied (Trebuchet MS, 12 pt).');
  } catch {
    try {
      await navigator.clipboard.writeText(plain);
      put(statusId, label + ' copied as plain text; font formatting is unavailable in this browser.');
    } catch {
      put(statusId, 'Clipboard unavailable in this browser.');
    }
  }
}

byId('copy-summary').addEventListener('click', async () => {
  if (!currentNPC) return;
  await copyDocumentLine(formatNPCSummary(currentNPC), formatNPCSummaryHTML(currentNPC), 'copy-status', 'NPC summary');
});

byId('copy-stats').addEventListener('click', async () => {
  if (!currentNPC) return;
  await copyDocumentLine(formatNPCStats(currentNPC), formatNPCStatsHTML(currentNPC), 'stats-copy-status', 'Stats');
});
