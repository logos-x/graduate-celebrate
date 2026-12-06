'use client';

import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import confetti from 'canvas-confetti';
import { ArrowUpRight, ArrowDown, CalendarDays, MapPin, Heart, Music2, VolumeX, X, Check, Plus, GraduationCap, Send, Copy, MousePointer2, Ticket, Phone } from 'lucide-react';
import { event, eventStart } from '@/lib/event';

type Wish = {id:string;name:string;message:string;createdAt:string};
const images = {
 hero:'/images/graduation.webp',
 campus:'/images/graduation.webp',
 memory:'/images/memory.webp',
};
function countdown() {
 const remaining=Math.max(0,eventStart().getTime()-Date.now());
 return [Math.floor(remaining/86400000), Math.floor(remaining/3600000)%24, Math.floor(remaining/60000)%60, Math.floor(remaining/1000)%60];
}
function celebrate() { if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches) void confetti({particleCount:100,spread:85,origin:{y:.65},colors:['#435746','#b5a47c','#eee7d8','#c9d2bf'],disableForReducedMotion:true}); }

export default function Invitation({recipient}:{recipient:string}) {
 const reduced=useReducedMotion();
 const [opened,setOpened]=useState(false), [opening,setOpening]=useState(false), [remaining,setRemaining]=useState<number[]>([0,0,0,0]);
 const [rsvpOpen,setRsvpOpen]=useState(false), [wishOpen,setWishOpen]=useState(false), [wishes,setWishes]=useState<Wish[]>([]), [wishStatus,setWishStatus]=useState('loading');
 const [music,setMusic]=useState(false), [toast,setToast]=useState('');
 const audio=useRef<HTMLAudioElement|null>(null), synth=useRef<{context:AudioContext;interval:ReturnType<typeof setInterval>}|null>(null);
 const container=useRef<HTMLDivElement>(null);
 const openingTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useLayoutEffect(()=>{
  const previous=window.history.scrollRestoration;
  window.history.scrollRestoration='manual';
  // Every invitation starts at its cover, even after visiting an anchored section.
  if(window.location.hash)window.history.replaceState(window.history.state,'',window.location.pathname+window.location.search);
  window.scrollTo({top:0,left:0,behavior:'instant'});
  return()=>{window.history.scrollRestoration=previous;if(openingTimer.current)clearTimeout(openingTimer.current);};
 },[]);
 useLayoutEffect(()=>{
  if(!opened)return;
  window.scrollTo({top:0,left:0,behavior:'instant'});
  container.current?.querySelector<HTMLElement>('.hero h1')?.focus({preventScroll:true});
 },[opened]);
 useEffect(()=>{setRemaining(countdown());const timer=setInterval(()=>setRemaining(countdown()),1000);return()=>clearInterval(timer);},[]);
 useEffect(()=>{document.body.style.overflow=opened?'':'hidden';return()=>{document.body.style.overflow='';};},[opened]);
 useEffect(()=>{
  if(!opened || reduced)return;
  gsap.registerPlugin(ScrollTrigger);
  const context=gsap.context(()=>{
   gsap.utils.toArray<HTMLElement>('.reveal').forEach(el=>gsap.fromTo(el,{y:36,opacity:0},{y:0,opacity:1,duration:.9,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 93%',once:true}}));
   gsap.utils.toArray<HTMLElement>('.parallax-image').forEach(el=>gsap.fromTo(el,{yPercent:-5},{yPercent:5,ease:'none',scrollTrigger:{trigger:el.parentElement,start:'top bottom',end:'bottom top',scrub:true}}));
  },container);
  return()=>context.revert();
 },[opened,reduced]);
 useEffect(()=>{let active=true;fetch('/api/wishes').then(async r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{if(active){setWishes(data);setWishStatus('ready');}}).catch(()=>{if(active)setWishStatus('error');});return()=>{active=false;};},[]);
 useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),4500);return()=>clearTimeout(t);},[toast]);
 useEffect(()=>()=>{audio.current?.pause();if(synth.current){clearInterval(synth.current.interval);void synth.current.context.close();}},[]);
 function openEnvelope(){
  if(opening)return;
  window.scrollTo({top:0,left:0,behavior:'instant'});
  setOpening(true);
  openingTimer.current=setTimeout(()=>{setOpened(true);celebrate();},reduced?0:2400);
 }
 async function toggleMusic(){
  if(music){audio.current?.pause();if(synth.current){clearInterval(synth.current.interval);await synth.current.context.close();synth.current=null;}setMusic(false);return;}
  try {
   if(event.music){audio.current??=new Audio(event.music);audio.current.loop=true;audio.current.volume=.3;await audio.current.play();}
   else {
    const context=new AudioContext();await context.resume();
    const melody=[261.63,329.63,392,523.25,440,392,329.63,293.66];let position=0;
    const play=()=>{const now=context.currentTime;const oscillator=context.createOscillator(),gain=context.createGain();oscillator.type='sine';oscillator.frequency.value=melody[position++%melody.length];gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.06,now+.06);gain.gain.exponentialRampToValueAtTime(.001,now+1.7);oscillator.connect(gain);gain.connect(context.destination);oscillator.start(now);oscillator.stop(now+1.8);};
    play();synth.current={context,interval:setInterval(play,900)};
   }
   setMusic(true);
  }catch{setToast('Chưa phát được nhạc. Quý khách vui lòng thử lại.');}
 }
 async function copyLink(){try{await navigator.clipboard.writeText(window.location.href);setToast('Đã sao chép liên kết thiệp mời.');}catch{setToast('Quý khách có thể sao chép liên kết trên thanh địa chỉ.');}}
 return <div ref={container} className="personal-invitation">
  <AnimatePresence>{!opened&&<motion.div className="envelope-screen" initial={false} exit={{opacity:0,scale:reduced?1:1.12,filter:reduced?'none':'blur(12px)'}} transition={{duration:reduced?0:.8}}>
   <div className="envelope-topline"><span>THƯ MỜI TỐT NGHIỆP</span><span>27 . 12 . 2026</span></div>
   <p className="eyebrow">MỘT LỜI MỜI ĐƯỢC GỬI BẰNG CẢ TRÁI TIM</p>
   <div className="envelope-sparkles" aria-hidden="true">{Array.from({length:12},(_,i)=><span key={i} style={{'--spark-x':`${(Math.cos(i*Math.PI/6)*44).toFixed(2)}vw`,'--spark-y':`${(Math.sin(i*Math.PI/6)*35).toFixed(2)}vh`,'--spark-delay':`${.2+i*.045}s`} as CSSProperties} className={opening?'is-bursting':''}>✦</span>)}</div>
   <div className={`envelope ${opening?'is-opening':''}`}>
    <div className="envelope-back" aria-hidden="true"/>
    <div className="envelope-letter" aria-hidden="true"><GraduationCap size={30}/><span>Hẹn gặp trong<br/><em>ngày thật đặc biệt.</em></span><strong className="letter-signature">Thu Hiền</strong><small>27 . 12 . 2026 · 14:00</small></div>
    <div className="envelope-flap" aria-hidden="true">
     <svg className="flap-paper" viewBox="0 0 1000 250" preserveAspectRatio="none"><defs><linearGradient id="flap-paper-shade" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#e9eadc"/><stop offset="1" stopColor="#d6dac5"/></linearGradient></defs><path d="M0 0H1000L500 249Z" fill="url(#flap-paper-shade)"/><path d="M0 0L500 249L1000 0" fill="none" stroke="#a8b395" strokeWidth="1" vectorEffect="non-scaling-stroke"/></svg>
     <span>GRADUATION · 2026</span>
    </div>
    <div className="envelope-front" aria-hidden="true"/>
    <span className="wax-seal" aria-hidden="true"><GraduationCap size={30} strokeWidth={1}/><span>MỞ THƯ</span></span>
    <button className="envelope-trigger" onClick={openEnvelope} aria-label="Mở phong bì mời tốt nghiệp" aria-describedby="envelope-instruction" disabled={opening}/>
    <div className="envelope-address"><span>Trân trọng gửi đến</span><strong>{recipient}</strong></div>
   </div>
   <button id="envelope-instruction" className="open-prompt" onClick={openEnvelope} disabled={opening}><MousePointer2 size={18} strokeWidth={1.5}/>{opening?'Một kỷ niệm đang mở ra…':<>Chạm vào phong bì để <strong>mở thư</strong></>}</button>
   <div className="envelope-bottom"><span>Nguyễn Thị Thu Hiền</span><span>A NEW CHAPTER BEGINS</span></div>
  </motion.div>}</AnimatePresence>
  <motion.div className="invitation-content" inert={!opened} aria-hidden={!opened} initial={false} animate={{opacity:opened?1:0,y:opened?0:reduced?0:30}} transition={{duration:reduced?0:1.1,ease:"easeOut"}}>
   <header className="site-header"><a href="#home" className="wordmark">H<span> / </span>2026</a><nav aria-label="Điều hướng"><a href="#story">Chặng đường</a><a href="#details">Lời mời</a><a href="#guestbook">Lưu bút</a></nav><button className="nav-cta" onClick={()=>setRsvpOpen(true)}>Xác nhận tham dự <ArrowUpRight size={15}/></button></header>
   <main>
    <section id="home" className="hero section-wrap">
     <div className="hero-copy"><p className="eyebrow"><span className="tiny-line"/> LỄ TỐT NGHIỆP · 2026</p><h1 tabIndex={-1}>Một chặng đường.<br/>Một <em>khởi đầu</em><br/>mới.</h1><p className="hero-description">Có những khoảnh khắc sẽ đẹp hơn<br className="desktop-break"/> khi được sẻ chia cùng những người thương.</p><div className="graduate-name"><span>THÂN MỜI ĐẾN CHUNG VUI CÙNG</span><strong>Nguyễn Thị Thu Hiền</strong><p>{event.field} · UTH</p><p>Đón tiếp lúc {event.time} · 27/12/2026</p><p>{event.location}<br/>{event.address}</p></div><button className="button dark" onClick={()=>setRsvpOpen(true)}>Hẹn gặp trong ngày tốt nghiệp <ArrowUpRight size={18}/></button><a className="discover" href="#story"><span className="round-arrow"><ArrowDown size={15}/></span> Cùng mở ra câu chuyện</a></div>
     <div className="hero-art"><div className="arch-image"><img src={images.hero} alt="Mũ và bằng tốt nghiệp bên hoa cúc, ảnh minh họa AI" className="parallax-image" fetchPriority="high"/><div className="image-shade"/><div className="photo-overlay"><span>THE END OF AN ERA.</span><span>The start of everything.</span></div></div><div className="date-stamp"><span>CHỦ NHẬT</span><strong>27<span>12</span></strong><span>HAI KHÔNG HAI SÁU</span></div><span className="vertical-caption">A LITTLE CELEBRATION, A LIFETIME OF MEMORIES</span><div className="photo-footnote"><span>01 / MỘT KHỞI ĐẦU MỚI</span><span>Ảnh minh họa</span></div><svg className="hero-spark" viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false"><path d="M32 2v60M2 32h60M10.8 10.8l42.4 42.4M10.8 53.2l42.4-42.4" stroke="currentColor" strokeWidth="2.5"/></svg></div>
    </section>
    <div className="editorial-strip"><span>GRATEFUL FOR THE JOURNEY</span><span>✦</span><span>READY FOR WHAT'S NEXT</span><span>✦</span><span>CLASS OF 2026</span><span>✦</span><span>WITH LOVE, THU HIỀN</span></div>
    <section id="story" className="story section-wrap"><div className="section-index reveal"><span>01 — CHẶNG ĐƯỜNG</span><span>Những điều ở lại</span></div><div className="story-layout"><div className="story-photos reveal"><div className="story-main-photo"><img src={images.campus} alt="Góc sân trường ngập nắng, ảnh minh họa AI" className="parallax-image" loading="lazy"/></div><div className="small-polaroid"><img src={images.memory} alt="Góc bàn học với sổ và hoa, ảnh minh họa AI" loading="lazy"/><span>the little things ♡</span></div><span className="handwritten">Những ngày thật đẹp.</span></div><div className="story-copy reveal"><p className="eyebrow">KHÉP LẠI ĐỂ BẮT ĐẦU</p><h2>Thanh xuân có hẹn.<br/><em>Cảm ơn vì đã ở đây.</em></h2><p>Một hành trình đi qua, để lại không chỉ là kiến thức, mà còn là những kỷ niệm và tình cảm thật quý giá.</p><p>Ngày tốt nghiệp là dịp để Hiền nói lời cảm ơn đến gia đình, thầy cô và những người bạn đã cùng đồng hành. Sẽ thật ý nghĩa nếu được sẻ chia niềm vui này cùng những người thương.</p><div className="signature">Thu Hiền <Heart size={20}/></div><p className="image-note">Hình ảnh minh họa — chờ thêm những kỷ niệm của Hiền.</p></div></div></section>
    <section className="countdown-section"><div className="section-wrap reveal"><p className="eyebrow">ĐẾM NGƯỢC ĐẾN NGÀY GẶP NHAU</p><h2>Một ngày đáng nhớ <em>đang đến.</em></h2><div className="countdown" role="timer" aria-label="Thời gian còn lại đến ngày tốt nghiệp">{remaining.map((n,i)=><div className="time-block" key={i}><strong suppressHydrationWarning>{String(n).padStart(2,'0')}</strong><span>{['NGÀY','GIỜ','PHÚT','GIÂY'][i]}</span></div>)}</div><p className="countdown-note">27.12.2026 · {event.time?`Đón tiếp từ ${event.time}`:'Đếm đến ngày tốt nghiệp · Giờ lễ sẽ được cập nhật'}</p></div></section>
    <section id="details" className="details section-wrap"><div className="section-index reveal"><span>02 — LỜI MỜI</span><span>Dành một ngày cho nhau</span></div><div className="details-grid"><div className="invitation-card reveal"><div className="card-corners"/><GraduationCap size={34} strokeWidth={1}/><p className="eyebrow">TRÂN TRỌNG KÍNH MỜI</p><h3>{recipient}</h3><p>đến tham dự lễ tốt nghiệp của</p><h2>Nguyễn Thị<br/><em>Thu Hiền</em></h2><span className="invitation-rule"/><p className="degree">NGÀNH CÔNG NGHỆ THÔNG TIN</p><div className="invitation-date"><span>CHỦ NHẬT</span><strong>27 . 12</strong><span>NĂM 2026</span></div><p className="card-closing">Sự hiện diện của Quý khách<br/>là niềm vui và vinh hạnh của Hiền.</p><span className="card-star">✦</span></div><div className="event-info reveal"><p className="eyebrow">SAVE THE DATE</p><h2>Hẹn gặp ở<br/><em>ngày rực rỡ nhất.</em></h2><div className="info-row"><CalendarDays size={23} strokeWidth={1.3}/><div><span>THỜI GIAN ĐÓN TIẾP</span><h3>Chủ nhật, 27 tháng 12, 2026</h3><p>{event.time?`Đón tiếp từ ${event.time} · Giờ Việt Nam`:'Giờ tổ chức sẽ được cập nhật'}</p></div></div><div className="info-row"><MapPin size={23} strokeWidth={1.3}/><div><img className="university-logo" src="/images/uth-logo.png" alt="Logo Trường Đại học Giao thông vận tải Thành phố Hồ Chí Minh (UTH)" width={1000} height={190} loading="lazy"/><span>ĐỊA ĐIỂM</span><h3>{event.location}</h3><p>{event.address || 'Cơ sở và địa chỉ cụ thể sẽ được cập nhật.'}</p></div></div><div className="info-row"><Phone size={23} strokeWidth={1.3}/><div><span>LIÊN HỆ HỖ TRỢ</span><h3>{event.contact.name}</h3><a className="contact-phone" href={event.contact.href} aria-label={`Gọi ${event.contact.name}: ${event.contact.phone}`}>{event.contact.phone}</a></div></div>{event.address?<div className="map-frame"><iframe title="Bản đồ địa điểm tổ chức" src={`https://maps.google.com/maps?q=${encodeURIComponent(event.address)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade"/><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.address)}`} target="_blank" rel="noreferrer">Mở chỉ đường <ArrowUpRight size={16}/></a></div>:<div className="map-pending"><MapPin size={26} strokeWidth={1}/><span>Điểm hẹn sẽ sớm được bật mí</span><p>Bản đồ chỉ đường sẽ xuất hiện khi xác nhận cơ sở UTH.</p></div>}<WristbandNotice/><div className="detail-actions"><button className="button dark" onClick={()=>setRsvpOpen(true)}>Hiền sẽ đón Quý khách nhé? <ArrowUpRight size={16}/></button><a className="text-button" href="/api/calendar">Lưu ngày vào lịch <Plus size={16}/></a></div></div></div></section>
    <section className="cinematic-quote"><div className="quote-background"/><div className="reveal"><span className="quote-mark">“</span><h2>Điều đẹp nhất của một hành trình<br/>là những người ta được <em>đi cùng.</em></h2><p>CẢM ƠN VÌ ĐÃ LÀ MỘT PHẦN TRONG HÀNH TRÌNH CỦA HIỀN.</p><span>✦</span></div></section>
    <section id="guestbook" className="guestbook section-wrap"><div className="section-index reveal"><span>03 — LƯU BÚT</span><span>Một lời nhắn, một kỷ niệm</span></div><div className="guestbook-heading reveal"><div><p className="eyebrow">GIỮ LẠI NHỮNG YÊU THƯƠNG</p><h2>Để dành cho Hiền<br/><em>một lời chúc nhé.</em></h2></div><div><p>Mỗi lời nhắn là một món quà nhỏ.<br/>Hiền sẽ giữ thật lâu, thật kỹ.</p><button className="button outline" onClick={()=>setWishOpen(true)}>Viết đôi lời gửi Hiền <Send size={16}/></button></div></div><div className="wish-list">{wishes.length?wishes.map((wish,i)=><article className={`wish-card reveal tone-${i%3}`} key={wish.id}><span className="wish-quote">“</span><p>{wish.message}</p><div><span className="avatar">{wish.name.slice(0,1).toUpperCase()}</span><strong>{wish.name}</strong><Heart size={15}/></div></article>):<div className="empty-wishes"><Heart size={28} strokeWidth={1}/><h3>Những trang đầu tiên còn để ngỏ.</h3><p>{wishStatus==='error'?'Sổ lưu bút đang tạm gián đoạn. Quý khách vui lòng ghé lại sau.':wishStatus==='loading'?'Đang mở sổ lưu bút…':'Để lại lời chúc đầu tiên và cùng Hiền viết nên kỷ niệm này.'}</p><button className="text-button" onClick={()=>setWishOpen(true)}>Viết lời chúc <ArrowUpRight size={15}/></button></div>}</div><p className="guestbook-note">Lời chúc sẽ xuất hiện sau khi Hiền duyệt. Thông tin xác nhận tham dự luôn được giữ riêng tư.</p></section>
    <section className="closing section-wrap reveal"><span className="closing-spark">✳</span><p className="eyebrow">MỘT NGÀY, RẤT NHIỀU YÊU THƯƠNG</p><h2>Hẹn gặp Quý khách.<br/><em>Và cùng nhau lưu một tấm hình.</em></h2><WristbandNotice/><button className="button dark" onClick={()=>setRsvpOpen(true)}>Gửi xác nhận tham dự <ArrowUpRight size={17}/></button><p>Với tất cả sự trân quý, <span>Thu Hiền.</span></p></section>
   </main>
   <footer><a href="#home" className="wordmark">H<span> / </span>2026</a><p>Một chặng đường khép lại. Ngàn điều mới mở ra.</p><button onClick={copyLink}>Chia sẻ lời mời <Copy size={13}/></button><a href="/admin">Quản lý</a></footer>
   <button className={`music-button ${music?'playing':''}`} onClick={toggleMusic} aria-label={music?'Tắt nhạc nền':'Bật nhạc nền'} aria-pressed={music}>{music?<Music2 size={18}/>:<VolumeX size={18}/>}<span>{music?'Nhạc đang phát':'Bật nhạc'}</span></button>
  </motion.div>
  <EntryDialog mode="rsvp" open={rsvpOpen} onClose={()=>setRsvpOpen(false)} onSuccess={celebrate} recipient={recipient}/>
  <EntryDialog mode="wish" open={wishOpen} onClose={()=>setWishOpen(false)} onSuccess={celebrate} recipient={recipient}/>
  <AnimatePresence>{toast&&<motion.div role="status" className="toast" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0}}>{toast}</motion.div>}</AnimatePresence>
 </div>;
}

