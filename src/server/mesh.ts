import { createServer } from 'node:http';
import { sendJson } from './http.ts';
import type { MeshRoute } from './types.ts';

export function createMeshServer(routes: MeshRoute[]) {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
      const route = routes.find(
        (item) =>
          item.method === req.method &&
          (item.path === url.pathname || item.path === '*'),
      );

      if (!route) {
        sendJson(res, 404, {
          ok: false,
          message: '接口不存在',
        });
        return;
      }

      await route.handle({ req, res, url });
    } catch (error) {
      console.error(error);
      sendJson(res, 500, {
        ok: false,
        message: '服务暂时不可用',
      });
    }
  });
}
