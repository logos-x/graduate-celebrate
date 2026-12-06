import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile,writeFile,rename} from 'node:fs/promises';
if(process.env.STORAGE_PROVIDER!=='local')throw Error('Chỉ chạy kiểm tra trên kho local.');
const origin='http://127.0.0.1:3000';
const ids=new Set();let cookie='';
async function call(route,method='GET',body,authenticated=false){return fetch(origin+route,{method,headers:{Origin:origin,...(body?{'Content-Type':'application/json'}:{}),...(authenticated?{Cookie:cookie}:{})},body:body?JSON.stringify(body):undefined});}
try {
 assert.equal((await call('/api/admin')).status,401);
 assert.equal((await call('/?code=invalid')).status,200);
 const home=await (await call('/')).text();assert(home.includes('Quý khách'));
 const login=await call('/api/admin','POST',{password:process.env.ADMIN_PASSWORD});assert.equal(login.status,200);cookie=login.headers.get('set-cookie').split(';')[0];
 const invite=await call('/api/admin','POST',{action:'invite',name:'Cô Lan — KIỂM TRA'},true);assert.equal(invite.status,200);const {code}=await invite.json();ids.add(code);
 const personalized=await(await call('/?code='+code)).text();assert(personalized.includes('Cô Lan — KIỂM TRA'));
 const rsvpId=randomUUID();ids.add(rsvpId);const rsvp={id:rsvpId,name:'Khách KIỂM TRA',attending:'yes',guests:2,note:'Riêng tư',contact:'test@example.com'};
 assert.equal((await call('/api/rsvp','POST',rsvp)).status,200);assert.equal((await call('/api/rsvp','POST',rsvp)).status,200);
 assert.equal((await call('/api/rsvp','POST',{...rsvp,guests:99})).status,400);
 const wishId=randomUUID();ids.add(wishId);assert.equal((await call('/api/wishes','POST',{id:wishId,name:'Khách KIỂM TRA',message:'Chúc Hiền một ngày thật rực rỡ!'})).status,200);
 let publicWishes=await(await call('/api/wishes')).json();assert(!publicWishes.some(e=>e.id===wishId));
 assert.equal((await call('/api/admin','PATCH',{id:wishId,approved:true})).status,403);
 assert.equal((await call('/api/admin','PATCH',{id:wishId,approved:true},true)).status,200);
 publicWishes=await(await call('/api/wishes')).json();assert(publicWishes.some(e=>e.id===wishId));assert(publicWishes.every(e=>!('contact' in e)));
 const admin=await(await call('/api/admin','GET',undefined,true)).json();assert.equal(admin.entries.filter(e=>e.id===rsvpId).length,1);assert.equal(admin.entries.find(e=>e.id===rsvpId).guests,2);
 assert.equal((await call('/api/admin','PATCH',{id:wishId,approved:false},true)).status,200);
 const ics=await(await call('/api/calendar')).text();assert(ics.includes('DTSTART;VALUE=DATE:20261227'));assert(ics.includes('DTEND;VALUE=DATE:20261228'));
 assert.equal((await fetch(origin+'/api/rsvp',{method:'POST',headers:{Origin:'https://wrong.example','Content-Type':'application/json'},body:JSON.stringify(rsvp)})).status,403);
 assert.equal((await call('/api/admin','DELETE',undefined,true)).status,200);
 console.log('PASS: auth, generic/name-code greeting, RSVP persistence & retry, validation, private contacts, moderation, calendar, same-origin protection, logout.');
} finally {
 try {const file='.data/records.json';const rows=JSON.parse(await readFile(file,'utf8'));await writeFile(file+'.test-cleanup',JSON.stringify(rows.filter(e=>!ids.has(e.id)),null,2));await rename(file+'.test-cleanup',file);}catch(e){if(e.code!=='ENOENT')throw e;}
}
