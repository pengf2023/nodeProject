import { authRoutes } from './auth.ts';
import { createMeshServer } from './mesh.ts';
import { staticRoutes } from './static.ts';
import type { MeshRoute } from './types.ts';

const port = Number(process.env.PORT ?? 3000);

const routes: MeshRoute[] = [
  ...authRoutes,
  ...staticRoutes,
];

const server = createMeshServer(routes);

server.listen(port, () => {
  console.log(`Mesh system ready: http://localhost:${port}`);
});
