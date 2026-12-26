// เซิร์ฟเวอร์ดูงานในเครื่องเท่านั้น ใช้ Node เพราะ macOS บล็อก Python ของระบบไม่ให้อ่านโฟลเดอร์ OneDrive ในแผง preview
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const root = import.meta.dirname;
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.pdf': 'application/pdf' };

createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://localhost'); // URL ยุบ ../ ให้แล้ว
    const path = decodeURIComponent(pathname);
    if (path.includes('..')) throw new Error('outside root');
    const file = join(root, path.endsWith('/') ? path + 'index.html' : path);
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file).toLowerCase()] ?? 'application/octet-stream', 'Cache-Control': 'no-store' }).end(body);
  } catch { res.writeHead(404).end('404'); }
}).listen(5180, '127.0.0.1', () => console.log('http://localhost:5180'));
