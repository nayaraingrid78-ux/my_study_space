import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const REQUIRED_ENV = [
  'NOTION_TOKEN',
  'NOTION_KANBAN_DATA_SOURCE_ID',
  'NOTION_SUBJECTS_DATA_SOURCE_ID',
  'NOTION_NOTEBOOKS_DATA_SOURCE_ID',
  'NOTION_NOTES_DATA_SOURCE_ID',
  'NOTION_LIBRARY_DATA_SOURCE_ID',
  'NOTION_PAGES_DATA_SOURCE_ID',
  'APP_ACCESS_PASSWORD',
] as const;

export async function GET() {
  const missing = REQUIRED_ENV.filter((key) => !process.env[key]?.trim());
  const configured = missing.length === 0;

  return NextResponse.json(
    {
      status: configured ? 'ready_for_connection_check' : 'configuration_required',
      app: 'My Study Space',
      notionConfigured: Boolean(
        process.env.NOTION_TOKEN &&
        REQUIRED_ENV.slice(1, 7).every((key) => process.env[key]),
      ),
      accessProtectionConfigured: Boolean(process.env.APP_ACCESS_PASSWORD),
      missing,
      note: 'Este endpoint verifica variáveis locais; a conexão real com o Notion é validada ao consultar os recursos.',
    },
    { status: configured ? 200 : 503 },
  );
}
