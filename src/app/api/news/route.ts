import { NextRequest, NextResponse } from 'next/server';
import { ALL_TEAMS } from '@/data/teams';

export const revalidate = 300;

export interface NewsArticle {
  id: string;
  headline: string;
  description: string;
  published: string;
  link: string;
  image: string | null;
  categories: string[];
}

interface EspnArticle {
  id?: number | string;
  dataSourceIdentifier?: string;
  headline?: string;
  description?: string;
  published?: string;
  links?: {
    web?: {
      href?: string;
    };
  };
  images?: Array<{
    url?: string;
    width?: number;
  }>;
  categories?: Array<{
    description?: string;
    type?: string;
  }>;
}

function normalizeArticles(raw: EspnArticle[]): NewsArticle[] {
  return raw
    .filter((item) => Boolean(item.headline))
    .map((item, index) => {
      const id = String(item.id ?? item.dataSourceIdentifier ?? `news-${index}`);
      const rawImage = item.images?.[0]?.url ?? null;
      const image = rawImage ? `/api/image?url=${encodeURIComponent(rawImage)}` : null;
      const categories = (item.categories ?? [])
        .map((c) => c.description)
        .filter((d): d is string => Boolean(d))
        .slice(0, 3);

      return {
        id,
        headline: item.headline ?? '',
        description: item.description ?? '',
        published: item.published ?? '',
        link: item.links?.web?.href ?? '',
        image,
        categories,
      };
    });
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const teamParam = searchParams.get('team')?.trim().toUpperCase() || '';
  const limitParam = Number(searchParams.get('limit') || '24');
  const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 30) : 24;

  try {
    const res = await fetch(
      'https://site.api.espn.com/apis/site/v2/sports/football/nfl/news?limit=40',
      { next: { revalidate: 300 } }
    );

    if (!res.ok) {
      return NextResponse.json(
        { error: 'Unable to fetch live NFL news right now.', articles: [] },
        { status: 502 }
      );
    }

    const data = (await res.json()) as { articles?: EspnArticle[] };
    let articles = normalizeArticles(data.articles ?? []);

    if (teamParam && teamParam !== 'ALL') {
      const team = ALL_TEAMS.find((t) => t.abbr === teamParam);
      if (team) {
        const keywords = [
          team.city.toLowerCase(),
          team.nickname.toLowerCase(),
          team.abbr.toLowerCase(),
        ];
        const filtered = articles.filter((article) => {
          const haystack = `${article.headline} ${article.description} ${article.categories.join(' ')}`.toLowerCase();
          return keywords.some((kw) => haystack.includes(kw));
        });
        articles = filtered;
      }
    }

    return NextResponse.json({
      articles: articles.slice(0, limit),
      total: articles.length,
      source: 'espn-live',
    });
  } catch (error) {
    console.error('GET /api/news failed:', error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: 'Failed to load live NFL news.', articles: [] },
      { status: 500 }
    );
  }
}
