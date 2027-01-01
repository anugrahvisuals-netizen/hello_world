/* NFL — More Than a Game: shared behavior for all three pages. */
'use strict';

const root = document.documentElement;
root.classList.add('js');
const params = new URLSearchParams(location.search);
function readStorage(key, fallback) {
  try { const value = localStorage.getItem(key); return value === null ? fallback : value; }
  catch { return fallback; }
}
function writeStorage(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}
function initialTheme() {
  const queryTheme = params.get('theme');
  if (queryTheme === 'dark' || queryTheme === 'light') return queryTheme;
  const stored = readStorage('nfl-theme', 'dark');
  return stored === 'light' ? 'light' : 'dark';
}
let theme = initialTheme();
root.dataset.theme = theme;

const teams={
 AFC:{East:[['BUF','Buffalo','Bills','#00338D','buffalo-bills'],['MIA','Miami','Dolphins','#008E97','miami-dolphins'],['NE','New England','Patriots','#002244','new-england-patriots'],['NYJ','New York','Jets','#125740','new-york-jets']],North:[['BAL','Baltimore','Ravens','#241773','baltimore-ravens'],['CIN','Cincinnati','Bengals','#FB4F14','cincinnati-bengals'],['CLE','Cleveland','Browns','#78401c','cleveland-browns'],['PIT','Pittsburgh','Steelers','#463b1d','pittsburgh-steelers']],South:[['HOU','Houston','Texans','#03202F','houston-texans'],['IND','Indianapolis','Colts','#002C5F','indianapolis-colts'],['JAX','Jacksonville','Jaguars','#006778','jacksonville-jaguars'],['TEN','Tennessee','Titans','#4B92DB','tennessee-titans']],West:[['DEN','Denver','Broncos','#FB4F14','denver-broncos'],['KC','Kansas City','Chiefs','#E31837','kansas-city-chiefs'],['LV','Las Vegas','Raiders','#565b61','las-vegas-raiders'],['LAC','Los Angeles','Chargers','#0078a8','los-angeles-chargers']]},
 NFC:{East:[['DAL','Dallas','Cowboys','#183456','dallas-cowboys'],['NYG','New York','Giants','#0B2265','new-york-giants'],['PHI','Philadelphia','Eagles','#004C54','philadelphia-eagles'],['WAS','Washington','Commanders','#5A1414','washington-commanders']],North:[['CHI','Chicago','Bears','#0B162A','chicago-bears'],['DET','Detroit','Lions','#0076B6','detroit-lions'],['GB','Green Bay','Packers','#203731','green-bay-packers'],['MIN','Minnesota','Vikings','#4F2683','minnesota-vikings']],South:[['ATL','Atlanta','Falcons','#A71930','atlanta-falcons'],['CAR','Carolina','Panthers','#0085CA','carolina-panthers'],['NO','New Orleans','Saints','#817346','new-orleans-saints'],['TB','Tampa Bay','Buccaneers','#D50A0A','tampa-bay-buccaneers']],West:[['ARI','Arizona','Cardinals','#97233F','arizona-cardinals'],['LAR','Los Angeles','Rams','#003594','los-angeles-rams'],['SF','San Francisco','49ers','#AA0000','san-francisco-49ers'],['SEA','Seattle','Seahawks','#002244','seattle-seahawks']]}}

const allTeams = Object.entries(teams).flatMap(([conference, divisions]) =>
  Object.entries(divisions).flatMap(([division, list]) =>
    list.map(([abbr, city, nickname, color, slug]) =>
      ({conference, division, abbr, city, nickname, color, slug})
    )
  )
);

let favorites;
try {
  const parsed = JSON.parse(readStorage('nfl-favorites', '[]'));
  favorites = new Set(Array.isArray(parsed) ? parsed : []);
} catch { favorites = new Set(); }

