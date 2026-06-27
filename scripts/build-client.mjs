import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { stripTypeScriptTypes } from 'node:module';

const sourcePath = resolve('src/client/app.ts');
const outputPath = resolve('public/assets/app.js');

const source = await readFile(sourcePath, 'utf8');
const output = stripTypeScriptTypes(source, { mode: 'strip' });

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, output, 'utf8');

console.log(`Built ${outputPath}`);