function WristbandNotice() {
 return <aside className="wristband-notice" aria-label="Lưu ý quan trọng về vòng tay vào trường">
  <Ticket size={23} strokeWidth={1.4} aria-hidden="true"/>
  <div><strong>Quan trọng: cần vòng tay để vào trường</strong><p>Quý khách cần có vòng tay để vào trường tham dự lễ tốt nghiệp. Vui lòng gửi xác nhận và số người tham dự để Hiền chuẩn bị đủ vòng tay nhé.</p><p>Cần hỗ trợ, vui lòng liên hệ <a className="contact-phone" href={event.contact.href}>{event.contact.name} · {event.contact.phone}</a>.</p></div>
 </aside>;
}

function EntryDialog({mode,open,onClose,onSuccess,recipient}:{mode:'rsvp'|'wish';open:boolean;onClose:()=>void;onSuccess:()=>void;recipient:string}) {
 const ref=useRef<HTMLDialogElement>(null), requestId=useRef('');
 const [status,setStatus]=useState<'idle'|'loading'|'success'>('idle'), [error,setError]=useState(''), [attending,setAttending]=useState('yes');
 useEffect(()=>{const dialog=ref.current;if(open){setStatus('idle');setError('');requestId.current=crypto.randomUUID();dialog?.showModal();}else dialog?.close();},[open]);
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(status==='loading')return;setError('');setStatus('loading');const data=new FormData(e.currentTarget);
 const body=mode==='rsvp'?{id:requestId.current,name:data.get('name'),contact:data.get('contact'),attending,guests:Number(data.get('guests')||1),note:data.get('note'),website:data.get('website')}:{id:requestId.current,name:data.get('name'),message:data.get('message'),website:data.get('website')};
 try {const response=await fetch(`/api/${mode==='rsvp'?'rsvp':'wishes'}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const result=await response.json();if(!response.ok)throw Error(result.error||'Chưa gửi được. Quý khách thử lại sau nhé.');setStatus('success');onSuccess();}catch(err){setError(err instanceof Error?err.message:'Kết nối gián đoạn, vui lòng thử lại.');setStatus('idle');}}
 return <dialog ref={ref} className="entry-dialog" onCancel={onClose} onClick={e=>{if(e.target===ref.current)onClose();}} aria-labelledby={`${mode}-title`}><button className="dialog-close" onClick={onClose} aria-label="Đóng"><X size={20}/></button>{status==='success'?<div className="form-success"><span><Check size={30}/></span><p className="eyebrow">ĐÃ GỬI THÀNH CÔNG</p><h2>Cảm ơn vì<br/><em>đã dành yêu thương.</em></h2><p>{mode==='wish'?'Hiền đã nhận được lời nhắn. Lời chúc sẽ xuất hiện trong sổ lưu bút sau khi được duyệt.':attending==='yes'?'Hiền đã nhận xác nhận tham dự để chuẩn bị vòng tay vào trường theo số người đăng ký. Hẹn gặp Quý khách trong ngày đặc biệt!':'Hiền đã nhận được phản hồi. Cảm ơn Quý khách đã dành thời gian và tình cảm.'}</p><button className="button dark" onClick={onClose}>Trở về thiệp mời <Heart size={16}/></button></div>:<><p className="eyebrow">{mode==='wish'?'MỘT LỜI NHẮN, MỘT KỶ NIỆM':'HẸN NHAU NGÀY 27.12.2026'}</p><h2 id={`${mode}-title`}>{mode==='wish'?'Gửi Hiền đôi lời.':'Có hẹn cùng Hiền.'}</h2><p className="dialog-description">{mode==='wish'?'Một lời chúc nhỏ, một niềm vui thật lớn.':'Quý khách cho Hiền biết để đón tiếp chu đáo hơn nhé.'}</p>{mode==='rsvp'&&<WristbandNotice/>}<form onSubmit={submit}><label>Danh xưng và tên <span>*</span><input name="name" required minLength={2} maxLength={80} autoComplete="name" placeholder="Ví dụ: Cô Lan, Anh Minh…" defaultValue={recipient==='Quý khách'?'':recipient}/></label>{mode==='rsvp'?<><fieldset><legend>Quý khách sẽ tham dự chứ?</legend><div className="attendance-options"><label className={attending==='yes'?'selected':''}><input type="radio" name="attending" value="yes" checked={attending==='yes'} onChange={()=>setAttending('yes')}/>Sẽ đến chung vui ♡</label><label className={attending==='no'?'selected':''}><input type="radio" name="attending" value="no" checked={attending==='no'} onChange={()=>setAttending('no')}/>Tiếc là chưa thể đến</label></div></fieldset><div className="form-row"><label>Liên hệ <small>(không bắt buộc)</small><input name="contact" maxLength={120} autoComplete="email" placeholder="Email hoặc số điện thoại"/></label>{attending==='yes'&&<label>Số người <select name="guests" defaultValue="1">{[1,2,3,4,5].map(n=><option key={n} value={n}>{n} người</option>)}</select></label>}</div><label>Lời nhắn cho Hiền <small>(không bắt buộc)</small><textarea name="note" maxLength={500} rows={3} placeholder="Điều Quý khách muốn nhắn riêng…"/></label></>:<label>Lời chúc <span>*</span><textarea name="message" required minLength={5} maxLength={1000} rows={5} placeholder="Chúc Hiền một khởi đầu thật rực rỡ…"/></label>}<div className="honeypot" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div><p className="form-privacy">{mode==='wish'?'Tên và lời chúc được công khai sau khi duyệt.':'Phản hồi và thông tin liên hệ chỉ Hiền được xem.'}</p>{error&&<p role="alert" className="form-error">{error}</p>}<button className="button dark full" disabled={status==='loading'} type="submit">{status==='loading'?'Đang gửi…':mode==='wish'?'Gửi lời chúc':'Gửi xác nhận'}<ArrowUpRight size={17}/></button></form></>}</dialog>;
}
