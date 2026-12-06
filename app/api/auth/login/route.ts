import { NextRequest, NextResponse } from 'next/server';
import { createHmac } from 'node:crypto';
export const runtime='nodejs';
export async function POST(req:NextRequest){
 const password=process.env.APP_ACCESS_PASSWORD;
 if(!password)return NextResponse.json({message:'Defina APP_ACCESS_PASSWORD no .env.local antes de ativar o acesso protegido.'},{status:503});
 const body=await req.json().catch(()=>({}));
 if(typeof body.password!=='string'||body.password!==password)return NextResponse.json({message:'Senha incorreta.'},{status:401});
 const timestamp=Date.now().toString();
 const signature=createHmac('sha256',password).update(timestamp).digest('hex');
 const response=NextResponse.json({ok:true});
 response.cookies.set('mss_session',`${timestamp}.${signature}`,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:60*60*24*7});
 return response;
}
