const API = 'https://api.notion.com/v1';
const VERSION = '2025-09-03';

export type ResourceKey = 'kanban' | 'subjects' | 'notebooks' | 'notes' | 'library' | 'pages';
type Field = { property: string; type: 'title'|'rich_text'|'select'|'multi_select'|'date'|'url'|'relation'; label: string };
type ResourceConfig = { dataSourceEnv: string; title: string; fields: Record<string, Field> };

export const resources: Record<ResourceKey, ResourceConfig> = {
  kanban: { dataSourceEnv:'NOTION_KANBAN_DATA_SOURCE_ID', title:'Kanban', fields:{
    title:{property:'Título',type:'title',label:'Título'}, description:{property:'Descrição',type:'rich_text',label:'Descrição'}, status:{property:'Status',type:'select',label:'Etapa'}, priority:{property:'Prioridade',type:'select',label:'Prioridade'}, category:{property:'Categoria',type:'select',label:'Categoria'}, dueDate:{property:'Prazo',type:'date',label:'Prazo'} } },
  subjects: { dataSourceEnv:'NOTION_SUBJECTS_DATA_SOURCE_ID', title:'Matérias', fields:{
    title:{property:'Matéria',type:'title',label:'Matéria'}, description:{property:'Descrição',type:'rich_text',label:'Descrição'}, area:{property:'Área',type:'select',label:'Área'}, priority:{property:'Prioridade',type:'select',label:'Prioridade'}, status:{property:'Status',type:'select',label:'Status'} } },
  notebooks: { dataSourceEnv:'NOTION_NOTEBOOKS_DATA_SOURCE_ID', title:'Cadernos', fields:{
    title:{property:'Caderno',type:'title',label:'Caderno'}, description:{property:'Descrição',type:'rich_text',label:'Descrição'}, area:{property:'Área',type:'select',label:'Área'}, color:{property:'Cor',type:'select',label:'Cor'} } },
  notes: { dataSourceEnv:'NOTION_NOTES_DATA_SOURCE_ID', title:'Notas Cornell', fields:{
    title:{property:'Título',type:'title',label:'Título'}, cues:{property:'Pistas',type:'rich_text',label:'Pistas'}, notes:{property:'Anotações',type:'rich_text',label:'Anotações'}, summary:{property:'Resumo',type:'rich_text',label:'Resumo'}, date:{property:'Data de estudo',type:'date',label:'Data de estudo'}, notebookId:{property:'Caderno',type:'relation',label:'Caderno'}, tags:{property:'Tags',type:'multi_select',label:'Tags'} } },
  library: { dataSourceEnv:'NOTION_LIBRARY_DATA_SOURCE_ID', title:'Biblioteca', fields:{
    title:{property:'Título',type:'title',label:'Título'}, url:{property:'URL',type:'url',label:'URL'}, type:{property:'Tipo',type:'select',label:'Tipo'}, description:{property:'Descrição',type:'rich_text',label:'Descrição'}, tags:{property:'Tags',type:'multi_select',label:'Tags'} } },
  pages: { dataSourceEnv:'NOTION_PAGES_DATA_SOURCE_ID', title:'Páginas', fields:{
    title:{property:'Título',type:'title',label:'Título'}, content:{property:'Conteúdo',type:'rich_text',label:'Conteúdo'}, category:{property:'Categoria',type:'select',label:'Categoria'}, parentPageId:{property:'Página superior',type:'relation',label:'Página superior'} } },
};

export function getDataSource(key: ResourceKey) {
  const id = process.env[resources[key].dataSourceEnv];
  if (!id) throw new Error(`Configure ${resources[key].dataSourceEnv} no .env.local.`);
  return id;
}

export async function notionRequest(path: string, init: RequestInit = {}) {
  const token = process.env.NOTION_TOKEN;
  if (!token) throw new Error('NOTION_TOKEN não configurado.');
  const response = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization:`Bearer ${token}`, 'Notion-Version':VERSION, 'Content-Type':'application/json', ...(init.headers||{}) },
    cache:'no-store',
  });
  const body = await response.json().catch(()=>({}));
  if (!response.ok) throw new Error(body.message || body.code || `Notion API respondeu ${response.status}.`);
  return body;
}

export function makeProperties(key: ResourceKey, values: Record<string, unknown>) {
  const properties: Record<string, unknown> = {};
  for (const [fieldKey, field] of Object.entries(resources[key].fields)) {
    if (!(fieldKey in values)) continue;
    const value = values[fieldKey];
    if (field.type === 'title' || field.type === 'rich_text') {
      const text = String(value ?? '');
      const chunks = text.match(/[\s\S]{1,2000}/g) || [];
      properties[field.property] = field.type === 'title' ? { title:chunks.slice(0,1).map(content=>({text:{content}})) } : { rich_text:chunks.slice(0,100).map(content=>({text:{content}})) };
    } else if (field.type === 'select') {
      properties[field.property] = { select:value ? {name:String(value).slice(0,100)} : null };
    } else if (field.type === 'multi_select') {
      const valuesArray = Array.isArray(value) ? value : String(value||'').split(',').map(s=>s.trim()).filter(Boolean);
      properties[field.property] = { multi_select:valuesArray.slice(0,20).map(v=>({name:String(v).slice(0,100)})) };
    } else if (field.type === 'date') {
      properties[field.property] = { date:value ? {start:String(value)} : null };
    } else if (field.type === 'url') {
      properties[field.property] = { url:value ? String(value).slice(0,2000) : null };
    } else if (field.type === 'relation') {
      properties[field.property] = { relation:value ? [{id:String(value)}] : [] };
    }
  }
  return properties;
}

