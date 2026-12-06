import { NextRequest, NextResponse } from 'next/server';
import { getDataSource, makeProperties, mapNotionPage, notionRequest, resources, replacePageBody, type ResourceKey } from '@/lib/notion-rest';
export const runtime = 'nodejs';
const allowed = new Set(Object.keys(resources));
async function resolve(context: { params: Promise<{resource:string}> }) {
  const {resource} = await context.params;
  if (!allowed.has(resource)) return null;
  return resource as ResourceKey;
}
function failure(error: unknown) {
  const message = error instanceof Error ? error.message : 'Falha inesperada na integração.';
  const status = message.includes('não configurado') ? 503 : 502;
  return NextResponse.json({error:'NOTION_REQUEST_FAILED',message},{status});
}
export async function GET(_req:NextRequest, context:{params:Promise<{resource:string}>}) {
  const key=await resolve(context); if(!key)return NextResponse.json({message:'Recurso não encontrado.'},{status:404});
  try { const items:any[]=[]; let cursor:string|undefined; do { const data=await notionRequest(`/data_sources/${getDataSource(key)}/query`,{method:'POST',body:JSON.stringify({page_size:100, ...(cursor?{start_cursor:cursor}:{}),sorts:[{timestamp:'last_edited_time',direction:'descending'}]})}); items.push(...data.results.map((p:any)=>mapNotionPage(key,p))); cursor=data.has_more?data.next_cursor:undefined; } while(cursor && items.length<500); return NextResponse.json({items,hasMore:Boolean(cursor)}); }
  catch(e){return failure(e);}
}
export async function POST(req:NextRequest,context:{params:Promise<{resource:string}>}) {
  const key=await resolve(context); if(!key)return NextResponse.json({message:'Recurso não encontrado.'},{status:404});
  try { const body=await req.json(); const titleKey=Object.keys(resources[key].fields).find(k=>resources[key].fields[k].type==='title')!; if(!String(body[titleKey]||'').trim())return NextResponse.json({message:'O título é obrigatório.'},{status:400}); const page=await notionRequest('/pages',{method:'POST',body:JSON.stringify({parent:{type:'data_source_id',data_source_id:getDataSource(key)},properties:makeProperties(key,body)})}); if(key==='pages' && typeof body.content==='string' && body.content.trim()) await replacePageBody(page.id,body.content); return NextResponse.json({item:mapNotionPage(key,page)},{status:201}); }
  catch(e){return failure(e);}
}
export async function PATCH(req:NextRequest,context:{params:Promise<{resource:string}>}) {
  const key=await resolve(context); if(!key)return NextResponse.json({message:'Recurso não encontrado.'},{status:404});
  try { const body=await req.json(); if(!body.id)return NextResponse.json({message:'ID obrigatório.'},{status:400}); const page=await notionRequest(`/pages/${body.id}`,{method:'PATCH',body:JSON.stringify({properties:makeProperties(key,body)})}); if(key==='pages' && typeof body.content==='string') await replacePageBody(body.id,body.content); return NextResponse.json({item:mapNotionPage(key,page)}); }
  catch(e){return failure(e);}
}
export async function DELETE(req:NextRequest,context:{params:Promise<{resource:string}>}) {
  const key=await resolve(context); if(!key)return NextResponse.json({message:'Recurso não encontrado.'},{status:404});
  try { const body=await req.json(); if(!body.id)return NextResponse.json({message:'ID obrigatório.'},{status:400}); await notionRequest(`/pages/${body.id}`,{method:'PATCH',body:JSON.stringify({archived:true})}); return NextResponse.json({deleted:true}); }
  catch(e){return failure(e);}
}
