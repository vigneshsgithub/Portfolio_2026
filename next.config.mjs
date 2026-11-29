/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // three / drei ship ESM that Next can tree-shake when transpiled
  transpilePackages: ['three'],
  images: { formats: ['image/avif', 'image/webp'] },
  webpack: (config) => {
    // Import .glsl / .vert / .frag files as plain strings
    config.module.rules.push({
      test: /\.(glsl|vert|frag)$/,
      type: 'asset/source',
    });
    return config;
  },
  async headers() {
    return [
      {
        source: '/:file(head.glb|portrait-depth.png)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
};

export default nextConfig;
