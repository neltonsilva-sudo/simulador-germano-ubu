// Interface: cartão de título, barra de vistas (câmeras das fotos), caminhar por nível, etiquetas dos equipamentos
// (projetadas sobre a cena) e cartão de informação ao clicar. Joystick na tela para celular.
import * as THREE from 'three';
import { buildPanels } from './panels.js?v=20261115121545';
import { buildEqScreen } from './eqscreen.js?v=20261115121545';
import { buildTraining } from './training.js?v=20261115121545';
import { buildTour } from './tour.js?v=20261115121545';
import { logEv, cmd, itemOf } from './sim.js?v=20261115121545';
import { SIM_URL } from './api.js?v=20261115121545';
import { buildRiskMap } from './riskmap.js?v=20261115121545';

const CSS = `
.s3flash{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:20;padding:8px 14px;border-radius:10px;font:600 13px system-ui;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.45);max-width:80vw}.s3flash.ok{background:rgba(31,138,91,.95)}.s3flash.no{background:rgba(160,40,30,.95)}
#ui [hidden]{display:none!important}
/* arrastar sobre a régua ou o 3D não deve selecionar texto (fica a seleção azul) */
.s3bar,.s3bar *,.s3tag,.s3flow,.s3help,canvas{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.s3card{flex:none;display:flex;flex-direction:column;justify-content:center;padding:0 12px 0 6px;margin-right:4px;border-right:1px solid rgba(29,39,51,.15);color:#1d2733}
.s3card b{display:block;font-size:13.5px;white-space:nowrap}.s3card small{color:#4a5866;font-size:11px;white-space:nowrap}
.s3bar{position:fixed;top:14px;left:14px;right:14px;z-index:5;display:flex;gap:6px;flex-wrap:nowrap;align-items:center;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin;padding:6px;border-radius:14px;background:rgba(255,255,255,.82);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 6px 22px rgba(0,0,0,.18)}
.s3bar>button{flex:none;white-space:nowrap}
.s3toast{position:fixed;top:72px;right:14px;z-index:20;max-width:360px;padding:10px 14px;border-radius:10px;background:rgba(14,24,38,.95);color:#dce6ee;font:13px/1.4 system-ui;box-shadow:0 8px 24px rgba(0,0,0,.4);border-left:4px solid #5cc6dc}
.s3vism{position:fixed;z-index:9;display:flex;flex-direction:column;gap:4px;padding:6px;border-radius:12px;background:rgba(255,255,255,.95);box-shadow:0 8px 24px rgba(0,0,0,.25);-webkit-user-select:none;user-select:none}
.s3vism button{border:0;border-radius:8px;padding:8px 12px;font:600 12.5px system-ui;background:#eef2f6;color:#1d2733;cursor:pointer;text-align:left;white-space:nowrap}.s3vism button:hover{background:#1f63b3;color:#fff}.s3bar .sp{flex:1 0 8px}
.s3bar #s3risk{display:flex;align-items:center;gap:8px;padding:7px 14px;border-radius:18px;color:#fff;font:700 12.5px system-ui;text-shadow:0 1px 2px rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.55);
  background:linear-gradient(160deg,rgba(120,128,140,.78),rgba(88,96,108,.66) 60%,rgba(120,128,140,.74));box-shadow:inset 0 1px 0 rgba(255,255,255,.55),inset 0 0 14px rgba(255,255,255,.12),0 3px 10px rgba(5,15,35,.22)}
.s3bar #s3risk svg{width:18px;height:18px;flex:none;filter:drop-shadow(0 1px 1px rgba(0,0,0,.3))}
.s3bar #s3risk[aria-pressed=true]{background:linear-gradient(160deg,rgba(90,150,255,.95),rgba(40,95,210,.85) 60%,rgba(90,150,255,.9));border-color:rgba(170,205,255,.8)}
.s3bar button,.s3lv button{border:0;border-radius:8px;padding:7px 11px;font:600 12.5px system-ui;background:#eef2f6;color:#1d2733;cursor:pointer}
.s3bar button[aria-pressed=true],.s3lv button[aria-pressed=true]{background:#1f63b3;color:#fff}
.s3lv{position:fixed;left:14px;bottom:16px;z-index:5;display:flex;gap:6px;flex-direction:column;padding:6px;border-radius:12px;background:rgba(255,255,255,.82);backdrop-filter:blur(14px)}
.s3tag{position:fixed;z-index:4;transform:translate(-50%,-100%);padding:3px 8px;border-radius:5px;background:#1f63b3;color:#fff;font:600 11.5px system-ui;white-space:nowrap;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.3)}
.s3tag.sel{background:#ffd24a;color:#1d2733;transform:translate(-50%,-100%) scale(1.25);z-index:5;box-shadow:0 0 0 3px rgba(255,210,74,.45)}
#s3somPop{position:fixed;z-index:30;width:260px;box-sizing:border-box;display:grid;gap:8px;padding:10px 12px;border-radius:10px;background:rgba(12,22,34,.96);border:1px solid rgba(92,198,220,.5);color:#fff;font:13px system-ui;box-shadow:0 10px 30px rgba(0,0,0,.45)}#s3somPop[hidden]{display:none}#s3somPop b{color:#ffd24a}#s3somPop small{color:#9fb0bd;font-size:11px;line-height:1.35}#s3somPop button{border:1px solid rgba(255,255,255,.25);background:#1f3a5c;color:#fff;border-radius:6px;padding:5px 8px;font:600 12px system-ui;cursor:pointer}#s3somPop [data-t].on{background:#1f6b45;border-color:#2fbf71}#s3somPop .vr{display:grid;grid-template-columns:30px 1fr 30px 52px;gap:6px;align-items:center}#s3somPop .vr button{padding:3px 0;font-size:16px}#s3somPop input{width:100%;accent-color:#5cc6dc}#s3somPop output{font:600 12px ui-monospace,monospace;color:#9fe8ff;text-align:right}
.s3tag:after{content:"";position:absolute;left:50%;top:100%;width:1px;height:14px;background:#1f63b3}
.s3info{position:fixed;left:14px;top:96px;z-index:6;width:min(360px,calc(100vw - 28px));padding:14px 16px;border-radius:12px;background:rgba(255,255,255,.9);backdrop-filter:blur(14px);box-shadow:0 8px 26px rgba(0,0,0,.22);color:#1d2733;font-size:13px;line-height:1.45}
.s3info h3{margin:0 0 4px;font-size:15px;color:#1f63b3}.s3info button{float:right;border:0;background:none;font-size:18px;cursor:pointer;color:#555}
.s3help{position:fixed;right:14px;top:72px;z-index:6;padding:8px 12px;border-radius:12px;background:rgba(255,255,255,.92);backdrop-filter:blur(14px);box-shadow:0 6px 22px rgba(0,0,0,.18);font-size:11.5px;color:#3a4652;max-width:260px;display:none}.s3help.on{display:block}
.s3joy{position:fixed;right:22px;bottom:22px;z-index:5;width:110px;height:110px;border-radius:50%;background:rgba(255,255,255,.35);border:2px solid rgba(255,255,255,.7);touch-action:none;display:none}
.s3joy i{position:absolute;left:35px;top:35px;width:40px;height:40px;border-radius:50%;background:rgba(31,99,179,.85)}
.s3op{position:fixed;right:14px;top:96px;z-index:5;width:330px;max-height:calc(100vh - 120px);overflow:auto;padding:12px 14px;border-radius:12px;background:rgba(255,255,255,.88);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 6px 22px rgba(0,0,0,.2);color:#1d2733;font-size:12.5px}
.s3op h4{margin:8px 0 4px;font-size:12.5px;color:#1f63b3;text-transform:uppercase;letter-spacing:.04em}.s3op .bal{display:grid;grid-template-columns:1fr auto;gap:2px 10px}.s3op .bal b{text-align:right;font-variant-numeric:tabular-nums}
.s3op .in{color:#0a7a3e}.s3op .out{color:#b4561a}.s3op input[type=range]{width:100%}.s3op .row{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:4px 0}
.s3op .eqs{display:flex;flex-wrap:wrap;gap:4px}.s3op .eqs button{border:0;border-radius:6px;padding:4px 7px;font:600 11px system-ui;cursor:pointer;color:#fff}
.s3op .ok{background:#1f8a5b}.s3op .warn{background:#d98a00}.s3op .crit{background:#d0362b}.s3op .off{background:#8a939b}
.s3op .al{border-left:3px solid #d98a00;padding:3px 6px;margin:3px 0;background:#fff6e5;border-radius:0 4px 4px 0}.s3op .al.crit{border-color:#d0362b;background:#fdeceb;color:#1d2733}
.s3op .go{border:0;border-radius:8px;padding:8px 10px;font:700 12.5px system-ui;cursor:pointer;width:100%;color:#fff}
.s3flow{position:fixed;z-index:4;transform:translate(-50%,-50%);padding:4px 9px;border-radius:6px;font:700 11.5px system-ui;white-space:nowrap;pointer-events:none;box-shadow:0 2px 8px rgba(0,0,0,.35);color:#fff;background:rgba(40,60,85,.92)}
.s3flow.in{background:#0e8a4a}.s3flow.out{background:#c2611c}.s3flow.area{background:rgba(16,32,56,.92);border:1px solid rgba(255,210,74,.7);color:#ffd24a;font-size:12.5px;padding:5px 11px}
.s3info .grid{display:grid;grid-template-columns:1fr auto;gap:2px 10px;margin:6px 0}.s3info .grid b{text-align:right}.s3info .act{display:flex;gap:6px;margin-top:8px}.s3info .act button{float:none;font:600 12px system-ui;border-radius:8px;padding:6px 10px;background:#eef2f6;color:#1d2733}
@media (max-width:860px){.s3op{top:auto;bottom:70px;right:8px;width:min(330px,calc(100vw - 16px));max-height:45vh}.s3bar{top:8px;left:8px;right:8px}.s3card small{display:none}.s3card b{font-size:12px}.s3joy{bottom:150px}}
`;

