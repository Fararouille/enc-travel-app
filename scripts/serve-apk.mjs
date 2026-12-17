// Tiny APK file server for on-device installation.
// Serves the signed release APK over the LAN so a phone can download+install it.
// Usage: node scripts/serve-apk.mjs
import { createServer } from 'node:http';
import { statSync, createReadStream } from 'node:fs';
import { join } from 'node:path';
import { networkInterfaces } from 'node:os';

const APK = join(process.cwd(), 'android', 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk');
const PORT = 8090;

const server = createServer((req, res) => {
  if (req.url !== '/app-release.apk') {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Rien ici. Utilisez /app-release.apk');
    return;
  }
  const size = statSync(APK).size;
  res.writeHead(200, {
    'Content-Type': 'application/vnd.android.package-archive',
    'Content-Length': size,
    'Content-Disposition': 'attachment; filename="enc-travel.apk"',
    'Cache-Control': 'no-store',
  });
  createReadStream(APK).pipe(res);
});

server.listen(PORT, '0.0.0.0', () => {
  const ifaces = networkInterfaces();
  const ips = [];
  for (const name of Object.keys(ifaces)) {
    for (const net of ifaces[name] ?? []) {
      if (net.family === 'IPv4' && !net.internal) ips.push(net.address);
    }
  }
  console.log(`APK server ready on port ${PORT}`);
  for (const ip of ips) console.log(`  http://${ip}:${PORT}/app-release.apk`);
});