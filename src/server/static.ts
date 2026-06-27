import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { sendText } from './http.ts';
import type { MeshRoute } from './types.ts';

const publicRoot = resolve('public');

const contentTypes = new Map<string, string>([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
]);

export const staticRoutes: MeshRoute[] = [
  {
    method: 'GET',
    path: '*',
    async handle({ url, res }) {
      const requestedPath = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
      const filePath = resolve(join(publicRoot, normalize(decodeURIComponent(requestedPath))));

      if (!filePath.startsWith(publicRoot)) {
        sendText(res, 403, 'Forbidden');
        return;
      }

      try {
        const fileStat = await stat(filePath);

        if (!fileStat.isFile()) {
          sendText(res, 404, 'Not found');
          return;
        }

        res.writeHead(200, {
          'content-type': contentTypes.get(extname(filePath)) ?? 'application/octet-stream',
          'content-length': fileStat.size,
        });
        createReadStream(filePath).pipe(res);
      } catch {
        sendText(res, 404, 'Not found');
      }
    },
  },
];
