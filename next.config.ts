import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/index.html',
        destination: '/',
        permanent: true,
      },
      {
        source: '/teams.html',
        destination: '/teams',
        permanent: true,
      },
      {
        source: '/game-day.html',
        destination: '/game-day',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
