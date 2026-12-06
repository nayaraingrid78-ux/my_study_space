import { NextRequest, NextResponse } from 'next/server';
async function validSession(value:string,password:string){
 const [timestamp,signature]=value.split('.');
 if(!timestamp||!signature)return false;
 const age=Date.now()-Number(timestamp);
 if(!Number.isFinite(age)||age<0||age>7*24*60*60*1000)return false;
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const signed=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(timestamp));
 const expected=Array.from(new Uint8Array(signed)).map(b=>b.toString(16).padStart(2,'0')).join('');
 if(expected.length!==signature.length)return false;
 let diff=0;for(let i=0;i<expected.length;i++)diff|=expected.charCodeAt(i)^signature.charCodeAt(i);return diff===0;
}
export async function middleware(req:NextRequest){
 const path=req.nextUrl.pathname;
 if(path.startsWith('/_next')||path==='/favicon.ico'||path==='/login'||path.startsWith('/api/auth/'))return NextResponse.next();
 const password=process.env.APP_ACCESS_PASSWORD;
 if(!password&&process.env.NODE_ENV!=='production')return NextResponse.next();
 const session=req.cookies.get('mss_session')?.value;
 if(password&&session&&await validSession(session,password))return NextResponse.next();
 if(path.startsWith('/api/'))return NextResponse.json({message:'Acesso não autorizado.'},{status:401});
 const url=req.nextUrl.clone();url.pathname='/login';return NextResponse.redirect(url);
}
export const config={matcher:['/((?!.*\\..*).*)','/api/:path*']};