function plain(value: any) { return (value?.title || value?.rich_text || []).map((x:any)=>x.plain_text || x.text?.content || '').join(''); }
export function mapNotionPage(key: ResourceKey, page: any) {
  const result: Record<string, any> = { id:page.id, url:page.url, updatedAt:page.last_edited_time };
  for (const [fieldKey, field] of Object.entries(resources[key].fields)) {
    const value = page.properties?.[field.property];
    if (field.type === 'title' || field.type === 'rich_text') result[fieldKey] = plain(value);
    else if (field.type === 'select') result[fieldKey] = value?.select?.name || '';
    else if (field.type === 'multi_select') result[fieldKey] = (value?.multi_select||[]).map((v:any)=>v.name);
    else if (field.type === 'date') result[fieldKey] = value?.date?.start || '';
    else if (field.type === 'url') result[fieldKey] = value?.url || '';
    else if (field.type === 'relation') result[fieldKey] = value?.relation?.[0]?.id || '';
  }
  return result;
}


// Converte Markdown simples em blocos nativos do Notion para o corpo de páginas.
function richText(content: string) {
  const chunks = content.match(/[\s\S]{1,2000}/g) || [];
  return chunks.slice(0, 100).map(text => ({ type: 'text', text: { content: text } }));
}
export function markdownToNotionBlocks(markdown: string) {
  const lines = markdown.replace(/\r/g, '').split('\n');
  const blocks: any[] = [];
  let paragraph: string[] = [];
  let code: string[] = [];
  let inCode = false;
  const flush = () => {
    const value = paragraph.join(' ').trim();
    if (value) blocks.push({ object:'block', type:'paragraph', paragraph:{rich_text:richText(value)} });
    paragraph = [];
  };
  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      if (inCode) {
        blocks.push({object:'block',type:'code',code:{language:'plain text',rich_text:richText(code.join('\n'))}});
        code=[]; inCode=false;
      } else { flush(); inCode=true; }
      continue;
    }
    if (inCode) { code.push(line); continue; }
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    const bullet = line.match(/^\s*[-*]\s+(.+)$/);
    const numbered = line.match(/^\s*\d+[.)]\s+(.+)$/);
    const quote = line.match(/^>\s?(.+)$/);
    if (heading || bullet || numbered || quote || !line.trim()) flush();
    if (!line.trim()) continue;
    if (heading) {
      const level=heading[1].length;
      const type=level===1?'heading_1':level===2?'heading_2':'heading_3';
      blocks.push({object:'block',type,[type]:{rich_text:richText(heading[2])}});
    } else if (bullet) blocks.push({object:'block',type:'bulleted_list_item',bulleted_list_item:{rich_text:richText(bullet[1])}});
    else if (numbered) blocks.push({object:'block',type:'numbered_list_item',numbered_list_item:{rich_text:richText(numbered[1])}});
    else if (quote) blocks.push({object:'block',type:'quote',quote:{rich_text:richText(quote[1])}});
    else paragraph.push(line.trim());
  }
  if (inCode) blocks.push({object:'block',type:'code',code:{language:'plain text',rich_text:richText(code.join('\n'))}});
  flush();
  return blocks.slice(0, 100);
}

const BODY_START = '⟦MY STUDY SPACE · CONTEÚDO GERENCIADO · INÍCIO⟧';
const BODY_END = '⟦MY STUDY SPACE · CONTEÚDO GERENCIADO · FIM⟧';
function markerBlock(value: string) {
  return { object:'block', type:'paragraph', paragraph:{ rich_text:[{type:'text',text:{content:value}}] } };
}

// Atualiza somente o trecho delimitado pelo aplicativo, preservando blocos
// que o usuário tenha criado manualmente fora dessa região.
export async function replacePageBody(pageId: string, markdown: string) {
  let cursor: string | undefined;
  const existing: any[] = [];
  do {
    const query = cursor ? `?start_cursor=${encodeURIComponent(cursor)}&page_size=100` : '?page_size=100';
    const result = await notionRequest(`/blocks/${pageId}/children${query}`);
    existing.push(...(result.results || []));
    cursor = result.has_more ? result.next_cursor : undefined;
  } while (cursor);

  const textOf = (block: any) => (block?.[block.type]?.rich_text || []).map((part:any) => part.plain_text || part.text?.content || '').join('');
  const startIndex = existing.findIndex(block => textOf(block) === BODY_START);
  const endIndex = startIndex >= 0 ? existing.findIndex((block, index) => index > startIndex && textOf(block) === BODY_END) : -1;
  if (startIndex >= 0 && endIndex > startIndex) {
    for (const block of existing.slice(startIndex, endIndex + 1)) {
      await notionRequest(`/blocks/${block.id}`, { method:'DELETE' });
    }
  }

  const content = markdownToNotionBlocks(markdown);
  const children = [markerBlock(BODY_START), ...content, markerBlock(BODY_END)];
  for (let i=0; i<children.length; i+=100) {
    await notionRequest(`/blocks/${pageId}/children`, { method:'PATCH', body:JSON.stringify({children:children.slice(i,i+100)}) });
  }
}
