import 'server-only';
import { createSign } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { Entry } from './validation';
const local = process.env.STORAGE_PROVIDER === 'local' && process.env.VERCEL !== '1';
export const storageMode = local ? 'local' : 'google';
const columns: (keyof Entry)[] = ['id','kind','createdAt','name','contact','attending','guests','message','approved'];
let cached: { token: string; expires: number } | undefined;
async function token() {
 if (cached && cached.expires > Date.now() + 60000) return cached.token;
 const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL, key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');
 if (!email || !key || !process.env.GOOGLE_SHEET_ID) throw new Error('STORAGE_NOT_CONFIGURED');
 const now = Math.floor(Date.now()/1000);
 const encode = (v: object) => Buffer.from(JSON.stringify(v)).toString('base64url');
 const unsigned = `${encode({alg:'RS256',typ:'JWT'})}.${encode({iss:email,scope:'https://www.googleapis.com/auth/spreadsheets',aud:'https://oauth2.googleapis.com/token',iat:now,exp:now+3600})}`;
 const signature = createSign('RSA-SHA256').update(unsigned).sign(key, 'base64url');
 const response = await fetch('https://oauth2.googleapis.com/token', {method:'POST',body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:`${unsigned}.${signature}`}), signal: AbortSignal.timeout(15000)});
 if (!response.ok) throw new Error('GOOGLE_AUTH_FAILED');
 const data = await response.json(); cached = {token:data.access_token,expires:Date.now()+data.expires_in*1000}; return cached.token;
}
async function sheets(range: string, method='GET', body?: object, append=false) {
 const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(process.env.GOOGLE_SHEET_ID || '')}/values/${encodeURIComponent(range)}${append?':append':''}${method==='GET'?'':'?valueInputOption=RAW'}`;
 const response = await fetch(url, {method,headers:{Authorization:`Bearer ${await token()}`,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout(15000)});
 if (!response.ok) throw new Error('GOOGLE_SHEETS_FAILED');
 return response.json();
}
const file = path.join(process.cwd(), '.data', 'records.json');
let queue: Promise<unknown> = Promise.resolve();
function locked<T>(fn:()=>Promise<T>):Promise<T> { const next = queue.then(fn,fn); queue = next.catch(()=>{}); return next; }
async function localRead():Promise<Entry[]> { try { return JSON.parse(await fs.readFile(file,'utf8')); } catch(e) { if ((e as NodeJS.ErrnoException).code === 'ENOENT') return []; throw e; } }
async function localWrite(entries:Entry[]) { await fs.mkdir(path.dirname(file),{recursive:true}); await fs.writeFile(`${file}.tmp`,JSON.stringify(entries,null,2)); await fs.rename(`${file}.tmp`,file); }
export async function readEntries(): Promise<Entry[]> {
 if(local) return localRead();
 const {values=[]} = await sheets('Entries!A2:I');
 return values.filter((v:unknown[])=>v[0]).map((v:string[])=>({id:v[0],kind:v[1] as Entry['kind'],createdAt:v[2],name:v[3]||'',contact:v[4]||'',attending:v[5]||'',guests:Number(v[6])||0,message:v[7]||'',approved:String(v[8]).toLowerCase()==='true'}));
}
export async function addEntry(entry:Entry) {
 if(local) return locked(async()=>{const entries=await localRead(); if(!entries.some(e=>e.id===entry.id)){entries.push(entry);await localWrite(entries);}});
 // Stable request IDs prevent ordinary retries from creating duplicate rows.
 const entries=await readEntries(); if(entries.some(e=>e.id===entry.id)) return;
 await sheets('Entries!A:I','POST',{values:[columns.map(c=>entry[c])]},true);
}
export async function approveWish(id:string, approved:boolean) {
 if(local) return locked(async()=>{const entries=await localRead(); const e=entries.find(e=>e.id===id && e.kind==='wish');if(!e) return false;e.approved=approved;await localWrite(entries);return true;});
 const {values=[]} = await sheets('Entries!A2:I');
 const index=values.findIndex((v:string[])=>v[0]===id && v[1]==='wish'); if(index<0) return false;
 await sheets(`Entries!I${index+2}`,'PUT',{values:[[approved]]});return true;
}
