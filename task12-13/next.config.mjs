/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["sql.js"],
  outputFileTracingIncludes: {
    "/api/**/*": ["./node_modules/sql.js/dist/*.wasm"],
  },
};

export default nextConfig;
