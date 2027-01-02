/** @type {import('next').NextConfig} */
const nextConfig = {
	distDir: process.env.NEXT_DIST_DIR || '.next',
	transpilePackages: ['@financyou/backend', '@financyou/domain']
};

module.exports = nextConfig;
