'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  ALL_TEAMS,
  CONFERENCES,
  DIVISIONS,
  getTeamLogoUrl,
  type Conference,
  type Team,
} from '@/data/teams';
import { useFavorites } from '@/hooks/useFavorites';
import { LoginPromptDialog } from './LoginPromptDialog';
import { TeamDialog } from './TeamDialog';

type ConferenceFilter = 'All' | Conference;

const FILTER_OPTIONS: readonly { value: ConferenceFilter; label: string }[] = [
  { value: 'All', label: 'All teams' },
  { value: 'AFC', label: 'AFC' },
  { value: 'NFC', label: 'NFC' },
];

export function TeamDirectory() {
  const { favorites, toggleFavorite, isAuthenticated } = useFavorites();
  const [conference, setConference] = useState<ConferenceFilter>('All');
  const [search, setSearch] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [loginPromptOpen, setLoginPromptOpen] = useState(false);

  const listRef = useRef<HTMLDivElement>(null);
  const favoritesOnlyRef = useRef<HTMLInputElement>(null);
  const pendingFocusRef = useRef<{ kind: 'favorite' | 'team'; abbr: string } | null>(null);
  const lastOpenedAbbrRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated && favoritesOnly) {
      setFavoritesOnly(false);
    }
  }, [isAuthenticated, favoritesOnly]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return ALL_TEAMS.filter(
      (t) =>
        (conference === 'All' || t.conference === conference) &&
        (!favoritesOnly || favorites.has(t.abbr)) &&
        (!query ||
          `${t.abbr} ${t.city} ${t.nickname} ${t.conference} ${t.division}`
            .toLowerCase()
            .includes(query))
    );
  }, [conference, favorites, favoritesOnly, search]);

  useEffect(() => {
    const pending = pendingFocusRef.current;
    if (!pending) return;
    pendingFocusRef.current = null;

    const attr = pending.kind === 'favorite' ? 'data-favorite' : 'data-team';
    const next = listRef.current?.querySelector<HTMLButtonElement>(`[${attr}="${pending.abbr}"]`);
    if (next) next.focus();
    else favoritesOnlyRef.current?.focus();
  }, [filtered, favorites]);

  const handleToggleFavoriteFromList = useCallback(
    async (abbr: string) => {
      if (!isAuthenticated) {
        setLoginPromptOpen(true);
        return;
      }
      pendingFocusRef.current = { kind: 'favorite', abbr };
      const res = await toggleFavorite(abbr);
      if (res.requiresAuth) {
        setLoginPromptOpen(true);
      }
    },
    [isAuthenticated, toggleFavorite]
  );

  const handleToggleFavoriteFromModal = useCallback(
    async (abbr: string) => {
      if (!isAuthenticated) {
        setSelectedTeam(null);
        setLoginPromptOpen(true);
        return;
      }
      const res = await toggleFavorite(abbr);
      if (res.requiresAuth) {
        setSelectedTeam(null);
        setLoginPromptOpen(true);
      }
    },
    [isAuthenticated, toggleFavorite]
  );

  const handleFavoritesOnlyChange = (checked: boolean) => {
    if (checked && !isAuthenticated) {
      setLoginPromptOpen(true);
      return;
    }
    setFavoritesOnly(checked);
  };

  const handleOpenTeam = useCallback((team: Team) => {
    lastOpenedAbbrRef.current = team.abbr;
    setSelectedTeam(team);
  }, []);

  const handleCloseDialog = useCallback(() => {
    const abbr = lastOpenedAbbrRef.current;
    lastOpenedAbbrRef.current = null;
    setSelectedTeam(null);

    if (abbr) {
      window.requestAnimationFrame(() => {
        const original = listRef.current?.querySelector<HTMLButtonElement>(`[data-team="${abbr}"]`);
        if (original) original.focus();
        else favoritesOnlyRef.current?.focus();
      });
    }
  }, []);

  const handleResetFilters = () => {
    setConference('All');
    setSearch('');
    setFavoritesOnly(false);
  };

  return (
    <section className="team-directory">
      <div className="filter-panel glass">
        <div className="filter-top">
          <div className="filters" aria-label="Filter by conference">
            {FILTER_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                data-conference={option.value}
                aria-pressed={conference === option.value}
                onClick={() => setConference(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>

          <label className="search-box">
            <span className="search-icon" aria-hidden="true" />
            <input
              id="team-search"
              type="search"
              placeholder="Search team or city"
              aria-label="Search team or city"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>

        <div className="filter-bottom">
          <span id="team-count" role="status" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? 'team' : 'teams'}
          </span>
          <label className="check-label">
            <input
              ref={favoritesOnlyRef}
              type="checkbox"
              id="favorites-only"
              checked={favoritesOnly}
              onChange={(event) => handleFavoritesOnlyChange(event.target.checked)}
            />{' '}
            Favorites only{' '}
            <span className="favorite-count" id="favorite-count">
              {favorites.size}
            </span>
          </label>
          <button
            id="reset-filters"
            className="plain-button"
            type="button"
            onClick={handleResetFilters}
          >
            Reset filters
          </button>
        </div>
      </div>

      <div id="team-list" ref={listRef}>
        {filtered.length === 0 ? (
          <div className="empty glass">
            <div>
              <h3>No teams found</h3>
              <p>Try another search or remove a filter.</p>
            </div>
          </div>
        ) : (
          CONFERENCES.map((conf) => {
            const members = filtered.filter((t) => t.conference === conf);
            if (!members.length) return null;

            return (
              <section key={conf} className="conference">
                <div className="conference-heading">
                  <h2>{conf}</h2>
                  <span>
                    {members.length}
                    {members.length === 1 ? ' team' : ' teams'}
                  </span>
                </div>
                <div className="division-grid">
                  {DIVISIONS.map((div) => {
                    const divTeams = members.filter((t) => t.division === div);
                    if (!divTeams.length) return null;

                    return (
                      <section key={div} className="division glass">
                        <h3>{div}</h3>
                        {divTeams.map((team) => {
                          const saved = favorites.has(team.abbr);
                          const full = `${team.city} ${team.nickname}`;
                          return (
                            <div key={team.abbr} className="team-row">
                              <button
                                type="button"
                                className="team-open"
                                data-team={team.abbr}
                                aria-label={`View ${full} details`}
                                onClick={() => handleOpenTeam(team)}
                              >
                                <span
                                  className="team-emblem"
                                  style={{ '--team-color': team.color } as CSSProperties}
                                >
                                  <img
                                    src={getTeamLogoUrl(team.abbr)}
                                    alt={`${full} logo`}
                                    width={30}
                                    height={30}
                                  />
                                </span>
                                <span>
                                  <span className="team-city">{team.city}</span>
                                  <span className="team-nickname">{team.nickname}</span>
                                </span>
                              </button>
                              <button
                                type="button"
                                className="favorite-button"
                                data-favorite={team.abbr}
                                aria-label={`${saved ? 'Remove ' : 'Save '}${full}`}
                                aria-pressed={saved}
                                onClick={() => handleToggleFavoriteFromList(team.abbr)}
                              >
                                {saved ? '♥' : '♡'}
                              </button>
                            </div>
                          );
                        })}
                      </section>
                    );
                  })}
                </div>
              </section>
            );
          })
        )}
      </div>

      <TeamDialog
        team={selectedTeam}
        isSaved={selectedTeam ? favorites.has(selectedTeam.abbr) : false}
        onToggleFavorite={handleToggleFavoriteFromModal}
        onClose={handleCloseDialog}
      />

      <LoginPromptDialog
        open={loginPromptOpen}
        onClose={() => setLoginPromptOpen(false)}
        nextPath="/teams"
      />
    </section>
  );
}
