/** @type {import('next').NextConfig} */
const nextConfig = {
  // V1 : on garde le modèle de cache "classique" de Next.js (export const revalidate),
  // plus simple à comprendre que Cache Components.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
