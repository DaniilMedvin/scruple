import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Без автогенерации AGENTS.md: правила проекта лежат в CLAUDE.md
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
