'use client';
import { useState } from 'react';
import { KanbanBoard } from './kanban-board';
import { ResourceBoard } from './resource-board';
import { CornellEditor } from './cornell-editor';
import { StudyDashboard } from './study-dashboard';
import { BookOpen, Brain, CalendarDays, ChevronLeft, ChevronRight, CircleHelp, Command, FilePlus2, GraduationCap, LayoutDashboard, Library, ListTodo, Menu, Plus, Search, Settings2, Sparkles } from 'lucide-react';

type Section='Dashboard'|'Kanban de estudos'|'Backlog de matérias'|'Meus cadernos'|'Notas Cornell'|'Biblioteca'|'Criar nova página'|'Configurações';
const nav:{label:Section;icon:typeof LayoutDashboard;group:string}[]=[
 {label:'Dashboard',icon:LayoutDashboard,group:'ESPAÇO'},{label:'Kanban de estudos',icon:ListTodo,group:'ESPAÇO'},{label:'Backlog de matérias',icon:GraduationCap,group:'ESPAÇO'},
 {label:'Meus cadernos',icon:BookOpen,group:'CONTEÚDO'},{label:'Notas Cornell',icon:Brain,group:'CONTEÚDO'},{label:'Biblioteca',icon:Library,group:'CONTEÚDO'},{label:'Criar nova página',icon:FilePlus2,group:'CONTEÚDO'},{label:'Configurações',icon:Settings2,group:'SISTEMA'}
];
export function AppShell(){
 const [active,setActive]=useState<Section>('Dashboard');const [collapsed,setCollapsed]=useState(false);const [mobileOpen,setMobileOpen]=useState(false);const [connection,setConnection]=useState<'idle'|'checking'|'connected'|'missing'|'error'>('idle');
 async function checkConnection(){setConnection('checking');try{const r=await fetch('/api/notion');setConnection(r.ok?'connected':r.status===503?'missing':'error')}catch{setConnection('error')}}
 return <div className="app-frame">
  <aside className={`sidebar ${collapsed?'collapsed':''} ${mobileOpen?'mobile-open':''}`}>
   <div className="brand"><div className="brand-mark"><Sparkles size={19}/></div>{!collapsed&&<div><strong>my study space</strong><span>PERSONAL LEARNING OS</span></div>}<button className="collapse-btn" onClick={()=>setCollapsed(!collapsed)} aria-label="Recolher menu">{collapsed?<ChevronRight size={16}/>:<ChevronLeft size={16}/>}</button></div>
   <div className="workspace-switch"><div className="workspace-avatar">S</div>{!collapsed&&<><span><b>Study Space</b><small>Workspace pessoal</small></span><ChevronRight size={14}/></>}</div>
   <div className="nav-scroll">{['ESPAÇO','CONTEÚDO','SISTEMA'].map(group=><div className="nav-group" key={group}><p>{!collapsed&&group}</p>{nav.filter(n=>n.group===group).map(item=><button key={item.label} className={`nav-item ${active===item.label?'active':''}`} onClick={()=>{setActive(item.label);setMobileOpen(false)}} title={collapsed?item.label:undefined}><item.icon size={17}/>{!collapsed&&<span>{item.label}</span>}{!collapsed&&item.label==='Criar nova página'&&<Plus size={14} className="nav-plus"/>}</button>)}</div>)}</div>
   <div className="sidebar-bottom"><div className="profile-avatar">M</div>{!collapsed&&<div className="profile-copy"><b>Meu espaço</b><span>Plano pessoal</span></div>}{!collapsed&&<button className="icon-button" aria-label="Ajuda"><CircleHelp size={17}/></button>}</div>
  </aside>
  <main className="main-area"><header className="topbar"><button className="mobile-menu icon-button" onClick={()=>setMobileOpen(!mobileOpen)}><Menu size={19}/></button><div className="breadcrumbs"><span>My Study Space</span><ChevronRight size={14}/><b>{active}</b></div><div className="top-actions"><button className="search-trigger" onClick={()=>setActive('Biblioteca')}><Search size={16}/><span>Buscar</span><kbd>⌘ K</kbd></button><span className="top-divider"/><button className="icon-button" aria-label="Calendário"><CalendarDays size={17}/></button><button className="icon-button" aria-label="Comandos"><Command size={17}/></button></div></header>
   <div className="page-content"><div className="page-heading"><div><div className="overline">SEU AMBIENTE DE APRENDIZADO</div><h1>{active==='Dashboard'?'Bom ter você de volta.':active}</h1><p>{active==='Dashboard'?'Um espaço seu para organizar ideias, acompanhar estudos e construir conhecimento.':'Organize seu conhecimento com clareza e no seu ritmo.'}</p></div><button className="primary-button" onClick={()=>setActive('Criar nova página')}><Plus size={16}/> Nova página</button></div>
    {active==='Dashboard'?<StudyDashboard navigate={section=>setActive(section as Section)}/>:
     active==='Kanban de estudos'?<KanbanBoard/>:
     active==='Backlog de matérias'?<ResourceBoard kind="subjects"/>:
     active==='Meus cadernos'?<ResourceBoard kind="notebooks"/>:
     active==='Notas Cornell'?<CornellEditor/>:
     active==='Biblioteca'?<ResourceBoard kind="library"/>:
     active==='Criar nova página'?<ResourceBoard kind="pages"/>:
     <div className="settings-grid"><section className="settings-card"><span className="overline">INTEGRAÇÃO</span><h2>Conectar ao Notion</h2><p>Os seis bancos do My Study Space foram criados dentro da página ML - Conceitos. Crie uma integração interna e compartilhe a página com ela.</p><ol><li>Abra <a href="https://www.notion.so/profile/integrations" target="_blank" rel="noreferrer">Minhas integrações no Notion</a> e crie uma integração interna.</li><li>Copie o token secreto para <code>NOTION_TOKEN</code> no arquivo <code>.env.local</code>.</li><li>Na página ML - Conceitos, abra <b>••• → Connections → Add connections</b> e selecione a integração.</li><li>Reinicie o aplicativo com <code>npm run dev</code>.</li></ol><button className="secondary-button" onClick={checkConnection}>Verificar conexão</button><span className={`connection-state ${connection}`}>{connection==='checking'?'Verificando…':connection==='connected'?'Conectado':connection==='missing'?'Aguardando configuração':connection==='error'?'Falha na conexão':''}</span></section><section className="settings-card"><span className="overline">SEGURANÇA</span><h2>Antes de publicar</h2><p>O token fica somente no servidor. Não envie o arquivo .env.local ao GitHub. Antes da publicação, mantenha autenticação de proprietário e HTTPS.</p><p>Os registros são gravados diretamente no Notion. Se a integração perder acesso, o aplicativo deve informar o erro.</p></section></div>}
    <footer className="app-footer"><span>MY STUDY SPACE</span><span>Feito para aprender no seu ritmo <Sparkles size={12}/></span></footer>
   </div>
  </main>
 </div>
}
