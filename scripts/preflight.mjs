import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const requiredFiles = [
  'app/page.tsx',
  'app/login/page.tsx',
  'app/api/[resource]/route.ts',
  'app/api/notion/route.ts',
  'app/api/health/route.ts',
  'app/api/auth/login/route.ts',
  'app/api/auth/logout/route.ts',
  'components/kanban-board.tsx',
  'components/cornell-editor.tsx',
  'components/resource-board.tsx',
  'lib/notion-rest.ts',
  '.env.example',
];
const missingFiles = requiredFiles.filter((file) => !existsSync(resolve(root, file)));
const envExample = readFileSync(resolve(root, '.env.example'), 'utf8');
const requiredEnv = [
  'NOTION_TOKEN',
  'NOTION_KANBAN_DATA_SOURCE_ID',
  'NOTION_SUBJECTS_DATA_SOURCE_ID',
  'NOTION_NOTEBOOKS_DATA_SOURCE_ID',
  'NOTION_NOTES_DATA_SOURCE_ID',
  'NOTION_LIBRARY_DATA_SOURCE_ID',
  'NOTION_PAGES_DATA_SOURCE_ID',
  'APP_ACCESS_PASSWORD',
];
const missingEnvDocs = requiredEnv.filter((key) => !envExample.includes(`${key}=`));
const notionClient = readFileSync(resolve(root, 'lib/notion-rest.ts'), 'utf8');
const checks = [
  ['Notion API usa token server-side', /process\.env\.NOTION_TOKEN/.test(notionClient)],
  ['Token não é exposto via NEXT_PUBLIC', !/NEXT_PUBLIC_NOTION_TOKEN/.test(envExample)],
  ['CRUD possui arquivamento lógico', /archived:\s*true/.test(readFileSync(resolve(root, 'app/api/[resource]/route.ts'), 'utf8'))],
  ['Editor de páginas converte Markdown em blocos', /markdownToNotionBlocks/.test(notionClient)],
  ['Sessão de acesso usa cookie HttpOnly', /httpOnly:\s*true/.test(readFileSync(resolve(root, 'app/api/auth/login/route.ts'), 'utf8'))],
];

console.log('\nMy Study Space — verificação estática\n');
for (const file of missingFiles) console.error(`FALHA: arquivo ausente: ${file}`);
for (const key of missingEnvDocs) console.error(`FALHA: variável ausente no .env.example: ${key}`);
for (const [label, passed] of checks) console.log(`${passed ? 'OK' : 'FALHA'}: ${label}`);
console.log(`\nArquivos obrigatórios: ${requiredFiles.length - missingFiles.length}/${requiredFiles.length}`);
console.log(`Variáveis documentadas: ${requiredEnv.length - missingEnvDocs.length}/${requiredEnv.length}`);
if (missingFiles.length || missingEnvDocs.length || checks.some(([, passed]) => !passed)) process.exitCode = 1;
else console.log('\nVerificação estática concluída. Isso não substitui npm run build nem teste com token real do Notion.');
