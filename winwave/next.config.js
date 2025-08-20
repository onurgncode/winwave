/** @type {import('next').NextConfig} */
const nextConfig = {
  // Build'den scripts klasörünü çıkar
  outputFileTracingExcludes: {
    '*': ['./scripts/**/*']
  }
}

module.exports = nextConfig 