export function buildUI({ camera, controls, canvas, hotspots, setCam, setWalk, getWalk, CAMS, sim, flowLabels = [], pick = [], pickRoot = null, fieldBtns = [] }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const root = document.getElementById('ui');
  root.innerHTML = `<div class="s3bar" id="s3bar"><div class="s3card"><b>Simulador 3D · Setor 3 — Britagem e Peneiramento</b><small>Usina II · Germano · réplica 3D em escala real (modelo didático)</small></div><button id="s3vis" aria-expanded="false" title="Escolher uma vista">📷 Vistas ▾</button><button id="s3tour" style="background:#ffd24a;color:#1d2733">▶ Tour</button><button id="s3walk" aria-pressed="false">Caminhar</button><button id="s3tags" aria-pressed="true">Etiquetas</button><button id="s3real" aria-pressed="false" title="Modo realista: texturas escaneadas de materiais reais e céu real de pedreira (clique para alternar)">✨ Realista</button><button id="s3som" aria-pressed="true" title="Som ambiente da área (britadores, peneiras, correias) · liga no primeiro clique">🔊 Som</button><button id="s3trn" style="background:#2c6fd6;color:#fff" title="Treinamento em primeira pessoa: LOTO, cordão de emergência, Barmac e ronda de inspeção">🎓 Treinamento</button><span class="sp"></span><button id="s3risk" aria-pressed="false" title="Mostrar/ocultar o mapa de riscos do setor (NR-5)"><svg viewBox="0 0 24 24"><circle cx="7" cy="8" r="4" fill="#2e9d3a"/><circle cx="16.5" cy="7" r="3" fill="#d6261f"/><circle cx="9" cy="17" r="3.3" fill="#f2c40f"/><circle cx="17" cy="16" r="4.5" fill="#1f5fd1"/></svg>Mapa de Riscos</button><button id="s3hlp" aria-pressed="false" title="Como navegar">?</button><button id="s3back" style="background:#1f63b3;color:#fff" title="Ir para o simulador sem fechar o setor 3">◀ Simulador</button><button id="s3exit" style="background:#d0362b;color:#fff" title="Fechar o setor 3 e voltar ao simulador na visão geral">✕ Sair</button></div>
   <div class="s3lv" id="s3lv" hidden><button data-lv="2">Piso dos alimentadores (+14 m)</button><button data-lv="1">Piso das peneiras (+7,5 m)</button><button data-lv="0">Térreo</button></div>
   <div class="s3help" id="s3help">Arraste para girar · role para aproximar · <b>Caminhar</b>: W A S D ou setas, Shift corre, arraste para olhar. Clique numa etiqueta para ver o equipamento.</div>
   <div class="s3joy" id="s3joy"><i></i></div><div class="s3info" id="s3info" hidden></div>
   `;
  const $ = (s) => root.querySelector(s);
  // VISTAS num menu suspenso (a régua cabe inteira, com Mapa de Riscos e Sair sempre visíveis)
  const visMenu = document.createElement('div'); visMenu.className = 's3vism'; visMenu.hidden = true;
  visMenu.innerHTML = Object.entries(CAMS).map(([k, c]) => `<button data-cam="${k}">${c.label}</button>`).join(''); root.appendChild(visMenu);
  const visBtn = $('#s3vis'), closeVis = () => { visMenu.hidden = true; visBtn.setAttribute('aria-expanded', 'false'); };
  visBtn.addEventListener('click', (e) => { e.stopPropagation(); const r = visBtn.getBoundingClientRect(); visMenu.style.left = Math.max(8, r.left) + 'px'; visMenu.style.top = (r.bottom + 8) + 'px'; visMenu.hidden = !visMenu.hidden; visBtn.setAttribute('aria-expanded', String(!visMenu.hidden)); });
  visMenu.querySelectorAll('[data-cam]').forEach((b) => b.addEventListener('click', () => { setCam(b.dataset.cam); closeVis(); }));
  document.addEventListener('click', (e) => { if (!visMenu.hidden && !visMenu.contains(e.target)) closeVis(); });
  // Sair: avisa o simulador (outra aba) para voltar à visão geral e fecha esta aba; se o navegador não deixar fechar, abre o simulador
  // Voltar ao simulador sem fechar o setor 3: pede ao simulador (outra aba) que venha para a frente
  // ◀ Simulador: sai do gêmeo e volta à tela do simulador (traz a aba do simulador para a frente e fecha esta; se o navegador não deixar fechar, abre o simulador aqui)
  root.querySelector('#s3back').addEventListener('click', () => {
    try { const ch = new BroadcastChannel('setor3-sync'); ch.postMessage({ type: 'focus' }); ch.close(); } catch (e) { /* sem canal */ }
    setTimeout(() => { window.close(); setTimeout(() => { if (!window.closed) location.href = SIM_URL; }, 300); }, 80);
  });
  root.querySelector('#s3exit').addEventListener('click', () => {
    try { const ch = new BroadcastChannel('setor3-sync'); ch.postMessage({ type: 'exit' }); ch.close(); } catch (e) { /* sem canal */ }
    setTimeout(() => { window.close(); setTimeout(() => { if (!window.closed) location.href = SIM_URL; }, 300); }, 80);
  });
  $('#s3hlp').addEventListener('click', () => { const on = $('#s3help').classList.toggle('on'); $('#s3hlp').setAttribute('aria-pressed', on); });
  // mapa de riscos (NR-5): quadros de vidro sobre cada área do setor
  const risk = buildRiskMap(camera);
  const setRisk = (v) => { risk.setVisible(v); $('#s3risk').setAttribute('aria-pressed', v); try { localStorage.setItem('setor3.riscos', v ? '1' : '0'); } catch (e) { /* sem armazenamento */ } };
  $('#s3risk').addEventListener('click', () => setRisk(!risk.visible));
  try { if (new URLSearchParams(location.search).get('riscos') === '1' || localStorage.getItem('setor3.riscos') === '1') setRisk(true); } catch (e) { /* sem armazenamento */ }
  const lvBox = $('#s3lv');
  const refreshWalk = () => { const w = getWalk(); $('#s3walk').setAttribute('aria-pressed', w.walk); lvBox.hidden = !w.walk; lvBox.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.lv === w.level)); $('#s3joy').style.display = w.walk && matchMedia('(pointer:coarse)').matches ? 'block' : 'none'; };
  $('#s3walk').addEventListener('click', () => { setWalk(!getWalk().walk); refreshWalk(); });
  lvBox.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { setWalk(true, +b.dataset.lv); refreshWalk(); }));
  { const b = $('#s3real'); let on = !!window.__s3realOn; b.setAttribute('aria-pressed', on); b.addEventListener('click', () => { on = !on; b.setAttribute('aria-pressed', on); window.__s3real && window.__s3real(on); }); }
  /* som ambiente: o botão abre um painel com liga/desliga e volume (− / barra / +), lembrados neste navegador */
  { const b = $('#s3som'); let on = true, vol = .5; try { on = localStorage.getItem('s3som') !== '0'; const v = parseFloat(localStorage.getItem('s3somVol')); if (isFinite(v)) vol = Math.max(0, Math.min(1, v)); } catch (e) { /* */ }
    const pop = document.createElement('div'); pop.id = 's3somPop'; pop.hidden = true; root.appendChild(pop);
    pop.innerHTML = `<b>Som ambiente</b><button data-t></button><div class="vr"><button data-d="-1" title="Diminuir">−</button><input type="range" min="0" max="100" step="5" aria-label="Volume"><button data-d="1" title="Aumentar">+</button><output></output></div><small>Começa no primeiro clique na cena. Fone de ouvido dá a melhor sensação de espaço.</small>`;
    const rg = pop.querySelector('input'), out = pop.querySelector('output'), tg = pop.querySelector('[data-t]');
    const paint = () => { const p = Math.round(vol * 100); rg.value = p; out.textContent = p + ' %'; tg.textContent = on ? 'Ligado · clique para desligar' : 'Desligado · clique para ligar'; tg.className = on ? 'on' : '';
      b.textContent = !on || p === 0 ? '🔇 Som' : p < 40 ? '🔉 Som' : '🔊 Som'; b.setAttribute('aria-pressed', on && p > 0); };
    const setVol = (v) => { vol = Math.max(0, Math.min(1, v)); window.__s3somVol && window.__s3somVol(vol); try { localStorage.setItem('s3somVol', String(vol)); } catch (e) { /* */ } if (vol > 0 && !on) { on = true; window.__s3som && window.__s3som(true); } paint(); };
    b.addEventListener('click', (e) => { e.stopPropagation(); pop.hidden = !pop.hidden; if (!pop.hidden) { const r = b.getBoundingClientRect(); pop.style.left = Math.max(8, Math.min(innerWidth - 268, r.left)) + 'px'; pop.style.top = r.bottom + 6 + 'px'; } paint(); });
    tg.addEventListener('click', () => { on = !on; window.__s3som && window.__s3som(on); paint(); });
    rg.addEventListener('input', () => setVol(rg.value / 100));
    pop.querySelectorAll('[data-d]').forEach((x) => x.addEventListener('click', () => setVol(Math.round((vol + x.dataset.d * .1) * 20) / 20)));
    pop.addEventListener('click', (e) => e.stopPropagation()); document.addEventListener('click', () => { pop.hidden = true; });
    document.addEventListener('s3som', (e) => { if (e.detail && 'on' in e.detail) { on = !!e.detail.on; paint(); } }); paint(); }
  let showTags = true; $('#s3tags').addEventListener('click', () => { showTags = !showTags; $('#s3tags').setAttribute('aria-pressed', showTags); });
  // etiquetas projetadas
  const tags = hotspots.map((h) => { const d = document.createElement('div'); d.className = 's3tag'; d.textContent = h.tag; d.addEventListener('click', () => info(h)); root.appendChild(d); return { h, d }; });
  let infoTag = null;
  const fm = (v, d = 0) => (v == null || !isFinite(v) ? '–' : v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }));
  const stTxt = { ok: 'operando', warn: 'alerta', crit: 'crítico', off: 'desligado', mnt: 'em manutenção' };
  const info = (h) => { if (eqs && eqs.open(h.tag)) { $('#s3info').hidden = true; infoTag = null; return; } infoTag = h; renderInfo(); };
  let eqs = null;
  function renderInfo() {
    const el = $('#s3info'), h = infoTag; if (!h) return; el.hidden = false; const e = sim.eq[h.tag];
    const live = e ? `<div class="grid"><span>Estado</span><b>${stTxt[e.st]}</b><span>Vazão</span><b>${fm(e.flow)} t/h</b><span>Carga</span><b>${fm(e.load * 100)} %</b><span>Potência</span><b>${fm(e.kw)} kW</b>${e.k === 'pn' ? `<span>Eficiência de peneiramento</span><b>${fm(e.eff)} %</b>` : ''}<span>Vibração</span><b>${fm(e.vib, 1)} mm/s</b><span>Óleo / mancal</span><b>${fm(e.oil)} °C</b><span>Desgaste ${e.k === 'pn' ? 'do deck' : 'dos revestimentos'}</span><b>${fm(e.w)} %</b><span>Troca prevista</span><b>${isFinite(e.left) ? (e.left > 48 ? '≈ ' + fm(e.left / 24) + ' dias' : '≈ ' + fm(e.left) + ' h') : '–'}</b></div>
      ${e.mnt ? '<div class="act"><small style="color:#7fb8ff">🔒 Em manutenção · libere na tela do equipamento</small></div>' : '<div class="act"><button data-a="tog">' + (e.on ? 'Desligar' : 'Ligar') + '</button><button data-a="wear">Registrar troca</button></div>'}` : '';
    el.innerHTML = `<button aria-label="Fechar" data-a="x">×</button><h3>${h.tag}</h3><div style="color:#4a5866;margin-bottom:6px">${h.tipo}</div><div>${h.info}</div>${live}`;
    el.querySelectorAll('[data-a]').forEach((b) => b.onclick = () => { const a = b.dataset.a; if (a === 'x') { el.hidden = true; infoTag = null; return; } if (a === 'tog') { e.on = !e.on; logEv('Comando', `${h.tag} ${e.on ? 'ligado' : 'desligado'}`); sim.cmdEq && sim.cmdEq(h.tag, { on: e.on }); } if (a === 'wear') { e.w = 0; logEv('Manutenção', `${h.tag}: troca registrada`); sim.cmdEq && sim.cmdEq(h.tag, { troca: true }); } renderInfo(); });
  }
  // painéis do processo em cascata
  const flowEls = flowLabels.map((L) => { const d = document.createElement('div'); d.className = 's3flow ' + L.kind; try { d.textContent = L.text(sim.kpi); } catch (e) { /* sem dados ainda */ } root.appendChild(d); return { L, d }; });
  let tPanel = 0;
  eqs = buildEqScreen(root, sim, { fm, stTxt, logEv });
  window.__s3openEq = (t) => eqs.open(t);
  const trn = buildTraining({ root, scene: pickRoot && pickRoot.parent, camera, setCam, setWalk: (on, lv) => { setWalk(on, lv); try { refreshWalk(); } catch (e) { /* */ } }, eqs, logEv });
  $('#s3trn').addEventListener('click', () => trn.open());
  // clicar num item dos painéis: a câmera vai até o equipamento (ou fluxo), destaca-o no 3D e abre a tela dele
  const scene3 = pickRoot && pickRoot.parent; let hl = null, hlT = 0;
  const FLOWS = { '@circ': { look: [55, 5, 6], pos: [44, 14, 22], txt: 'Carga circulante: britado volta às peneiras pela correia de retorno', box: [[46, 0, 1], [64, 19, 13]] },
    '@prod': { look: [52, 1.5, 20.5], pos: [38, 8, 23.5], txt: 'Produto < 12,5 mm: correia de saída para a pilha de regularização', box: [[2, 0, 19.6], [66, 3, 21.6]] } };
  function highlight(min, max) {
    if (!scene3) return; if (hl) { scene3.remove(hl); hl = null; }
    hl = new THREE.Box3Helper(new THREE.Box3(new THREE.Vector3(...min), new THREE.Vector3(...max)), 0xffd24a); hl.material.depthTest = false; hl.material.transparent = true; hl.renderOrder = 999; scene3.add(hl); hlT = performance.now();
  }
  function focusTag(tag) {
    if (FLOWS[tag]) { const f = FLOWS[tag]; setCam({ pos: f.pos, look: f.look, fov: 60 }); highlight(...f.box); return; }
    const t = tag.replace('AL', 'PN'), h = hotspots.find((q) => q.tag === t), pk = pick.find((q) => q.tag === t);
    if (h) { const p = h.pos, kk = sim.eq[t] && sim.eq[t].k;
      // vistas a partir dos corredores livres (sem colunas/correias na frente)
      if (kk === 'cone') setCam({ pos: [p.x - 3.5, 2.4, 1.6], look: [p.x, 2.4, p.z], fov: 64 });
      else if (kk === 'vsi') { const dx = t === '03BR005' ? 1.1 : -4.2; /* 03BR005: vista de frente (a -4,2 m o Barmac 03BR004 ficava na frente da câmera) */ setCam({ pos: [p.x + dx, 2.3, 23.2], look: [p.x, 2.0, p.z], fov: 62 }); }
      else setCam({ pos: [Math.min(63, p.x + 3.5), p.y + 3.2, Math.min(23.2, p.z + 7.5)], look: [p.x, p.y, p.z], fov: 62 }); }
    if (pk && pk.box) highlight(pk.box.min.toArray(), pk.box.max.toArray());
    const tg = tags.find((q) => q.h.tag === t); if (tg) { tg.d.classList.add('sel'); setTimeout(() => tg.d.classList.remove('sel'), 4000); }
    eqs.open(t);
  }
  const panels = buildPanels(root, sim, { fm, stTxt, logEv, openInfo: (tag) => focusTag(tag) });
  const tour = buildTour(root, sim, { setCamTo: (c) => setCam(c), openEq: (t) => eqs.open(t), closeEq: () => eqs.close(), setWalk: (v) => { if (getWalk().walk !== v) { setWalk(v); refreshWalk(); } } });
  $('#s3tour').addEventListener('click', () => tour.active() ? tour.stop() : tour.start());
  // clique direto no equipamento 3D → tela do equipamento (sem arrastar)
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let down = null;
  const pickAt = (ev) => { const r = canvas.getBoundingClientRect(); ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
    const hits = pickRoot ? ray.intersectObject(pickRoot, true) : []; for (const h of hits.slice(0, 6)) { const p = h.point; let best = null, bv = Infinity;
      for (const q of pick) { const b = q.box; if (p.x > b.min.x - .3 && p.x < b.max.x + .3 && p.y > b.min.y - .3 && p.y < b.max.y + .3 && p.z > b.min.z - .3 && p.z < b.max.z + .3) { const v = (b.max.x - b.min.x) * (b.max.y - b.min.y) * (b.max.z - b.min.z); if (v < bv) { bv = v; best = q; } } }
      if (best) return best.tag; } return null; };
  canvas.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  // botões das botoeiras no 3D: clique executa o comando real (comando local, como no campo)
  const fRay = new THREE.Raycaster(), fN = new THREE.Vector2();
  const fieldHit = (ev) => { if (!fieldBtns.length) return null; const r = canvas.getBoundingClientRect(); fN.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); fRay.setFromCamera(fN, camera);
    const h = fRay.intersectObjects(fieldBtns, false)[0]; return h && h.distance < 25 ? h.object : null; };
  const flashEl = document.createElement('div'); flashEl.className = 's3flash'; flashEl.hidden = true; root.appendChild(flashEl);
  const flash = (m, ok) => { flashEl.textContent = m; flashEl.className = 's3flash ' + (ok ? 'ok' : 'no'); flashEl.hidden = false; clearTimeout(flashEl._t); flashEl._t = setTimeout(() => { flashEl.hidden = true; }, 3800); };
  const fieldAct = (m) => { const { tag, act, press } = m.userData, o = itemOf(tag); if (!o) return; const a = act === 'es' ? (o.es ? 'release' : 'estop') : act; const r = cmd(tag, a, 'L');
    if (press && act !== 'es' && act !== 'mode') { press.position.z -= .007; setTimeout(() => { press.position.z += .007; }, 170); }
    flash(`${tag} · ${r.ok ? '✓' : '✗'} ${r.msg}`, r.ok); eqs.open(tag); };
  canvas.addEventListener('pointerup', (e) => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; const fb = fieldHit(e); if (fb) { fieldAct(fb); return; } const t = pickAt(e); if (t) eqs.open(t); });
  let hoverT = 0; canvas.addEventListener('pointermove', (e) => { if (e.buttons || performance.now() - hoverT < 120) return; hoverT = performance.now(); canvas.style.cursor = fieldHit(e) || pickAt(e) ? 'pointer' : ''; });
  function panel() { if (infoTag && !$('#s3info').hidden) renderInfo(); }
  // joystick (celular)
  const joy = { f: 0, s: 0 }; const jz = $('#s3joy'), knob = jz.querySelector('i');
  const jmove = (e) => { const r = jz.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; let dx = t.clientX - (r.left + r.width / 2), dy = t.clientY - (r.top + r.height / 2); const L = Math.hypot(dx, dy), m = 40; if (L > m) { dx *= m / L; dy *= m / L; } knob.style.transform = `translate(${dx}px,${dy}px)`; joy.s = dx / m; joy.f = -dy / m; e.preventDefault(); };
  const jend = () => { knob.style.transform = ''; joy.f = joy.s = 0; };
  jz.addEventListener('touchstart', jmove, { passive: false }); jz.addEventListener('touchmove', jmove, { passive: false }); jz.addEventListener('touchend', jend);
  const v = new THREE.Vector3();
  // OCLUSÃO das etiquetas: raio da câmera até a etiqueta contra caixas simples (equipamentos + prédios do entorno);
  // a etiqueta some quando há algo na frente (barato: só testes raio × caixa)
  const occBoxes = pick.map((q) => ({ box: q.box, tag: q.tag })).concat((window.__ctxOcc || []).map((b) => ({ box: b, tag: null })));
  const oRay = new THREE.Ray(), hitP = new THREE.Vector3();
  const hidden = (pos, ownTag) => { const d = camera.position.distanceTo(pos); oRay.origin.copy(camera.position); oRay.direction.subVectors(pos, camera.position).normalize();
    for (const o of occBoxes) { if (o.tag && o.tag === ownTag) continue; if (o.box.containsPoint(pos)) continue; if (oRay.intersectBox(o.box, hitP) && camera.position.distanceTo(hitP) < d - .6) return true; } return false; };
  return {
    joy,
    update() {
      if (hl && performance.now() - hlT > 5000) { scene3.remove(hl); hl = null; } else if (hl) hl.material.opacity = .55 + .45 * Math.sin(performance.now() / 160);
      tPanel += 1; if (tPanel % 15 === 0) panel(); risk.update(); panels.update(tPanel); eqs.update(); trn.update(); const nowT = performance.now(); tour.update(Math.min(.1, (nowT - (this._lt || nowT)) / 1000)); this._lt = nowT;
      for (const { L, d } of flowEls) { v.copy(L.pos).project(camera); const fd = camera.position.distanceTo(L.pos); const vis = showTags && v.z < 1 && v.z > -1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 && (L.kind === 'area' || fd < 110) && !hidden(L.pos, null); d.style.display = vis ? 'block' : 'none'; if (vis) { d.style.left = (v.x * .5 + .5) * innerWidth + 'px'; d.style.top = (-v.y * .5 + .5) * innerHeight + 'px'; if (tPanel % 15 === 0) d.textContent = L.text(sim.kpi); } }
      for (const { h, d } of tags) {
        v.copy(h.pos).project(camera);
        const dist = camera.position.distanceTo(h.pos);
        const vis = showTags && v.z < 1 && v.z > -1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05 && dist < 70 && !hidden(h.pos, h.tag);
        d.style.display = vis ? 'block' : 'none';
        if (vis) { d.style.left = (v.x * .5 + .5) * innerWidth + 'px'; d.style.top = (-v.y * .5 + .5) * innerHeight - 14 + 'px'; d.style.opacity = Math.max(.35, 1 - dist / 80); }
      }
    },
  };
}
