import { randomUUID } from 'node:crypto';
import { readJson, sendJson } from './http.ts';
import type { MeshRoute } from './types.ts';

type LoginPayload = {
  username?: string;
  password?: string;
};

type Session = {
  token: string;
  user: {
    id: string;
    name: string;
    role: string;
  };
  createdAt: string;
};

const demoUser = {
  id: 'u_admin',
  username: 'admin',
  password: 'admin123',
  name: '系统管理员',
  role: 'admin',
};

const sessions = new Map<string, Session>();

export const authRoutes: MeshRoute[] = [
  {
    method: 'POST',
    path: '/api/login',
    async handle({ req, res }) {
      const payload = await readJson<LoginPayload>(req);
      const username = payload.username?.trim() ?? '';
      const password = payload.password ?? '';

      if (username !== demoUser.username || password !== demoUser.password) {
        sendJson(res, 401, {
          ok: false,
          message: '用户名或密码不正确',
        });
        return;
      }

      const token = randomUUID();
      const session: Session = {
        token,
        user: {
          id: demoUser.id,
          name: demoUser.name,
          role: demoUser.role,
        },
        createdAt: new Date().toISOString(),
      };

      sessions.set(token, session);
      sendJson(res, 200, {
        ok: true,
        token,
        user: session.user,
      });
    },
  },
  {
    method: 'GET',
    path: '/api/session',
    handle({ req, res }) {
      const token = getBearerToken(req.headers.authorization);
      const session = token ? sessions.get(token) : undefined;

      if (!session) {
        sendJson(res, 401, {
          ok: false,
          message: '登录状态已失效',
        });
        return;
      }

      sendJson(res, 200, {
        ok: true,
        user: session.user,
        createdAt: session.createdAt,
      });
    },
  },
  {
    method: 'POST',
    path: '/api/logout',
    handle({ req, res }) {
      const token = getBearerToken(req.headers.authorization);

      if (token) {
        sessions.delete(token);
      }

      sendJson(res, 200, { ok: true });
    },
  },
];

function getBearerToken(header: string | undefined): string | null {
  if (!header?.startsWith('Bearer ')) {
    return null;
  }

  return header.slice('Bearer '.length).trim() || null;
}
