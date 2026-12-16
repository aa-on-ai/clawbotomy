import { notebookRewrites } from './scripts/lib/notebook-public.mjs';

/** @type {import('next').NextConfig} */
const upgradeInsecureRequests = process.env.NODE_ENV === 'production' ? '; upgrade-insecure-requests' : '';
const developmentEval = process.env.NODE_ENV === 'production' ? '' : " 'unsafe-eval'";

const nextConfig = {
  outputFileTracingRoot: process.cwd(),
  outputFileTracingIncludes: {
    '/api/bench/**': ['./bench/prompts/**/*'],
  },
  async rewrites() {
    return {
      beforeFiles: [
        ...notebookRewrites(),
        { source: '/journal.html', destination: '/notebook/index.html' },
        { source: '/play/fetch', destination: '/play/fetch.html' },
        { source: '/sources.html', destination: '/notebook/sources.html' },
        ...['base.css', 'repair.css', 'cover.css', 'favicon.ico', 'favicon.svg', 'favicon-32.png', 'favicon-48.png', 'favicon-64.png', 'apple-touch-icon.png', 'share-cover.png'].map(file => ({ source: '/' + file, destination: '/notebook/' + file })),
      ],
    };
  },
  async redirects() {
    return [
      { source: '/references.html', destination: '/sources.html', permanent: false },
      { source: '/lab/:path*', destination: '/about', permanent: true },
      { source: '/routing', destination: '/checkups', permanent: true },
      { source: '/trust', destination: '/checkups', permanent: true },
    ];
  },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        {
          key: 'Content-Security-Policy',
          value: `default-src 'self'; script-src 'self' 'unsafe-inline'${developmentEval}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; media-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'${upgradeInsecureRequests}`,
        },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
      ],
    }];
  },
};

export default nextConfig;