function localLinks() {
  return document.querySelectorAll('a[href]');
}
function syncLinkThemes() {
  localLinks().forEach(link => {
    const href = link.getAttribute('href');
    if (!href || !/^(?:index|teams|game-day)\.html(?:[?#]|$)/.test(href)) return;
    const url = new URL(href, location.href);
    url.searchParams.set('theme', theme);
    link.setAttribute('href', url.pathname.split('/').pop() + url.search + url.hash);
  });
}
function applyTheme(next) {
  theme = next === 'light' ? 'light' : 'dark';
  root.dataset.theme = theme;
  writeStorage('nfl-theme', theme);
  const toggle = document.querySelector('.theme-toggle');
  if (toggle) {
    const target = theme === 'dark' ? 'light' : 'dark';
    toggle.setAttribute('aria-label', 'Switch to ' + target + ' mode');
    toggle.querySelector('.theme-icon').textContent = target === 'light' ? '☀' : '☾';
    toggle.querySelector('.theme-label').textContent = target === 'light' ? 'Light mode' : 'Dark mode';
  }
  syncLinkThemes();
  // Update a URL theme parameter without reloading, where permitted.
  try {
    const url = new URL(location.href);
    if (url.searchParams.has('theme')) {
      url.searchParams.set('theme', theme);
      history.replaceState(null, '', url.href);
    }
  } catch {}
}
function initShared() {
  applyTheme(theme);
  const toggle = document.querySelector('.theme-toggle');
  if (toggle) toggle.addEventListener('click', () => applyTheme(theme === 'dark' ? 'light' : 'dark'));

  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  if (menu && nav) {
    const close = () => { nav.classList.remove('is-open'); menu.setAttribute('aria-expanded','false'); menu.setAttribute('aria-label','Open navigation'); };
    menu.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
    nav.addEventListener('click', event => { if (event.target.closest('a')) close(); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
    document.addEventListener('click', event => { if (!event.target.closest('.site-header')) close(); });
    window.addEventListener('resize', () => { if (window.innerWidth > 760) close(); });
  }
  const reveals = document.querySelectorAll('.reveal');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduce) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } });
    }, {threshold: .05});
    reveals.forEach(element => observer.observe(element));
  } else reveals.forEach(element => element.classList.add('visible'));
}

function toggleFavorite(abbr) {
  if (favorites.has(abbr)) favorites.delete(abbr);
  else favorites.add(abbr);
  writeStorage('nfl-favorites', JSON.stringify([...favorites]));
  return favorites.has(abbr);
}

function teamRow(team) {
  const saved = favorites.has(team.abbr);
  const full = team.city + ' ' + team.nickname;
  return '<div class="team-row"><button type="button" class="team-open" data-team="' + team.abbr + '" aria-label="View ' + full + ' details"><span class="team-emblem" style="--team-color:' + team.color + '">' + team.abbr + '</span><span><span class="team-city">' + team.city + '</span><span class="team-nickname">' + team.nickname + '</span></span></button><button type="button" class="favorite-button" data-favorite="' + team.abbr + '" aria-label="' + (saved ? 'Remove ' : 'Save ') + full + '" aria-pressed="' + saved + '">' + (saved ? '♥' : '♡') + '</button></div>';
}
function initTeams() {
  const list = document.querySelector('#team-list');
  if (!list) return;
  const search = document.querySelector('#team-search');
  const only = document.querySelector('#favorites-only');
  const count = document.querySelector('#team-count');
  const favoriteCount = document.querySelector('#favorite-count');
  const filters = [...document.querySelectorAll('[data-conference]')];
  const dialog = document.querySelector('#team-dialog');
  const modal = document.querySelector('#team-dialog-content');
  let conference = 'All', selected = null;

  function render() {
    const query = search.value.trim().toLowerCase();
    const filtered = allTeams.filter(t => (conference === 'All' || t.conference === conference) &&
      (!only.checked || favorites.has(t.abbr)) &&
      (!query || (t.abbr + ' ' + t.city + ' ' + t.nickname + ' ' + t.conference + ' ' + t.division).toLowerCase().includes(query)));
    count.textContent = filtered.length + ' ' + (filtered.length === 1 ? 'team' : 'teams');
    favoriteCount.textContent = favorites.size;
    list.innerHTML = ['AFC', 'NFC'].map(conf => {
      const members = filtered.filter(t => t.conference === conf);
      if (!members.length) return '';
      const sections = ['East','North','South','West'].map(div => {
        const divTeams = members.filter(t => t.division === div);
        if (!divTeams.length) return '';
        return '<section class="division glass"><h3>' + div + '</h3>' + divTeams.map(teamRow).join('') + '</section>';
      }).join('');
      return '<section class="conference"><div class="conference-heading"><h2>' + conf + '</h2><span>' + members.length + (members.length === 1 ? ' team' : ' teams') + '</span></div><div class="division-grid">' + sections + '</div></section>';
    }).join('');
    if (!filtered.length) list.innerHTML = '<div class="empty glass"><div><h3>No teams found</h3><p>Try another search or remove a filter.</p></div></div>';
  }
  function renderModal(team) {
    const saved = favorites.has(team.abbr);
    modal.innerHTML = '<div class="dialog-emblem" style="--team-color:' + team.color + '">' + team.abbr + '</div><h2 id="dialog-title">' + team.city + ' ' + team.nickname + '</h2><p>' + team.conference + ' · ' + team.division + ' Division</p><div class="dialog-actions"><a class="button button-primary" href="https://www.nfl.com/teams/' + team.slug + '/">Official team page</a><button class="button button-outline" type="button" id="modal-favorite" aria-pressed="' + saved + '">' + (saved ? '♥ Saved' : '♡ Save team') + '</button></div>';
    modal.querySelector('#modal-favorite').addEventListener('click', () => {
      toggleFavorite(team.abbr);
      render();
      const button = modal.querySelector('#modal-favorite');
      const state = favorites.has(team.abbr);
      button.setAttribute('aria-pressed', String(state));
      button.textContent = state ? '♥ Saved' : '♡ Save team';
    });
  }
  function showTeam(team) {
    selected = team;
    renderModal(team);
    dialog.showModal();
  }
  filters.forEach(button => button.addEventListener('click', () => {
    conference = button.dataset.conference;
    filters.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    render();
  }));
  search.addEventListener('input', render);
  only.addEventListener('change', render);
  document.querySelector('#reset-filters').addEventListener('click', () => {
    conference = 'All'; search.value = ''; only.checked = false;
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.conference === 'All')));
    render();
  });
  list.addEventListener('click', event => {
    const saved = event.target.closest('[data-favorite]');
    if (saved) {
      const abbr = saved.dataset.favorite;
      toggleFavorite(abbr);
      render();
      const next = list.querySelector('[data-favorite="' + abbr + '"]');
      if (next) next.focus(); else only.focus();
      return;
    }
    const open = event.target.closest('[data-team]');
    if (open) {
      const team = allTeams.find(t => t.abbr === open.dataset.team);
      if (team) showTeam(team);
    }
  });
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    if (selected) {
      const original = list.querySelector('[data-team="' + selected.abbr + '"]');
      if (original) original.focus(); else only.focus();
    }
    selected = null;
  });
  render();
}

