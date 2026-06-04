/** @type {import('next').NextConfig} */
const config = {
  experimental: {},
  env: {
    NEXT_PUBLIC_API_URL:
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1',
  },
};

module.exports = config;