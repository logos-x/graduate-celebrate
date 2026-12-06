import { wishSchema } from '@/lib/validation';
import { readEntries, addEntry } from '@/lib/storage';
import { sameOrigin, rateLimit, apiError } from '@/lib/security';
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function GET() { try { const entries=await readEntries();return Response.json(entries.filter(e=>e.kind==='wish'&&e.approved).slice(-60).reverse().map(({id,name,message,createdAt})=>({id,name,message,createdAt})),{headers:{'Cache-Control':'no-store'}}); }catch(e){return apiError(e);} }
export async function POST(request:Request) {
 if(!sameOrigin(request))return new Response(null,{status:403});if(!rateLimit(request,'wish',5))return Response.json({error:'Bạn chờ một phút rồi gửi tiếp nhé.'},{status:429});
 if(Number(request.headers.get('content-length')||0)>10000)return new Response(null,{status:413});
 let body;try{body=await request.json();}catch{return Response.json({error:'Dữ liệu không hợp lệ.'},{status:400});}
 const result=wishSchema.safeParse(body);if(!result.success)return Response.json({error:result.error.issues[0].message},{status:400});const v=result.data;
 try{await addEntry({id:v.id,kind:'wish',createdAt:new Date().toISOString(),name:v.name,contact:'',attending:'',guests:0,message:v.message,approved:false});return Response.json({ok:true});}catch(e){return apiError(e);}
}
