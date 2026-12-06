'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, BookOpen, ChevronDown, ChevronRight, ExternalLink, FilePlus2, LoaderCircle, Pencil, Plus, Search, Trash2, X, Check } from 'lucide-react';

type Kind='subjects'|'notebooks'|'notes'|'library'|'pages';
type Item=Record<string,any>&{id:string;url?:string;updatedAt?:string};
const config:Record<Kind,{title:string;singular:string;fields:{key:string;label:string;kind?:'textarea'|'select'|'date'|'url'|'tags'|'notebook'|'parentPage';options?:string[];placeholder?:string}[]}>={
 subjects:{title:'Backlog de matérias',singular:'matéria',fields:[{key:'title',label:'Matéria',placeholder:'Ex.: Regressão logística'},{key:'description',label:'Descrição',kind:'textarea'},{key:'area',label:'Área',kind:'select',options:['Estatística','Machine Learning','Engenharia de Dados','Deep Learning','MLOps','Outros']},{key:'priority',label:'Prioridade',kind:'select',options:['Baixa','Média','Alta']},{key:'status',label:'Status',kind:'select',options:['Não iniciada','Em estudo','Concluída']}]},
 notebooks:{title:'Meus cadernos',singular:'caderno',fields:[{key:'title',label:'Nome do caderno',placeholder:'Ex.: Machine Learning'},{key:'description',label:'Descrição',kind:'textarea'},{key:'area',label:'Área',kind:'select',options:['Estatística','Machine Learning','Engenharia de Dados','Deep Learning','MLOps','Outros']},{key:'color',label:'Cor',kind:'select',options:['Berry','Plum','Copper','Graphite']}]},
 notes:{title:'Notas Cornell',singular:'nota',fields:[{key:'title',label:'Título',placeholder:'Tema da anotação'},{key:'cues',label:'Pistas / perguntas',kind:'textarea'},{key:'notes',label:'Anotações',kind:'textarea'},{key:'summary',label:'Resumo',kind:'textarea'},{key:'date',label:'Data de estudo',kind:'date'},{key:'notebookId',label:'Caderno vinculado',kind:'notebook'},{key:'tags',label:'Tags (separe por vírgula)',kind:'tags',placeholder:'Conceito, Revisão'}]},
 library:{title:'Biblioteca de conteúdos',singular:'material',fields:[{key:'title',label:'Título',placeholder:'Nome do material'},{key:'url',label:'Link',kind:'url',placeholder:'https://...'},{key:'type',label:'Tipo',kind:'select',options:['Artigo','Livro','Vídeo','Curso','Documentação','Outro']},{key:'description',label:'Descrição',kind:'textarea'},{key:'tags',label:'Tags (separe por vírgula)',kind:'tags',placeholder:'Machine Learning, IA'}]},
 pages:{title:'Páginas personalizadas',singular:'página',fields:[{key:'title',label:'Título',placeholder:'Nome da página'},{key:'category',label:'Categoria',kind:'select',options:['Estudo','Projeto','Planejamento','Pessoal','Outro']},{key:'content',label:'Conteúdo',kind:'textarea'},{key:'parentPageId',label:'Página superior',kind:'parentPage'}]},
};
function PageTree({items, childrenByParent, depth=0, onEdit, onDelete}:{items:Item[];childrenByParent:Record<string,Item[]>;depth?:number;onEdit:(item:Item)=>void;onDelete:(item:Item)=>void}){
 const [expanded,setExpanded]=useState<Record<string,boolean>>({});
 if(!items.length)return null;
 return <div className="page-tree">{items.map(item=>{const children=childrenByParent[item.id]||[];const isOpen=expanded[item.id]??true;return <div className="page-tree-node" key={item.id}><div className="page-tree-row" style={{paddingLeft:depth*22}}>{children.length>0?<button className="page-tree-toggle" onClick={()=>setExpanded(v=>({...v,[item.id]:!isOpen}))} aria-label={isOpen?'Recolher subpáginas':'Expandir subpáginas'}>{isOpen?<ChevronDown size={15}/>:<ChevronRight size={15}/>}</button>:<span className="page-tree-spacer"/>}<div className="page-tree-title"><b>{item.title||'Página sem título'}</b><small>{item.category||'Página'} · {children.length} subpágina(s)</small></div><div className="resource-actions"><button className="icon-button" onClick={()=>onEdit(item)} title="Editar página"><Pencil size={14}/></button><button className="icon-button" onClick={()=>onDelete(item)} title="Excluir página"><Trash2 size={14}/></button></div></div>{isOpen&&children.length>0&&<PageTree items={children} childrenByParent={childrenByParent} depth={depth+1} onEdit={onEdit} onDelete={onDelete}/>}</div>})}</div>;
}

