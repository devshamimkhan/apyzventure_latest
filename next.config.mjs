function toRemotePattern(urlString) {
  if (!urlString) return null;

  try {
    const url = new URL(urlString);
    return {
      protocol: url.protocol.replace(':', ''),
      hostname: url.hostname,
      port: url.port || undefined,
      pathname: '/**',
    };
  } catch {
    return null;
  }
}

const remotePatterns = [
  {
    protocol: 'https',
    hostname: 'images.unsplash.com',
    pathname: '/**',
  },
  {
    protocol: 'https',
    hostname: 'api.apyzventure.com',
    pathname: '/**',
  },
  {
    protocol: 'http',
    hostname: 'api.apyzventure.com',
    pathname: '/**',
  },
  {
    protocol: 'https',
    hostname: 'img.youtube.com',
    pathname: '/**',
  },
  toRemotePattern(process.env.NEXT_PUBLIC_FILE_SERVER_URL || 'http://localhost:30000'),
  toRemotePattern(process.env.NEXTAUTH_URL || 'http://localhost:3000'),
].filter(Boolean);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  images: {
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== 'production',
    remotePatterns,
  },
};

export default nextConfig;