function initGame() {
  const downDisplay = document.querySelector('#down-display');
  if (!downDisplay) return;
  const yardsDisplay = document.querySelector('#yards-display');
  const feedback = document.querySelector('#play-feedback');
  const ball = document.querySelector('#ball');
  const field = document.querySelector('#field');
  const buttons = [...document.querySelectorAll('[data-play]')];
  const reset = document.querySelector('#reset-play');
  const downNames = ['1st','2nd','3rd','4th'];
  let down = 1, yards = 0, finished = false;
  // Fixed, simplified practice outcomes so the exercise is repeatable.
  const outcomes = {run:[3,2,2,2], pass:[5,0,6,0]};
  function update() {
    downDisplay.textContent = yards >= 10 ? 'First down!' : finished ? 'Turnover' : downNames[down-1] + ' & ' + (10-yards);
    yardsDisplay.textContent = yards;
    ball.style.left = (8 + Math.min(yards,10)*8.4) + '%';
    field.setAttribute('aria-label','Football field: ' + yards + ' yards gained toward a ten-yard target');
    buttons.forEach(b => b.disabled = finished);
  }
  function play(kind) {
    if (finished) return;
    const gained = outcomes[kind][down-1];
    yards += gained;
    const message = gained === 0 ? 'Incomplete pass. No yards gained.' : (kind === 'run' ? 'Run' : 'Pass') + ' gains ' + gained + ' ' + (gained === 1 ? 'yard.' : 'yards.');
    if (yards >= 10) {
      finished = true;
      feedback.textContent = message + ' First down earned! Reset to play again.';
    } else if (down === 4) {
      finished = true;
      feedback.textContent = message + ' Turnover on downs. Reset and try another combination.';
    } else {
      down++;
      feedback.textContent = message + ' ' + (10-yards) + ' yards to go.';
    }
    update();
  }
  buttons.forEach(button => button.addEventListener('click', () => play(button.dataset.play)));
  reset.addEventListener('click', () => {
    down = 1; yards = 0; finished = false;
    feedback.textContent = 'Choose a play to begin. Simplified practice scenario.';
    update();
    buttons[0].focus();
  });
  update();
}

document.addEventListener('DOMContentLoaded', () => {
  initShared();
  initTeams();
  initGame();
});
