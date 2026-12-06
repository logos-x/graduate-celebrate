import Invitation from '@/components/invitation';
import { readEntries } from '@/lib/storage';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<{code?:string}>}) {
 const {code}=await searchParams;
 let recipient='Quý khách';
 if(code && /^[A-Za-z0-9_-]{12}$/.test(code)) {
  try { const invite=(await readEntries()).find(e=>e.kind==='invite'&&e.id===code);if(invite)recipient=invite.name; }catch{ /* Generic invitation remains accessible if storage is unavailable. */ }
 }
 return <Invitation recipient={recipient} />;
}
