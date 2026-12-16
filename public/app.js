// Western Baseball League History — front-end (hash-routed single page)
(() => {
  const app = document.getElementById('app');
  const YEARS = [1995, 1996, 1997, 1998, 1999, 2000, 2001, 2002];
  let DATA = null;

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const team = id => DATA.teams.find(t => t.id === id);
  const titlesFor = id => DATA.champions.filter(c => c.winnerId === id).map(c => c.year);
  const finalsLostFor = id => DATA.champions.filter(c => c.loserId === id).map(c => c.year);
  const yearsFor = id => DATA.seasons.filter(s => s.teams.includes(id)).map(s => s.year);
  const yrs = t => t.start === t.end ? `${t.start}` : `${t.start}–${t.end}`;
  const srcLink = (url, label = 'Source: Wikipedia') =>
    url ? `<a class="src" href="${esc(url)}" target="_blank" rel="noopener">${esc(label)} ↗</a>` : '';
  const LEAGUE_SRC = 'https://en.wikipedia.org/wiki/Western_Baseball_League';

  // ---------- Views ----------
  function home() {
    const L = DATA.league;
    const franchises = DATA.teams.length;
    const chicoFinals = titlesFor('chico').length + finalsLostFor('chico').length;
    return `
      <section class="hero">
        <div>
          <img class="hero-logo" src="/img/wbl-logo.png" alt="Western Baseball League logo">
          <p class="kicker">Independent Pro Baseball · ${esc(L.years)}</p>
          <h1>No affiliates. No farm system. Eight summers of baseball.</h1>
          <p class="lede">${esc(L.summary)}</p>
          <p><a href="#/seasons/1995">Start with 1995 →</a> &nbsp;·&nbsp; <a href="#/teams">See every franchise →</a></p>
        </div>
        <div class="stats">
          <div class="pennant"><div class="big">8</div><div class="lbl">Seasons</div></div>
          <div class="pennant"><div class="big">${franchises}</div><div class="lbl">Team identities</div></div>
          <div class="pennant"><div class="big">6</div><div class="lbl">Different champions</div></div>
          <div class="pennant"><div class="big">${chicoFinals}</div><div class="lbl">Chico finals trips</div></div>
        </div>
      </section>
      <hr class="rule">
      <h2>How it started</h2>
      <div class="grid">
        ${L.founding.map(f => `<div class="card"><p style="margin:0">${esc(f)}</p></div>`).join('')}
      </div>
      <h2>Franchise timeline</h2>
      ${timelineGrid()}
      <h2>Champions at a glance</h2>
      <div class="grid">
        ${DATA.champions.map(c => `
          <a class="card" href="#/seasons/${c.year}" style="text-decoration:none;color:inherit;border-top:6px solid ${team(c.winnerId).color}">
            <div class="meta">${c.year} Championship</div>
            <h3 style="margin:.2rem 0">${esc(c.winner)}</h3>
            <p>Beat ${esc(c.loser)}, ${esc(c.result)}</p>
          </a>`).join('')}
      </div>
      <p>${srcLink(LEAGUE_SRC, 'Source: Wikipedia — Western Baseball League')}</p>`;
  }

  function timelineGrid() {
    // Order by first season, then by name
    const teams = [...DATA.teams].sort((a, b) => a.start - b.start || a.name.localeCompare(b.name));
    const champBy = Object.fromEntries(DATA.champions.map(c => [c.year, c.winnerId]));
    let html = `<div class="timeline"><div class="tl-grid"><div class="tl-head" style="text-align:left">Team</div>`;
    html += YEARS.map(y => `<div class="tl-head"><a href="#/seasons/${y}" style="color:inherit">${y}</a></div>`).join('');
    for (const t of teams) {
      const played = yearsFor(t.id);
      html += `<div class="tl-name"><a href="#/teams/${t.id}" title="${esc(t.name)}">${esc(t.name)}</a></div>`;
      html += YEARS.map(y => {
        const on = played.includes(y);
        const champ = on && champBy[y] === t.id;
        return `<div class="tl-cell ${on ? 'on' : ''} ${champ ? 'champ' : ''}" style="--team:${t.color}" title="${on ? esc(t.name) + ' · ' + y + (champ ? ' · Champion' : '') : ''}"></div>`;
      }).join('');
    }
    html += `</div><p class="legend">Filled bar = played that season · ★ = league champion. Grays Harbor and the Western Warriors both show in 1998 because the league took over the club mid-season.</p></div>`;
    return html;
  }

  function seasons(year) {
    year = Number(year) || 1995;
    const s = DATA.seasons.find(x => x.year === year);
    if (!s) return notFound();
    const c = DATA.champions.find(x => x.year === year);
    const a = DATA.awards.find(x => x.year === year);
    const idx = YEARS.indexOf(year);
    const teamCards = s.divisions
      ? Object.entries(s.divisions).map(([div, ids]) => `
          <h3 style="margin-top:1.2rem">${esc(div)} Division</h3>
          <div class="grid">${ids.map(id => miniTeam(team(id), year)).join('')}</div>`).join('')
      : `<div class="grid">${s.teams.map(id => miniTeam(team(id), year)).join('')}</div>`;

    return `
      <p class="kicker">Season by season</p>
      <h1>The ${year} Season</h1>
      <nav class="year-strip" aria-label="Choose a season">
        ${YEARS.map(y => `<a href="#/seasons/${y}" class="${y === year ? 'active' : ''}">${y}</a>`).join('')}
      </nav>
      <div class="season-layout">
        <div>
          <h2 style="margin-top:0">What happened</h2>
          <ol class="events">${s.events.map(e => `<li>${esc(e)}</li>`).join('')}</ol>
        </div>
        <div>
          ${c ? `
          <div class="ticket">
            <div class="lbl">${year} Championship Series</div>
            <div class="winner">${esc(c.winner)}</div>
            <div>defeated ${esc(c.loser)}</div>
            <div class="score">${esc(c.result)}</div>
          </div>
          ${c.note ? `<div class="callout"><strong>Note:</strong> ${esc(c.note)}</div>` : ''}` : ''}
          ${a ? `
          <div class="card" style="margin-top:1rem">
            <div class="meta">${year} Awards</div>
            <p><strong>Player of the Year:</strong> ${esc(a.player)} <span class="meta">(${esc(a.playerTeam)})</span></p>
            <p><strong>Pitcher of the Year:</strong> ${esc(a.pitcher)} <span class="meta">(${esc(a.pitcherTeam)})</span></p>
            <p><strong>Manager of the Year:</strong> ${a.manager ? `${esc(a.manager)} <span class="meta">(${esc(a.managerTeam)})</span>` : '<span class="na">Not awarded / N/A</span>'}</p>
          </div>` : ''}
        </div>
      </div>
      ${s.standings ? standingsBlock(s.standings) : ''}
      <h2>${s.teamCount} teams in ${year}</h2>
      ${teamCards}
      <p style="margin-top:2rem;display:flex;justify-content:space-between;flex-wrap:wrap;gap:1rem">
        ${idx > 0 ? `<a href="#/seasons/${YEARS[idx - 1]}">← ${YEARS[idx - 1]}</a>` : '<span></span>'}
        ${srcLink(LEAGUE_SRC, 'Source: Wikipedia — Western Baseball League')}
        ${idx < YEARS.length - 1 ? `<a href="#/seasons/${YEARS[idx + 1]}">${YEARS[idx + 1]} →</a>` : '<span></span>'}
      </p>`;
  }

  function miniTeam(t, year) {
    const champ = DATA.champions.find(c => c.year === year);
    const badge = champ?.winnerId === t.id ? '<span class="badge gold">★ Champion</span>'
      : champ?.loserId === t.id ? '<span class="badge">Runner-up</span>' : '';
    return `<a class="card team" href="#/teams/${t.id}" style="--team:${t.color};text-decoration:none;color:inherit">
      <h3 style="margin:0">${esc(t.name)}</h3>
      <div class="meta">${esc(t.city)}</div>
      ${badge ? `<div class="badges">${badge}</div>` : ''}
    </a>`;
  }

  function howeCredit() {
    const h = DATA.sources.find(x => x.id === 'howe');
    return h ? `<p class="credit">Source: ${esc(h.publisher)} · ${esc(h.notice)}</p>` : '';
  }

  function standingsBlock(st) {
    const tlink = r => `<a href="#/teams/${r.teamId}">${esc(r.team)}</a>`;
    const divTable = (name, rows) => `
      <div class="table-wrap"><table class="standings">
        <thead><tr><th>${esc(name)} Division</th><th>W</th><th>L</th><th>Pct</th><th>GB</th></tr></thead>
        <tbody>${rows.map((r, i) => `<tr${i === 0 ? ' class="leader"' : ''}><td>${r.mark ? '<strong>' + esc(r.mark) + '</strong>' : ''}${tlink(r)}</td><td>${r.w}</td><td>${r.l}</td><td>${r.pct}</td><td>${r.gb}</td></tr>`).join('')}</tbody>
      </table></div>`;
    const halves = st.halves.map(h => `
      <h3 style="margin-top:1.4rem">${esc(h.label)}</h3>
      <div class="two-col">${Object.entries(h.divisions).map(([n, rows]) => divTable(n, rows)).join('')}</div>
      ${h.note ? `<p class="legend">${esc(h.note)}</p>` : ''}`).join('');
    const c = st.composite;
    const composite = `
      <h3 style="margin-top:1.6rem">Composite standings</h3>
      <div class="table-wrap"><table class="standings">
        <thead><tr><th>Team</th><th>W</th><th>L</th><th>Pct</th><th>GB</th>${c.vsOrder.map(v => `<th class="vs" title="Wins against">vs ${esc(v)}</th>`).join('')}</tr></thead>
        <tbody>${c.rows.map((r, i) => `<tr${i === 0 ? ' class="leader"' : ''}><td>${tlink(r)}</td><td>${r.w}</td><td>${r.l}</td><td>${r.pct}</td><td>${r.gb}</td>${r.vs.map(v => `<td class="vs">${v == null ? '—' : v}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>
      <p class="legend">"vs" columns show wins against each opponent: Sls = Salinas, LB = Long Beach, B = Bend, TC = Tri-City, SC = Sonoma County, PS = Palm Springs, Sy = Surrey, GH = Grays Harbor.</p>`;
    const att = st.attendance ? `
      <h3 style="margin-top:1.6rem">Attendance</h3>
      <div class="table-wrap"><table class="standings">
        <thead><tr><th>Team</th><th>Total</th><th>Openings</th><th>Average</th></tr></thead>
        <tbody>${st.attendance.map(a => `<tr><td>${tlink(a)}</td><td>${a.total.toLocaleString()}</td><td>${a.openings}</td><td>${a.avg.toLocaleString()}</td></tr>`).join('')}
          <tr class="total"><td>League total</td><td>${st.attendance.reduce((t, a) => t + a.total, 0).toLocaleString()}</td><td>${st.attendance.reduce((t, a) => t + a.openings, 0)}</td><td></td></tr></tbody>
      </table></div>` : '';
    return `<h2>Final standings</h2>${halves}${composite}${att}${howeCredit()}`;
  }

  function teams() {
    return `
      <p class="kicker">Every franchise</p>
      <h1>Teams of the WBL</h1>
      <p class="lede">${DATA.teams.length} team identities in eight seasons. Clubs moved, renamed and folded, and one spent half a season with no home ballpark at all.</p>
      <div class="filter">
        <input id="teamSearch" type="search" placeholder="Search teams or cities…" aria-label="Search teams">
        <select id="teamSort" aria-label="Sort teams">
          <option value="start">Sort: first season</option>
          <option value="name">Sort: name</option>
          <option value="titles">Sort: titles</option>
          <option value="length">Sort: seasons played</option>
        </select>
      </div>
      <div class="grid" id="teamGrid"></div>
      <h2>Franchise lineages</h2>
      <p>Several clubs were the same franchise under new names or in new cities.</p>
      <div class="grid">${(DATA.franchises || []).map(lineageCard).join('')}</div>`;
  }

  function lineageCard(f) {
    return `<div class="card">
      <h3 style="margin:0">${esc(f.name)}</h3>
      <ol class="chain">${f.chain.map(id => { const t = team(id); return `<li style="--team:${t.color}"><a href="#/teams/${id}">${esc(t.name)}</a> <span class="meta">${yrs(t)}</span></li>`; }).join('')}</ol>
      ${f.gap ? `<p class="meta">${esc(f.gap)}</p>` : ''}
      ${srcLink(f.source)}
    </div>`;
  }

  function teamCard(t) {
    const titles = titlesFor(t.id), lost = finalsLostFor(t.id), played = yearsFor(t.id);
    return `
      <div class="card team" style="--team:${t.color}">
        ${t.logoSmall || t.logo ? `<img class="logo-thumb${t.logoBoxed ? ' boxed' : ''}" src="${esc(t.logoSmall || t.logo)}" alt="${esc(t.name)} logo">` : ''}
        <h3 style="margin:0"><a href="#/teams/${t.id}" style="color:inherit;text-decoration:none">${esc(t.name)}</a></h3>
        <div class="meta">${esc(t.city)} · ${yrs(t)}</div>
        <div class="badges">
          <span class="badge">${played.length} season${played.length === 1 ? '' : 's'}</span>
          ${titles.map(y => `<span class="badge gold">★ ${y} Champs</span>`).join('')}
          ${lost.map(y => `<span class="badge">${y} Runner-up</span>`).join('')}
        </div>
        <p>${esc(t.note)}</p>
        ${srcLink(t.source)}
      </div>`;
  }

  function wireTeams() {
    const grid = document.getElementById('teamGrid');
    const search = document.getElementById('teamSearch');
    const sort = document.getElementById('teamSort');
    const draw = () => {
      const q = search.value.trim().toLowerCase();
      let list = DATA.teams.filter(t => !q || (t.name + ' ' + t.city).toLowerCase().includes(q));
      const by = {
        start: (a, b) => a.start - b.start || a.name.localeCompare(b.name),
        name: (a, b) => a.name.localeCompare(b.name),
        titles: (a, b) => titlesFor(b.id).length - titlesFor(a.id).length || a.start - b.start,
        length: (a, b) => yearsFor(b.id).length - yearsFor(a.id).length || a.start - b.start
      }[sort.value];
      list.sort(by);
      grid.innerHTML = list.length ? list.map(teamCard).join('') : '<p class="na">No teams match.</p>';
    };
    search.addEventListener('input', draw);
    sort.addEventListener('change', draw);
    draw();
  }

  function teamDetail(id) {
    const t = team(id);
    if (!t) return notFound();
    const titles = titlesFor(id), lost = finalsLostFor(id), played = yearsFor(id);
    const awards = DATA.awards.flatMap(a => {
      const out = [];
      const match = name => name && t.name.toLowerCase().includes(name.toLowerCase().split(' ')[0]);
      if (match(a.playerTeam)) out.push(`${a.year} Player of the Year: ${a.player}`);
      if (match(a.pitcherTeam)) out.push(`${a.year} Pitcher of the Year: ${a.pitcher}`);
      if (match(a.managerTeam)) out.push(`${a.year} Manager of the Year: ${a.manager}`);
      return out;
    });
    return `
      <p class="kicker"><a href="#/teams">← All teams</a></p>
      ${t.logo ? `<img class="logo-big${t.logoBoxed ? ' boxed' : ''}" src="${esc(t.logo)}" alt="${esc(t.name)} logo">` : ''}
      <h1 style="color:${t.color}">${esc(t.name)}</h1>
      <p class="lede">${esc(t.city)} · ${yrs(t)}</p>
      ${t.franchise && DATA.franchises?.find(f => f.id === t.franchise) ? `<div style="max-width:520px;margin-bottom:1.2rem">${lineageCard(DATA.franchises.find(f => f.id === t.franchise))}</div>` : ''}
      <div class="season-layout">
        <div>
          <div class="card team" style="--team:${t.color}">
            <p style="margin-top:0">${esc(t.note)}</p>
            ${t.stadium ? `<p><strong>Ballpark:</strong> ${esc(t.stadium)}</p>` : ''}
            ${t.mascot ? `<p><strong>Mascot:</strong> ${esc(t.mascot)}</p>` : ''}
            ${t.colors ? `<p><strong>Colors:</strong> ${esc(t.colors)}</p>` : ''}
            ${t.facts ? `<ul>${t.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
            ${t.conflict ? `<div class="callout"><strong>Sources differ:</strong> ${esc(t.conflict)}</div>` : ''}
            ${srcLink(t.source, `Source: Wikipedia — ${t.name}`)}
          </div>
        </div>
        <div>
          <div class="card">
            <div class="meta">Seasons played</div>
            <div class="badges">${played.map(y => `<a class="badge" href="#/seasons/${y}">${y}</a>`).join('')}</div>
            <div class="meta" style="margin-top:1rem">Championship series</div>
            <div class="badges">
              ${titles.map(y => `<span class="badge gold">★ ${y} Champions</span>`).join('')}
              ${lost.map(y => `<span class="badge">${y} Runner-up</span>`).join('')}
              ${!titles.length && !lost.length ? '<span class="na">Never reached the finals</span>' : ''}
            </div>
            ${awards.length ? `<div class="meta" style="margin-top:1rem">League awards</div><ul>${awards.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
          </div>
        </div>
      </div>
      ${t.records ? `
      <h2>Season-by-season results</h2>
      <div class="table-wrap"><table class="standings">
        <thead><tr><th>Season</th><th>Division</th><th>Record</th><th>Win %</th><th>Finish</th><th style="text-align:left">Manager</th><th style="text-align:left">Playoffs</th></tr></thead>
        <tbody>${t.records.map(r => `<tr${titles.includes(r.season) ? ' class="leader"' : ''}>
          <td><a href="#/seasons/${r.season}">${r.season}</a></td><td>${esc(r.division)}</td><td>${r.w}–${r.l}</td><td>${esc(r.pct)}</td><td>${esc(r.finish)}</td>
          <td style="text-align:left">${r.managerUrl ? `<a href="${esc(r.managerUrl)}" target="_blank" rel="noopener">${esc(r.manager)}</a>` : esc(r.manager)}</td>
          <td style="text-align:left">${esc(r.playoffs)}</td></tr>`).join('')}
          ${t.recordTotals ? `<tr class="total"><td>Totals</td><td></td><td>${t.recordTotals.w}–${t.recordTotals.l}</td><td>${esc(t.recordTotals.pct)}</td><td></td><td></td><td style="text-align:left">${esc(t.recordTotals.playoffs)}</td></tr>` : ''}
        </tbody>
      </table></div>` : ''}
      ${t.notablePlayers ? `
      <h2>Notable players</h2>
      <ul class="players">${t.notablePlayers.map(p => `<li><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.name)}</a></li>`).join('')}</ul>
      ${srcLink(t.source, `Source: Wikipedia — ${t.name}`)}` : ''}`;
  }

  function champions() {
    const counts = {};
    DATA.champions.forEach(c => { counts[c.winnerId] = (counts[c.winnerId] || 0) + 1; });
    const leaders = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return `
      <p class="kicker">Best-of-five</p>
      <h1>Championship Series</h1>
      <p class="lede">Every final from 1995 to 2002. Chico reached five of the last six finals and won two of them, including the league's last.</p>
      <div class="table-wrap"><table>
        <thead><tr><th>Season</th><th>Winner</th><th>Loser</th><th>Result</th></tr></thead>
        <tbody>${DATA.champions.map(c => `
          <tr>
            <td class="year"><a href="#/seasons/${c.year}">${c.year}</a></td>
            <td><a href="#/teams/${c.winnerId}"><strong>${esc(c.winner)}</strong></a></td>
            <td><a href="#/teams/${c.loserId}">${esc(c.loser)}</a></td>
            <td><strong>${esc(c.result)}</strong>${c.note ? ' <span title="' + esc(c.note) + '">*</span>' : ''}</td>
          </tr>`).join('')}</tbody>
      </table></div>
      ${DATA.champions.filter(c => c.note).map(c => `<p class="legend">* ${c.year}: ${esc(c.note)}</p>`).join('')}
      <h2>Title count</h2>
      <div class="grid">
        ${leaders.map(([id, n]) => `<div class="card team" style="--team:${team(id).color}"><h3 style="margin:0">${esc(team(id).name)}</h3><div class="badges"><span class="badge gold">${n} title${n > 1 ? 's' : ''}</span></div></div>`).join('')}
      </div>
      <p>${srcLink(LEAGUE_SRC, 'Source: Wikipedia — Western Baseball League')}</p>`;
  }

  function awards() {
    return `
      <p class="kicker">Hardware</p>
      <h1>League Awards</h1>
      <p class="lede">Player, Pitcher and Manager of the Year for every season. Mike Smith (Mission Viejo) won Pitcher of the Year twice, Vic Sanchez (Solano) won Player of the Year twice, and Charlie Kerfeld won Manager of the Year three times.</p>
      <div class="table-wrap"><table>
        <thead><tr><th>Season</th><th>Player of the Year</th><th>Pitcher of the Year</th><th>Manager of the Year</th></tr></thead>
        <tbody>${DATA.awards.map(a => `
          <tr>
            <td class="year"><a href="#/seasons/${a.year}">${a.year}</a></td>
            <td>${esc(a.player)}<span class="team-chip">${esc(a.playerTeam)}</span></td>
            <td>${esc(a.pitcher)}<span class="team-chip">${esc(a.pitcherTeam)}</span></td>
            <td>${a.manager ? `${esc(a.manager)}<span class="team-chip">${esc(a.managerTeam)}</span>` : '<span class="na">N/A</span>'}</td>
          </tr>`).join('')}</tbody>
      </table></div>
      <div class="callout">The 1998 Player of the Year, Todd Pridy, is listed with Salinas, even though the league history says Salinas disbanded before the 1998 season. It is shown here as the source gives it.</div>
      <p>${srcLink(LEAGUE_SRC, 'Source: Wikipedia — Western Baseball League')}</p>`;
  }

  function legacy() {
    return `
      <p class="kicker">After the final out</p>
      <h1>Legacy</h1>
      <p class="lede">The WBL folded after 2002, but several of its markets came back to independent baseball.</p>
      <div class="legacy-line">
        ${DATA.legacy.map(l => `<div class="legacy-item"><div class="yr">${esc(l.year)}</div><p style="margin:.2rem 0 0">${esc(l.text)}</p></div>`).join('')}
      </div>
      <p>${srcLink(LEAGUE_SRC, 'Source: Wikipedia — Western Baseball League')}</p>`;
  }

  function sources() {
    const teamSources = DATA.teams.filter(t => t.source);
    return `
      <p class="kicker">Credits</p>
      <h1>Sources</h1>
      <p class="lede">The history on this site comes from Wikipedia, and the 1995 standings and attendance come from Howe Sportsdata International. ${esc(DATA.license.text)} <a href="${esc(DATA.license.url)}" target="_blank" rel="noopener">License ↗</a></p>
      <h2>Primary articles</h2>
      <div class="grid">
        ${DATA.sources.map(s => `<div class="card"><h3 style="margin:0">${esc(s.title)}</h3><div class="meta">${esc(s.publisher)}</div><p>${esc(s.covers)}</p>${s.notice ? `<p class="credit" style="margin-top:.6rem">${esc(s.notice)}</p>` : ''}${s.url ? srcLink(s.url, s.url.replace('https://', '')) : ''}</div>`).join('')}
      </div>
      <h2>Team articles</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Team</th><th>Wikipedia article</th></tr></thead>
        <tbody>${teamSources.map(t => `<tr><td><a href="#/teams/${t.id}">${esc(t.name)}</a></td><td><a href="${esc(t.source)}" target="_blank" rel="noopener">${esc(t.source.replace('https://', ''))}</a></td></tr>`).join('')}</tbody>
      </table></div>`;
  }

  function notFound() {
    return `<h1>Rain delay</h1><p>That page isn't on the schedule. <a href="#/">Head back home</a>.</p>`;
  }

  // ---------- Router ----------
  function route() {
    const [, section = '', param] = (location.hash || '#/').split('/');
    let html, after;
    switch (section) {
      case '': html = home(); break;
      case 'seasons': html = seasons(param); break;
      case 'teams': if (param) { html = teamDetail(param); } else { html = teams(); after = wireTeams; } break;
      case 'champions': html = champions(); break;
      case 'awards': html = awards(); break;
      case 'legacy': html = legacy(); break;
      case 'sources': html = sources(); break;
      default: html = notFound();
    }
    app.innerHTML = html;
    if (after) after();
    document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('active', a.dataset.route === (section || 'home')));
    document.querySelector('.nav').classList.remove('open');
    window.scrollTo(0, 0);
  }

  document.querySelector('.nav-toggle').addEventListener('click', e => {
    const nav = document.querySelector('.nav');
    nav.classList.toggle('open');
    e.currentTarget.setAttribute('aria-expanded', nav.classList.contains('open'));
  });

  fetch('/api/all')
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(d => { DATA = d; window.addEventListener('hashchange', route); route(); })
    .catch(err => { app.innerHTML = `<h1>Couldn't load league data</h1><p>${esc(err.message)}</p>`; });
})();
