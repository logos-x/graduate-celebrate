import { rsvpSchema } from '@/lib/validation';
import { addEntry } from '@/lib/storage';
import { sameOrigin, rateLimit, apiError } from '@/lib/security';
export const runtime='nodejs';
export async function POST(request:Request) {
 if(!sameOrigin(request)) return Response.json({error:'Yêu cầu không hợp lệ.'},{status:403});
 if(!rateLimit(request,'rsvp'))return Response.json({error:'Bạn chờ một phút rồi thử lại nhé.'},{status:429});
 if(Number(request.headers.get('content-length')||0)>10000)return new Response(null,{status:413});
 let body;try{body=await request.json();}catch{return Response.json({error:'Dữ liệu không hợp lệ.'},{status:400});}
 const result=rsvpSchema.safeParse(body);if(!result.success)return Response.json({error:result.error.issues[0].message},{status:400});
 const v=result.data;try{await addEntry({id:v.id,kind:'rsvp',createdAt:new Date().toISOString(),name:v.name,contact:v.contact,attending:v.attending,guests:v.attending==='yes'?v.guests:0,message:v.note,approved:false});return Response.json({ok:true});}catch(e){return apiError(e);}
}
