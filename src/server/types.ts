import type { IncomingMessage, ServerResponse } from 'node:http';

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export type MeshContext = {
  req: IncomingMessage;
  res: ServerResponse;
  url: URL;
};

export type MeshRoute = {
  method: string;
  path: string;
  handle: (context: MeshContext) => Promise<void> | void;
};
