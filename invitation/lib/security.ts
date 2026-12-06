import 'server-only';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
const attempts = new Map<string,{count:number;until:number}>();
export function sameOrigin(request:Request) {
 const origin=request.headers.get('origin');if(!origin)return true;
 try {const url=new URL(origin);return ['https:','http:'].includes(url.protocol) && url.host===(request.headers.get('host') || new URL(request.url).host); }catch{return false;}
}
export function rateLimit(request:Request, scope:string, limit=10) {
 const ip=request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'local';const key=`${scope}:${ip}`,now=Date.now();
 for(const [k,v] of attempts) if(v.until<now) attempts.delete(k);
 const current=attempts.get(key);if(current && current.until>now){current.count++;return current.count<=limit;} attempts.set(key,{count:1,until:now+60000});return true;
}
export function passwordMatches(input:string) { const secret=process.env.ADMIN_PASSWORD;if(!secret || secret.length<16) return false;return timingSafeEqual(createHash('sha256').update(input).digest(),createHash('sha256').update(secret).digest()); }
export function makeSession() { const expiry=String(Date.now()+8*3600000);return `${expiry}.${createHmac('sha256',process.env.ADMIN_PASSWORD!).update(expiry).digest('hex')}`; }
export async function isAdmin() {
 const secret=process.env.ADMIN_PASSWORD;if(!secret || secret.length<16)return false;
 const session=(await cookies()).get('graduation_admin')?.value;if(!session)return false;
 const [expiry,signature]=session.split('.');if(!/^\d+$/.test(expiry)||Number(expiry)<Date.now()||!signature)return false;
 const expected=createHmac('sha256',secret).update(expiry).digest('hex');return signature.length===expected.length && timingSafeEqual(Buffer.from(signature),Buffer.from(expected));
}
export function apiError(error:unknown) { console.error('Graduation storage error:', error instanceof Error ? error.message : 'Unknown error'); return Response.json({error:'Chưa gửi được lúc này. Bạn thử lại sau nhé; thông tin chưa được xác nhận lưu.'},{status:503}); }
