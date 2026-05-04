function isPrivateIpv4Hostname(hostname) {
  if (/^10\./.test(hostname)) return true;
  if (/^192\.168\./.test(hostname)) return true;

  const match = hostname.match(/^172\.(\d{1,3})\./);
  if (!match) return false;

  const secondOctet = Number(match[1]);
  return secondOctet >= 16 && secondOctet <= 31;
}

export function shouldBypassImageOptimization(src) {
  const value = String(src || '').trim();
  if (!value) return false;
  if (value.startsWith('blob:') || value.startsWith('data:')) return true;

  try {
    const url = new URL(value, 'http://localhost');
    const hostname = url.hostname.toLowerCase();

    return (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '::1' ||
      hostname === '[::1]' ||
      isPrivateIpv4Hostname(hostname)
    );
  } catch {
    return false;
  }
}
