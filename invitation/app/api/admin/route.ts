import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { readEntries, approveWish, storageMode, addEntry } from '@/lib/storage';
import { isAdmin, makeSession, passwordMatches, sameOrigin, rateLimit, apiError } from '@/lib/security';
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function GET() { if(!await isAdmin())return new Response(null,{status:401});try{return Response.json({entries:await readEntries(),storageMode},{headers:{'Cache-Control':'no-store'}});}catch(e){return apiError(e);} }
export async function POST(request:Request) {
 if(!sameOrigin(request))return new Response(null,{status:403});
 if(!rateLimit(request,'admin',30))return Response.json({error:'Thử lại sau một phút.'},{status:429});
 let body;try{body=await request.json();}catch{return new Response(null,{status:400});}
 if(body.action==='invite') {
 if(!await isAdmin())return new Response(null,{status:401});
 if(typeof body.name!=='string'||body.name.trim().length<2||body.name.length>80)return Response.json({error:'Tên cần từ 2 đến 80 ký tự.'},{status:400});
 const code=randomBytes(9).toString('base64url');
 try{await addEntry({id:code,kind:'invite',createdAt:new Date().toISOString(),name:body.name.trim(),contact:'',attending:'',guests:0,message:'',approved:false});return Response.json({code});}catch(e){return apiError(e);}
 }
 if(!rateLimit(request,'login',5))return new Response(null,{status:429});
 if(typeof body.password!=='string'||body.password.length>256||!passwordMatches(body.password))return Response.json({error:'Mật khẩu chưa đúng hoặc quản trị chưa được cấu hình.'},{status:401});
 (await cookies()).set('graduation_admin',makeSession(),{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',maxAge:28800,path:'/'});return Response.json({ok:true});
}
export async function PATCH(request:Request) {
 if(!sameOrigin(request)||!await isAdmin())return new Response(null,{status:403});
 let body;try{body=await request.json();}catch{return new Response(null,{status:400});}
 if(typeof body.id!=='string'||typeof body.approved!=='boolean')return new Response(null,{status:400});
 try{if(!await approveWish(body.id,body.approved))return new Response(null,{status:404});return Response.json({ok:true});}catch(e){return apiError(e);}
}
export async function DELETE(request:Request) {if(!sameOrigin(request))return new Response(null,{status:403});(await cookies()).delete('graduation_admin');return Response.json({ok:true});}
