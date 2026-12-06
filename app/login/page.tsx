'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LockKeyhole, LoaderCircle, Sparkles } from 'lucide-react';
export default function LoginPage(){
 const [password,setPassword]=useState('');const [error,setError]=useState('');const [loading,setLoading]=useState(false);const router=useRouter();
 async function submit(e:React.FormEvent){e.preventDefault();setLoading(true);setError('');try{const r=await fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password})});const d=await r.json();if(!r.ok)throw new Error(d.message||'Não foi possível entrar.');router.replace('/');}catch(e:any){setError(e.message)}finally{setLoading(false)}}
 return <main className="login-screen"><form className="login-card" onSubmit={submit}><div className="brand-mark"><Sparkles size={20}/></div><span className="overline">PERSONAL LEARNING OS</span><h1>My Study Space</h1><p>Seu espaço de estudos, protegido e só seu.</p><div className="login-hint">Acesso privado. Configure APP_ACCESS_PASSWORD no servidor para ativar sua senha.</div><label className="field-label">Senha de acesso<input type="password" autoFocus value={password} onChange={e=>setPassword(e.target.value)} placeholder="Digite sua senha"/></label>{error&&<div className="login-error">{error}</div>}<button className="primary-button" type="submit" disabled={!password||loading}>{loading?<LoaderCircle className="spin" size={16}/>:<LockKeyhole size={16}/>} Entrar</button></form></main>
}