export function ResourceBoard({kind}:{kind:Kind}){
 const cfg=config[kind];const [items,setItems]=useState<Item[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');const [query,setQuery]=useState('');const [editing,setEditing]=useState<Item|null>(null);const [open,setOpen]=useState(false);const [values,setValues]=useState<Record<string,string>>({});const [saving,setSaving]=useState(false);const [notebooks,setNotebooks]=useState<{id:string;title:string}[]>([]);const [template,setTemplate]=useState('blank');const contentRef=useRef<HTMLTextAreaElement|null>(null);
 const load=useCallback(async()=>{setLoading(true);setError('');try{const r=await fetch(`/api/${kind}`,{cache:'no-store'});const d=await r.json();if(!r.ok)throw new Error(d.message||'Não foi possível carregar os registros.');setItems(d.items||[]);}catch(e:any){setError(e.message||'Falha ao consultar o Notion.');}finally{setLoading(false);}},[kind]);
 useEffect(()=>{void load();},[load]);
 useEffect(()=>{if(kind==='notes'){fetch('/api/notebooks',{cache:'no-store'}).then(r=>r.json()).then(d=>setNotebooks((d.items||[]).map((n:Item)=>({id:n.id,title:n.title})))).catch(()=>setNotebooks([]));}},[kind]);
 const visible=useMemo(()=>items.filter(item=>JSON.stringify(item).toLowerCase().includes(query.toLowerCase())),[items,query]);
 const pageChildren=useMemo(()=>kind==='pages'?items.reduce((acc,item)=>{const parent=String(item.parentPageId||'');const key=parent||'__root__';(acc[key]??=[]).push(item);return acc;},{} as Record<string,Item[]>):{},[items,kind]);
 function newItem(){setEditing(null);setValues({});setTemplate('blank');setOpen(true)}
 function editItem(item:Item){setEditing(item);setTemplate('blank');const v:Record<string,string>={};cfg.fields.forEach(f=>v[f.key]=Array.isArray(item[f.key])?item[f.key].join(', '):String(item[f.key]||''));setValues(v);setOpen(true)}
 function applyTemplate(value:string){setTemplate(value);const templates:Record<string,string>={blank:'',concept:'# Conceito\n\n## Definição\n\n## Como funciona\n\n## Exemplo\n\n## Pontos importantes\n',study:'# Objetivo do estudo\n\n## O que preciso aprender\n\n## Anotações\n\n## Dúvidas\n\n## Revisão\n',project:'# Objetivo\n\n## Contexto\n\n## Etapas\n\n## Decisões\n\n## Próximas ações\n'};setValues(v=>({...v,content:templates[value]||''}));}
 function insertMarkup(before:string,after=''){const el=contentRef.current;if(!el)return;const start=el.selectionStart,end=el.selectionEnd;const selected=el.value.slice(start,end);const next=el.value.slice(0,start)+before+selected+after+el.value.slice(end);setValues(v=>({...v,content:next}));requestAnimationFrame(()=>{el.focus();el.setSelectionRange(start+before.length,start+before.length+selected.length);});}
 async function save() {
    setSaving(true);
    setError('');

    try {
      const body: Record<string, unknown> = {
        ...values,
        ...(editing ? { id: editing.id } : {}),
      };

      if (kind === 'notes' || kind === 'library') {
        body.tags = values.tags || '';
      }

      const r = await fetch(`/api/${kind}`, {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const d = await r.json();

      if (!r.ok) {
        throw new Error(d.message || 'Não foi possível salvar.');
      }

      setItems(old =>
        editing
          ? old.map(i => i.id === editing.id ? d.item : i)
          : [d.item, ...old]
      );

      setOpen(false);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao salvar no Notion.');
    } finally {
      setSaving(false);
    }
  }
 async function remove(item:Item){if(!window.confirm(`Mover “${item.title||item.name||'este registro'}” para a lixeira do Notion?`))return;try{const r=await fetch(`/api/${kind}`,{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:item.id})});const d=await r.json();if(!r.ok)throw new Error(d.message);setItems(old=>old.filter(i=>i.id!==item.id));}catch(e:any){setError(e.message||'Não foi possível excluir.')}}
 return <div className="resource-wrap"><div className="kanban-toolbar"><div className="kanban-count">{items.length} {items.length===1?'registro':'registros'}</div><div className="kanban-tools"><label className="kanban-search"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar..."/></label><button className="primary-button" onClick={newItem}><Plus size={15}/> Novo {cfg.singular}</button></div></div>
 {error&&<div className="kanban-alert"><AlertCircle size={16}/><span>{error}</span><button onClick={()=>void load()}>Tentar novamente</button></div>}
 {loading?<div className="kanban-loading"><LoaderCircle className="spin" size={22}/> Consultando o Notion…</div>:visible.length===0?<div className="empty-state resource-empty"><div className="empty-icon">{kind==='notebooks'?<BookOpen size={25}/>:kind==='pages'?<FilePlus2 size={25}/>:<Plus size={25}/>}</div><h2>{items.length?'Nenhum resultado encontrado':`Seu primeiro ${cfg.singular} começa aqui`}</h2><p>{items.length?'Tente outro termo de busca.':'Crie um registro para começar. O conteúdo será salvo diretamente no seu Notion.'}</p><button className="primary-button" onClick={newItem}><Plus size={15}/> Criar {cfg.singular}</button></div>:kind==='pages'?<div className="page-tree-panel"><div className="page-tree-heading"><div><b>Estrutura das páginas</b><small>Expanda e recolha páginas para navegar pela hierarquia</small></div><span>{items.length} páginas</span></div><PageTree items={query?visible.filter(i=>!i.parentPageId||visible.some(v=>v.id===i.parentPageId)):pageChildren.__root__||[]} childrenByParent={pageChildren} onEdit={editItem} onDelete={item=>void remove(item)}/></div>:<div className={`resource-grid ${kind==='notes'?'notes-grid':''}`}>{visible.map(item=><article className="resource-card" key={item.id}><div className="resource-card-head"><span className={`resource-symbol ${kind}`}>{kind==='notebooks'?'CADERNO':kind==='notes'?'CORNELL':kind==='library'?'REFERÊNCIA':'MATÉRIA'}</span><div className="resource-actions"><button className="icon-button" onClick={()=>editItem(item)} title="Editar"><Pencil size={15}/></button><button className="icon-button" onClick={()=>void remove(item)} title="Excluir"><Trash2 size={15}/></button></div></div><h3>{item.title||'Sem título'}</h3>{(item.description||item.content||item.summary)&&<p>{item.description||item.content||item.summary}</p>}{kind==='notes'&&item.cues&&<div className="note-preview"><b>Pistas</b><span>{item.cues}</span></div>}{kind==='notes'&&item.notes&&<div className="note-preview"><b>Anotações</b><span>{item.notes}</span></div>}<div className="resource-meta">{[item.area,item.status,item.priority,item.type,item.category,Array.isArray(item.tags)?item.tags.join(' · '):''].filter(Boolean).map((v,i)=><span key={i}>{v}</span>)}</div><div className="resource-card-foot"><small>{item.updatedAt?new Date(item.updatedAt).toLocaleDateString('pt-BR'):''}</small>{item.url&&<a href={item.url} target="_blank" rel="noreferrer"><ExternalLink size={14}/> Abrir no Notion</a>}</div></article>)}</div>}
 {open&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setOpen(false)}}><div className="card-modal resource-modal"><div className="modal-heading"><div><span className="overline">{cfg.title.toUpperCase()}</span><h2>{editing?'Editar':'Novo'} {cfg.singular}</h2></div><button className="icon-button" onClick={()=>setOpen(false)}><X size={18}/></button></div><div className="resource-form-fields">{cfg.fields.map(f=><label className="field-label" key={f.key}>{f.label}{(f.kind==='notebook'||f.kind==='parentPage')?<select value={values[f.key]||''} onChange={e=>setValues(v=>({...v,[f.key]:e.target.value}))}><option value="">{f.kind==='notebook'?'Sem caderno vinculado':'Página principal (sem superior)'}</option>{(f.kind==='notebook'?notebooks:items.filter(i=>i.id!==editing?.id)).map(n=><option key={n.id} value={n.id}>{n.title}</option>)}</select>:f.kind==='textarea'&&kind==='pages'&&f.key==='content'?<div className="page-editor">{!editing&&<label className="field-label">Modelo inicial<select value={template} onChange={e=>applyTemplate(e.target.value)}><option value="blank">Página em branco</option><option value="concept">Estudo de conceito</option><option value="study">Sessão de estudo</option><option value="project">Projeto</option></select></label>}<div className="page-editor-toolbar"><button type="button" onClick={()=>insertMarkup('# ')}>Título</button><button type="button" onClick={()=>insertMarkup('## ')}>Subtítulo</button><button type="button" onClick={()=>insertMarkup('**','**')}><b>B</b></button><button type="button" onClick={()=>insertMarkup('*','*')}><i>I</i></button><button type="button" onClick={()=>insertMarkup('- ')}>Lista</button><button type="button" onClick={()=>insertMarkup('> ')}>Citação</button><button type="button" onClick={()=>insertMarkup('`','`')}>Código</button></div><textarea ref={contentRef} className="page-editor-textarea" rows={16} value={values[f.key]||''} onChange={e=>setValues(v=>({...v,[f.key]:e.target.value}))} placeholder="Escreva sua página. Use a barra de ferramentas para estruturar o conteúdo."/><small>Editor textual com atalhos Markdown. O conteúdo é armazenado no campo de conteúdo do Notion.</small></div>:f.kind==='textarea'?<textarea rows={f.key==='content'||f.key==='notes'?7:4} value={values[f.key]||''} onChange={e=>setValues(v=>({...v,[f.key]:e.target.value}))} placeholder={f.placeholder||''}/>:f.kind==='select'?<select value={values[f.key]||''} onChange={e=>setValues(v=>({...v,[f.key]:e.target.value}))}><option value="">Selecione</option>{f.options?.map(o=><option key={o}>{o}</option>)}</select>:<input type={f.kind==='date'?'date':f.kind==='url'?'url':'text'} value={values[f.key]||''} onChange={e=>setValues(v=>({...v,[f.key]:e.target.value}))} placeholder={f.placeholder||''}/>}</label>)}</div><div className="modal-actions"><button className="secondary-button" onClick={()=>setOpen(false)}>Cancelar</button><button className="primary-button" disabled={!values.title?.trim()||saving} onClick={()=>void save()}>{saving?<LoaderCircle className="spin" size={15}/>:<Check size={15}/>} {saving?'Salvando…':'Salvar no Notion'}</button></div></div></div>}
 </div>
}
