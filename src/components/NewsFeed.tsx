'use client';

import { useEffect, useState } from 'react';
import { ALL_TEAMS } from '@/data/teams';

interface NewsArticle {
  id: string;
  headline: string;
  description: string;
  published: string;
  link: string;
  image: string | null;
  categories: string[];
}

interface NewsFeedProps {
  initialTeam?: string;
  limit?: number;
  showTeamFilter?: boolean;
  emptyMessage?: string;
}

function formatDate(iso: string): string {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export function NewsFeed({
  initialTeam = 'ALL',
  limit = 12,
  showTeamFilter = false,
  emptyMessage = 'No recent headlines found for this selection.',
}: NewsFeedProps) {
  const [selectedTeam, setSelectedTeam] = useState(initialTeam);
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const params = new URLSearchParams({ limit: String(limit) });
    if (selectedTeam && selectedTeam !== 'ALL') {
      params.set('team', selectedTeam);
    }

    fetch(`/api/news?${params.toString()}`)
      .then(async (res) => {
        const data = (await res.json()) as { articles?: NewsArticle[]; error?: string };
        if (cancelled) return;
        if (!res.ok) {
          setError(data.error || 'Could not load live news.');
          setArticles([]);
        } else {
          setArticles(data.articles ?? []);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Network error loading live news.');
          setArticles([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedTeam, limit]);

  return (
    <div>
      {showTeamFilter && (
        <div className="news-toolbar glass">
          <label className="news-filter-label">
            <span>Filter by team</span>
            <select
              value={selectedTeam}
              onChange={(e) => setSelectedTeam(e.target.value)}
              aria-label="Filter news by team"
            >
              <option value="ALL">All 32 NFL Teams</option>
              {ALL_TEAMS.map((team) => (
                <option key={team.abbr} value={team.abbr}>
                  {team.city} {team.nickname} ({team.abbr})
                </option>
              ))}
            </select>
          </label>
          <span className="news-count">
            {loading ? 'Loading...' : `${articles.length} ${articles.length === 1 ? 'story' : 'stories'}`}
          </span>
        </div>
      )}

      {loading ? (
        <div className="news-grid">
          {Array.from({ length: Math.min(limit, 6) }).map((_, i) => (
            <div key={i} className="news-card glass news-skeleton" aria-hidden="true">
              <div className="news-thumb" />
              <div className="news-body">
                <div className="news-line short" />
                <div className="news-line" />
                <div className="news-line" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="empty glass">
          <div>
            <h3>Live news unavailable</h3>
            <p>{error}</p>
          </div>
        </div>
      ) : articles.length === 0 ? (
        <div className="empty glass">
          <div>
            <h3>No stories found</h3>
            <p>{emptyMessage}</p>
          </div>
        </div>
      ) : (
        <div className="news-grid">
          {articles.map((article) => (
            <article key={article.id} className="news-card glass">
              {article.image && (
                <div className="news-thumb">
                  <img src={article.image} alt={article.headline} loading="lazy" />
                </div>
              )}
              <div className="news-body">
                <div className="news-meta">
                  {article.categories[0] && (
                    <span className="news-tag">{article.categories[0]}</span>
                  )}
                  {article.published && (
                    <time dateTime={article.published}>{formatDate(article.published)}</time>
                  )}
                </div>
                <h3>{article.headline}</h3>
                {article.description && <p>{article.description}</p>}
                {article.link && (
                  <a
                    href={article.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-link"
                  >
                    Read full story
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
