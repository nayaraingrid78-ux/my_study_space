import { NextResponse } from 'next/server';
export const runtime='nodejs';
export async function GET(){
 const required=['NOTION_TOKEN','NOTION_KANBAN_DATA_SOURCE_ID','NOTION_SUBJECTS_DATA_SOURCE_ID','NOTION_NOTEBOOKS_DATA_SOURCE_ID','NOTION_NOTES_DATA_SOURCE_ID','NOTION_LIBRARY_DATA_SOURCE_ID','NOTION_PAGES_DATA_SOURCE_ID'];
 const missing=required.filter(k=>!process.env[k]);
 if(missing.length)return NextResponse.json({connected:false,missing,message:'Integração ainda não configurada no servidor.'},{status:503});
 try{
  const response=await fetch(`https://api.notion.com/v1/data_sources/${process.env.NOTION_KANBAN_DATA_SOURCE_ID}`,{headers:{Authorization:`Bearer ${process.env.NOTION_TOKEN}`,'Notion-Version':'2025-09-03'},cache:'no-store'});
  if(!response.ok){const body=await response.json().catch(()=>({}));return NextResponse.json({connected:false,message:body.message||'A integração não tem acesso à fonte de dados.'},{status:502});}
  return NextResponse.json({connected:true,message:'Integração com o Notion ativa.'});
 }catch{return NextResponse.json({connected:false,message:'Não foi possível alcançar o Notion.'},{status:502});}
}
