(function () {
  'use strict';
  const app = document.getElementById('app');
  const KEY = 'gymarcade_poc_v1';

  /* ---------- state (localStorage only, so the demo feels alive) ---------- */
  const fresh = () => ({
    loggedIn: false, points: 62, workouts: 18, streak: 6, pbs: 3,
    hist: Object.fromEntries(MACHINES.map(m => [m.id, m.history.map(h => ({ ...h }))])),
    redeemed: [], fav: ['speedway'],
    quests: { sets: 1, machines: ['skee'], pb: 0, claimed: [] }
  });
  let S;
  try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = fresh(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  /* ---------- helpers ---------- */
  const M = id => MACHINES.find(m => m.id === id);
  const pbReps = m => Math.max(0, ...S.hist[m.id].map(h => h.bestSet));
  const pbWeight = m => Math.max(0, ...S.hist[m.id].map(h => h.weight));
  const lastUsed = m => (S.hist[m.id][0] ? S.hist[m.id][0].ago : 'Never');
  const lastDate = m => (S.hist[m.id][0] ? S.hist[m.id][0].date : '');
  const nav = h => { if (location.hash === h) render(); else location.hash = h; };

  const tk = (s = 18) => `<svg class="tk" viewBox="0 0 24 24" width="${s}" height="${s}"><path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z" fill="#ffc928" stroke="#7a4a00" stroke-width="1.6" stroke-linejoin="round"/><path d="M10 8.5v7" stroke="#7a4a00" stroke-width="1.4" stroke-dasharray="1.6 1.6"/></svg>`;
  const ic = {
    home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    machines: '<path d="M6 7v10M3 9.5v5M18 7v10M21 9.5v5M6 12h12"/>',
    rewards: '<rect x="3" y="8" width="18" height="13" rx="1"/><path d="M12 8v13M3 13h18M12 8C10 3 5 4 7 8M12 8c2-5 7-4 5 0"/>',
    profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 5-6 8-6s7 1 8 6"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M16 16l5 5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'
  };
  const svg = (n, s = 24, extra = '') => `<svg class="ic" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${ic[n]}</svg>`;

  function qrSvg(text) {
    const q = qrcode(0, 'M'); q.addData(text); q.make();
    return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  }

  const art = (m, cls = '') => m.img
    ? `<img class="mimg ${cls}" src="${m.img}" style="object-position:${m.pos}% 50%" alt="${m.name}">`
    : `<div class="mart ${cls}" style="background:${m.art.grad}"><span>${m.art.emoji}</span></div>`;

  const SKY = (() => {
    let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    let o = '', x = 0; const W = 430, H = 130, cols = ['#3b2a7a', '#5a2f8e', '#2a3a9a', '#7a2f8e', '#1f4fb0'];
    while (x < W) {
      const w = 14 + Math.floor(r() * 5) * 4, h = 30 + Math.floor(r() * 85);
      o += `<rect x="${x}" y="${H - h}" width="${w}" height="${h}" fill="${cols[Math.floor(r() * cols.length)]}"/>`;
      for (let wy = H - h + 6; wy < H - 4; wy += 8) for (let wx = x + 3; wx < x + w - 3; wx += 6) if (r() > .55) o += `<rect x="${wx}" y="${wy}" width="3" height="4" fill="${r() > .5 ? '#ffc928' : '#ff5fa8'}"/>`;
      x += w + 2;
    }
    for (let i = 0; i < 24; i++) o += `<rect x="${Math.floor(r() * W)}" y="${Math.floor(r() * 50)}" width="2" height="2" fill="#fff" opacity=".7"/>`;
    return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges">${o}</svg>`);
  })();
  const sky = () => `<div class="sky" style="background-image:url('${SKY}')"></div>`;
  const topbar = (title, right = '', left = '') => `${sky()}<header class="topbar">${left}<h1 class="display">${title}</h1>${right}</header>`;
  const ptsChip = () => `<a class="chip" href="#/rewards">${tk(18)}<b>${S.points}</b></a>`;

  function toast(msg) {
    document.querySelectorAll('.toast').forEach(t => t.remove());
    const t = document.createElement('div'); t.className = 'toast display'; t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2200);
  }
  function modal(html) {
    closeModal();
    const d = document.createElement('div'); d.className = 'modal-back'; d.id = 'modal';
    d.innerHTML = `<div class="sheet">${html}</div>`;
    d.addEventListener('click', e => { if (e.target === d) closeModal(); });
    document.body.appendChild(d);
  }
  function closeModal() { const m = document.getElementById('modal'); if (m) m.remove(); }

  /* ---------- views ---------- */
  function tabbar(active) {
    const items = [['home', 'Home', '#/home'], ['machines', 'Machines', '#/machines'], ['rewards', 'Rewards', '#/rewards'], ['profile', 'Profile', '#/profile']];
    return `<nav class="tabbar">${items.map(([k, l, h]) => `<a href="${h}" class="${active === k ? 'on' : ''}">${svg(k, 24)}<span>${l}</span></a>`).join('')}</nav>`;
  }

  function loginView() {
    return `<main class="login">
      <div class="login-hero"><img src="assets/lobby.webp" alt=""><div class="fade"></div></div>
      <div class="login-body">
        <div class="logo display"><span class="inv">👾</span><div>GYM<br><em>ARCADE</em></div></div>
        <p class="sub">Lift. Play. Earn tickets.</p>
        <form id="loginForm" class="card form">
          <label>Email<input type="email" value="${USER.email}" autocomplete="off"></label>
          <label>Password<input type="password" value="password" autocomplete="off"></label>
          <button class="btn big" type="submit">PRESS START ▶</button>
          <p class="hint">Demo login. Any email and password work.</p>
        </form>
      </div></main>`;
  }

  function homeView() {
    const used = MACHINES.filter(m => S.hist[m.id].length).length;
    const qs = QUESTS.map(q => {
      const v = q.id === 'sets' ? S.quests.sets : q.id === 'mach' ? S.quests.machines.length : S.quests.pb;
      const done = v >= q.target, claimed = S.quests.claimed.includes(q.id);
      const pct = Math.min(100, v / q.target * 100);
      return `<div class="quest ${claimed ? 'claimed' : ''}"><div class="q-main"><b>${q.title}</b><div class="bar"><i style="width:${pct}%"></i></div><small>${Math.min(v, q.target)} / ${q.target}</small></div>
        ${claimed ? '<span class="done">✓</span>' : done ? `<button class="btn sm" data-act="claim" data-v="${q.id}">+${q.reward} ${tk(14)}</button>` : `<span class="rw">+${q.reward} ${tk(14)}</span>`}</div>`;
    }).join('');
    return `<main class="view">${topbar('MY PASS <span class="spark">✦</span>', `<span class="dumb">${svg('machines', 30)}</span><a class="gear" href="#/profile">${svg('gear', 22)}</a>`)}
      <section class="card profile">
        <div class="avatar display">MR</div>
        <div class="p-info"><h2>${USER.name}</h2><div class="muted">Age ${USER.age} &nbsp;|&nbsp; ${USER.weight} kg</div><div class="goal">Goal <b>${USER.goal}</b></div></div>
      </section>
      <section class="card pass">
        <div class="pass-h display"><span>👑 GYM MEMBERSHIP</span><span class="tier">${USER.tier}</span></div>
        <div class="qr-wrap"><div class="qr-box">${qrSvg('GYMARCADE|MEMBER|' + USER.memberId + '|' + USER.name)}</div><i></i></div>
        <p class="muted center">Scan this code for gym entry and at machines to save your progress.</p>
        <div class="muted center small">${USER.memberId} &nbsp;·&nbsp; Member since ${USER.since}</div>
      </section>
      <a href="#/rewards" class="card points"><span class="p-ic">${tk(40)}</span><div><small class="display">YOUR POINTS</small><div class="big display">${S.points}</div></div><span class="arrow">›</span></a>
      <section class="stats">
        <div class="card stat"><div>📊</div><b>${used}</b><span>Machines Used</span></div>
        <div class="card stat"><div>🔥</div><b>${S.workouts}</b><span>Workouts This Month</span></div>
        <div class="card stat"><div>🏆</div><b>${S.pbs}</b><span>Personal Bests</span></div>
        <div class="card stat"><div>📅</div><b>${S.streak}</b><span>Day Streak</span></div>
      </section>
      <h3 class="sec display">DAILY QUESTS</h3>
      <section class="card quests">${qs}</section>
    </main>`;
  }

  let FILTER = 'All', QUERY = '';
  function machineCards() {
    const list = MACHINES.filter(m => (FILTER === 'All' || m.muscle === FILTER) && (m.name + m.game).toLowerCase().includes(QUERY.toLowerCase()));
    if (!list.length) return '<p class="empty">No machines found.</p>';
    return list.map(m => `<a class="card mcard ${S.fav.includes(m.id) ? 'isfav' : ''}" href="#/machine/${m.id}">
      ${art(m)}${S.fav.includes(m.id) ? '<span class="fav">★</span>' : ''}
      <div class="mc-body"><b>${m.name}</b><span class="rule">${tk(14)} 1 ticket = ${m.rpt} reps</span></div></a>`).join('');
  }
  const chips = (list, cur, act) => list.map(c => `<button class="fchip ${c === cur ? 'on' : ''}" data-act="${act}" data-v="${c}">${c}</button>`).join('');
  function machinesView() {
    return `<main class="view">${topbar('MACHINES', `<button class="gear" data-act="togglesearch">${svg('search', 22)}</button>`)}
      <div class="searchbar ${QUERY ? 'show' : ''}" id="sbar">${svg('search', 20)}<input id="q" placeholder="Search machines or games" value="${QUERY.replace(/"/g, '&quot;').replace(/</g, '&lt;')}"></div>
      <div class="chips" id="mchips">${chips(MUSCLES, FILTER, 'filter')}</div>
      <section class="grid" id="mgrid">${machineCards()}</section></main>`;
  }

  let MTAB = 'Overview';
  function machineBody(m) {
    if (MTAB === 'History') {
      const rows = S.hist[m.id];
      const last = rows.slice(0, 6).reverse(), mx = Math.max(...last.map(h => h.totalReps), 1);
      return `<h3 class="sec display">PROGRESS (TOTAL REPS)</h3>
        <div class="card chart">${last.map(h => `<div class="col"><i style="height:${Math.max(8, h.totalReps / mx * 100)}%"></i><small>${h.date}</small></div>`).join('')}</div>
        <h3 class="sec display">PAST WORKOUTS</h3>
        ${rows.map(h => `<div class="card hrow"><div><b>${h.date}</b><small>${h.ago}</small></div>
          <div class="h-mid"><span>${h.reps.join(' · ')} reps</span><small>${h.weight} kg · ${h.sets} sets</small></div>
          <div class="h-tk">+${h.tickets} ${tk(16)}</div></div>`).join('')}`;
    }
    if (MTAB === 'Tips') {
      return `<h3 class="sec display">PRO TIPS</h3>${m.tips.map((t, i) => `<div class="card tip"><span class="tn display">${i + 1}</span><div><b>${t[0]}</b><p>${t[1]}</p></div></div>`).join('')}
        <div class="card tip auto"><span class="tn">💾</span><div><b>Auto save</b><p>Your reps are saved automatically when you finish a set. You can pause any time.</p></div></div>`;
    }
    const rows = [1, 2, 3, 4, 5].map(n => `<tr><td>${n * m.rpt} reps</td><td>=</td><td>${n} ticket${n > 1 ? 's' : ''} ${tk(14)}</td></tr>`).join('');
    return `<div class="card trio">
        <div>${tk(26)}<b>1 ticket</b><small>= ${m.rpt} reps</small></div>
        <div><span class="e">🏆</span><b>${pbReps(m)} reps</b><small>Best set</small></div>
        <div><span class="e">🏋️</span><b>${pbWeight(m)} kg</b><small>Best weight</small></div>
        <div><span class="e">🕒</span><b>${lastUsed(m)}</b><small>${lastDate(m)}</small></div>
      </div>
      <h3 class="sec display">ABOUT</h3><p class="about">${m.about}</p>
      <h3 class="sec display">🎮 HOW IT WORKS · ${m.game}</h3>
      ${m.how.map((s, i) => `<div class="step"><span class="tn display">${i + 1}</span><div><b>${s[0]}</b><p>${s[1]}</p></div></div>`).join('')}
      <h3 class="sec display red">REDEEM GUIDE</h3>
      <div class="card guide"><table>${rows}</table>
        <div class="bonus">⭐ ${m.bonus}</div>
        <div class="bonus">🏆 New personal best in a set = +2 bonus tickets.</div></div>`;
  }
  function machineView(id) {
    const m = M(id); if (!m) return homeView();
    const fav = S.fav.includes(m.id);
    return `<main class="view machine">${sky()}
      <header class="topbar t3"><a class="rbtn" href="#/machines">${svg('back', 22)}</a><h1 class="display">${m.name}</h1>
        <button class="rbtn" data-act="fav" data-v="${m.id}">${svg('star', 22, fav ? 'fill="#ffc928" style="color:#ffc928"' : '')}</button></header>
      <div class="hero frame">${art(m)}</div>
      <div class="mtitle"><span class="gtag">🎮 ${m.game}</span><p class="tag">${m.tagline}</p></div>
      <div class="seg" id="mseg">${['Overview', 'History', 'Tips'].map(t => `<button class="${MTAB === t ? 'on' : ''}" data-act="mtab" data-v="${t}">${t}</button>`).join('')}</div>
      <div id="mbody">${machineBody(m)}</div>
      <div class="cta"><a class="btn big" href="#/set/${m.id}">START SET ▶</a></div></main>`;
  }

  let SHOPCAT = 'All';
  function shopCards() {
    return SHOP.filter(i => SHOPCAT === 'All' || i.cat === SHOPCAT).map(i => {
      const can = S.points >= i.cost;
      return `<div class="card item"><div class="i-art"><span>${i.emoji}</span></div>
        <b>${i.name}</b><small>${i.sub}</small><div class="cost display">${tk(16)} ${i.cost}</div>
        <button class="btn sm ${can ? '' : 'off'}" data-act="redeemAsk" data-v="${i.id}">${can ? 'Redeem' : 'Need ' + (i.cost - S.points) + ' more'}</button></div>`;
    }).join('');
  }
  function rewardsView() {
    return `<main class="view">${topbar('REWARDS SHOP', `<div class="chip" id="shopPts">${tk(18)}<b>${S.points}</b></div>`)}
      <div class="chips" id="schips">${chips(SHOP_CATS, SHOPCAT, 'shopcat')}</div>
      <section class="grid" id="sgrid">${shopCards()}</section></main>`;
  }

  function profileView() {
    const v = S.redeemed.length ? S.redeemed.map(r => `<button class="card vrow" data-act="voucher" data-v="${r.code}"><span class="ve">${r.emoji}</span><div><b>${r.name}</b><small>${r.code} · ${r.date}</small></div><span class="arrow">›</span></button>`).join('') : '<p class="empty">No rewards redeemed yet. Earn tickets and visit the shop!</p>';
    return `<main class="view">${topbar('PROFILE', ptsChip())}
      <section class="card profile"><div class="avatar display">MR</div>
        <div class="p-info"><h2>${USER.name}</h2><div class="muted">${USER.email}</div><div class="goal">${USER.tier} member since ${USER.since}</div></div></section>
      <h3 class="sec display">MY VOUCHERS</h3>${v}
      <h3 class="sec display">SETTINGS</h3>
      <button class="card srow" data-act="reset">♻️ Reset demo data</button>
      <button class="card srow red" data-act="logout">🚪 Log out</button>
      <p class="hint center">Gym Arcade · proof of concept · all data is fake</p></main>`;
  }

  /* ---------- set tracker ---------- */
  let SET = null, timer = null;
  const stopRun = () => { if (timer) { clearInterval(timer); timer = null; } };

  function setView(id) {
    const m = M(id); if (!m) return homeView();
    if (!SET || SET.id !== id) {
      SET = { id, n: 1, total: 3, reps: m.rpt * 2, weight: m.startWeight, phase: 'setup', results: [], count: 0, last: null };
    }
    const seg = Array.from({ length: SET.total }, (_, i) => `<i class="${i < SET.n - 1 || SET.phase === 'done' ? 'full' : i === SET.n - 1 ? 'cur' : ''}"></i>`).join('');
    const head = `${sky()}<header class="topbar t3"><a class="rbtn" href="#/machine/${m.id}">${svg('back', 22)}</a>
      <div class="c"><h1 class="display">${m.name}</h1><small class="display">${SET.phase === 'done' ? 'WORKOUT COMPLETE' : `SET ${SET.n} / ${SET.total}`}</small></div><span class="rbtn ghostbtn"></span></header>
      <div class="segbar">${seg}</div>`;
    if (SET.phase === 'done') {
      const tot = SET.results.reduce((a, r) => a + r.tickets, 0), reps = SET.results.reduce((a, r) => a + r.reps, 0);
      return `<main class="view setv">${head}<div class="stage">${art(m)}</div>
        <div class="card summary"><h2 class="display">🏁 NICE WORK!</h2>
          <div class="sumrow">${SET.results.map((r, i) => `<div><small>Set ${i + 1}</small><b>${r.reps} reps</b><span>${r.weight} kg</span></div>`).join('')}</div>
          <div class="total display">${reps} reps · +${tot} ${tk(22)}</div></div>
        <div class="cta"><a class="btn big" href="#/machine/${m.id}">BACK TO MACHINE</a><a class="btn big ghost" href="#/rewards">GO TO REWARDS SHOP</a></div></main>`;
    }
    const est = Math.floor(SET.reps / m.rpt);
    const running = SET.phase === 'running';
    const stage = running
      ? `<div class="stage run">${art(m)}<div class="runbox"><div class="cnt display"><span id="cnt">0</span><small>/ ${SET.reps} REPS</small></div>
          <div class="track"><div class="fill" id="bar"></div><span class="spr" id="spr">${m.sprite}</span><span class="goalmk">${m.finish}</span></div></div></div>`
      : `<div class="stage">${art(m)}<div class="bubble display">HOW MANY REPS<br>DO YOU WANT TO DO?</div></div>`;
    const controls = running ? `<div class="cta"><button class="btn big ghost" data-act="cancel">STOP</button></div>` : `
      <div class="steppers">
        <div class="stepper"><button data-act="reps" data-v="-1">−</button><div><b class="display">${SET.reps}</b><small>REPS</small></div><button data-act="reps" data-v="1">+</button></div>
        <div class="stepper w"><button data-act="wt" data-v="-2.5">−</button><div><b class="display">${SET.weight}</b><small>KG</small></div><button data-act="wt" data-v="2.5">+</button></div>
      </div>
      <div class="qpick">${[m.rpt, m.rpt * 2, m.rpt * 3, m.rpt * 4].map(r => `<button class="${SET.reps === r ? 'on' : ''}" data-act="repset" data-v="${r}">${r}</button>`).join('')}</div>
      <div class="card est"><small class="display">ESTIMATED REWARD</small><div class="display">${tk(24)} ${est} ticket${est === 1 ? '' : 's'}</div>${SET.reps > pbReps(m) ? '<span class="pbtag">NEW PB BONUS +2</span>' : ''}</div>
      <div class="card tipsbox"><small class="display">TIPS</small>
        <div><span>💪</span><p><b>Good Form</b>Full range of motion, controlled movement.</p></div>
        <div><span>⏱️</span><p><b>Take Your Time</b>You can pause anytime.</p></div>
        <div><span>📊</span><p><b>Your Progress</b>Reps are saved automatically when you complete the set.</p></div></div>
      <div class="cta"><button class="btn big" data-act="go">START SET ▶</button></div>`;
    return `<main class="view setv">${head}${stage}${controls}</main>`;
  }

  function startRun() {
    const m = M(SET.id); SET.phase = 'running'; SET.count = 0; render();
    const ms = Math.max(60, Math.min(160, 3200 / SET.reps));
    timer = setInterval(() => {
      SET.count++;
      const c = document.getElementById('cnt'), b = document.getElementById('bar'), s = document.getElementById('spr');
      const p = SET.count / SET.reps * 100;
      if (c) c.textContent = SET.count; if (b) b.style.width = p + '%'; if (s) s.style.left = `calc(${p}% - ${p * 0.3}px)`;
      if (SET.count >= SET.reps) { stopRun(); setTimeout(completeSet, 350); }
    }, ms);
    void m;
  }

  function completeSet() {
    const m = M(SET.id);
    const tickets = Math.floor(SET.reps / m.rpt);
    const curPB = Math.max(pbReps(m), ...SET.results.map(r => r.reps));
    const pb = SET.reps > curPB;
    const bonus = pb ? 2 : 0;
    S.points += tickets + bonus; S.quests.sets++;
    if (pb) { S.pbs++; S.quests.pb++; }
    if (!S.quests.machines.includes(m.id)) S.quests.machines.push(m.id);
    SET.results.push({ reps: SET.reps, weight: SET.weight, tickets: tickets + bonus });
    SET.last = { tickets, bonus, pb, reps: SET.reps, weight: SET.weight };
    SET.phase = 'result'; save();
    if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
    render();
    const last = SET.n >= SET.total;
    const rain = Array.from({ length: 16 }, () => `<span style="left:${Math.random() * 100}%;animation-delay:${Math.random() * .8}s;animation-duration:${1.4 + Math.random()}s">🎟️</span>`).join('');
    modal(`<div class="rain">${rain}</div><div class="result center"><h2 class="display">${last ? 'LAST SET DONE!' : 'SET COMPLETE!'}</h2>
      <div class="gain display">+${tickets + bonus} ${tk(40)}</div>
      ${pb ? '<div class="pbtag big">🏆 NEW PERSONAL BEST! +2 BONUS</div>' : ''}
      <p class="muted">${SET.last.reps} reps · ${SET.last.weight} kg · ${tickets} ticket${tickets === 1 ? '' : 's'} earned</p>
      <p class="muted small">Balance: <b>${S.points}</b> tickets</p>
      <button class="btn big" data-act="next">${last ? 'FINISH WORKOUT' : 'NEXT SET ▶'}</button></div>`);
  }

  function finishWorkout() {
    const m = M(SET.id);
    const reps = SET.results.map(r => r.reps);
    S.hist[m.id].unshift({
      date: new Date().toLocaleDateString('en', { month: 'short', day: 'numeric' }), ago: 'Today', reps,
      weight: Math.max(...SET.results.map(r => r.weight)), sets: reps.length, bestSet: Math.max(...reps),
      totalReps: reps.reduce((a, b) => a + b, 0), tickets: SET.results.reduce((a, r) => a + r.tickets, 0)
    });
    S.workouts++; save();
    SET.phase = 'done'; closeModal(); render();
  }

  /* ---------- router ---------- */
  let lastHash = '';
  function render() {
    stopRun();
    const prevEl = document.getElementById('scroll'), prevTop = prevEl ? prevEl.scrollTop : 0;
    const [page, arg] = (location.hash.replace(/^#\/?/, '') || 'home').split('/');
    if (!S.loggedIn && page !== 'login') { location.hash = '#/login'; return; }
    if (S.loggedIn && page === 'login') { location.hash = '#/home'; return; }
    if (page !== 'set') { SET = null; closeModal(); }
    let html = '', tab = '', bar = true;
    switch (page) {
      case 'login': html = loginView(); bar = false; break;
      case 'machines': html = machinesView(); tab = 'machines'; break;
      case 'machine': MTAB = (SET === null && arg === window.__lastM) ? MTAB : 'Overview'; window.__lastM = arg; html = machineView(arg); tab = 'machines'; break;
      case 'set': html = setView(arg); tab = 'machines'; break;
      case 'rewards': html = rewardsView(); tab = 'rewards'; break;
      case 'profile': html = profileView(); tab = 'profile'; break;
      default: html = homeView(); tab = 'home';
    }
    app.innerHTML = `<div class="scroll" id="scroll">${html}</div>` + (bar ? tabbar(tab) : '');
    document.getElementById('scroll').scrollTop = (lastHash === location.hash && prevTop) || 0;
    lastHash = location.hash;
  }

  /* ---------- actions ---------- */
  const A = {
    filter(v) { FILTER = v; document.getElementById('mchips').innerHTML = chips(MUSCLES, FILTER, 'filter'); document.getElementById('mgrid').innerHTML = machineCards(); },
    shopcat(v) { SHOPCAT = v; document.getElementById('schips').innerHTML = chips(SHOP_CATS, SHOPCAT, 'shopcat'); document.getElementById('sgrid').innerHTML = shopCards(); },
    togglesearch() { const b = document.getElementById('sbar'); b.classList.toggle('show'); if (b.classList.contains('show')) document.getElementById('q').focus(); },
    mtab(v) {
      MTAB = v; const m = M(location.hash.split('/')[2]);
      document.getElementById('mbody').innerHTML = machineBody(m);
      document.querySelectorAll('#mseg button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
    },
    fav(v) { const i = S.fav.indexOf(v); i < 0 ? S.fav.push(v) : S.fav.splice(i, 1); save(); render(); toast(i < 0 ? '★ Added to favorites' : 'Removed from favorites'); },
    reps(v) { SET.reps = Math.max(1, Math.min(99, SET.reps + Number(v))); render(); },
    repset(v) { SET.reps = Number(v); render(); },
    wt(v) { SET.weight = Math.max(0, Math.min(300, SET.weight + Number(v))); render(); },
    go() { startRun(); },
    cancel() { stopRun(); SET.phase = 'setup'; render(); },
    next() { closeModal(); if (SET.n >= SET.total) finishWorkout(); else { SET.n++; SET.phase = 'setup'; render(); } },
    claim(v) { const q = QUESTS.find(x => x.id === v); S.points += q.reward; S.quests.claimed.push(v); save(); render(); toast('+' + q.reward + ' tickets!'); },
    redeemAsk(v) {
      const i = SHOP.find(x => x.id === v);
      if (S.points < i.cost) { toast('Not enough tickets yet'); return; }
      modal(`<div class="center"><div class="bigemoji">${i.emoji}</div><h2 class="display">${i.name}</h2><p class="muted">${i.sub}</p>
        <div class="display cost">${tk(20)} ${i.cost} tickets</div><p class="muted small">Balance after: ${S.points - i.cost}</p>
        <div class="two"><button class="btn big ghost" data-act="closeModal">CANCEL</button><button class="btn big" data-act="redeem" data-v="${i.id}">REDEEM</button></div></div>`);
    },
    redeem(v) {
      const i = SHOP.find(x => x.id === v); if (S.points < i.cost) return;
      S.points -= i.cost;
      const r = { code: 'GA-' + Math.random().toString(36).slice(2, 8).toUpperCase(), id: i.id, name: i.name, emoji: i.emoji, date: new Date().toLocaleDateString('en', { month: 'short', day: 'numeric' }) };
      S.redeemed.unshift(r); save();
      const sp = document.getElementById('shopPts'); if (sp) sp.innerHTML = tk(18) + '<b>' + S.points + '</b>';
      document.getElementById('sgrid').innerHTML = shopCards();
      A.voucher(r.code, true);
    },
    voucher(code, isNew) {
      const r = S.redeemed.find(x => x.code === code);
      modal(`<div class="center"><h2 class="display">${isNew ? '🎉 REDEEMED!' : 'YOUR VOUCHER'}</h2><div class="bigemoji sm">${r.emoji}</div><b>${r.name}</b>
        <div class="qr-box s">${qrSvg('GYMARCADE|VOUCHER|' + r.code + '|' + r.id)}</div>
        <div class="code display">${r.code}</div><p class="muted small">Show this at the Gym Shop counter.</p><button class="btn big" data-act="closeModal">DONE</button></div>`);
    },
    closeModal,
    reset() { const l = S.loggedIn; S = fresh(); S.loggedIn = l; save(); render(); toast('Demo data reset'); },
    logout() { S.loggedIn = false; save(); nav('#/login'); }
  };

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-act]'); if (!t) return;
    const f = A[t.dataset.act]; if (f) f(t.dataset.v);
  });
  document.addEventListener('input', e => {
    if (e.target.id === 'q') { QUERY = e.target.value; document.getElementById('mgrid').innerHTML = machineCards(); }
  });
  document.addEventListener('submit', e => {
    if (e.target.id === 'loginForm') { e.preventDefault(); S.loggedIn = true; save(); nav('#/home'); }
  });
  window.addEventListener('hashchange', render);
  render();
})();
