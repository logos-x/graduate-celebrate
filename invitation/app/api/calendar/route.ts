import { event, eventStart } from '@/lib/event';
export function GET() {
 const escape=(s:string)=>s.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
 const date=event.date.replaceAll('-','');
 // Store the reception time in UTC so calendar apps preserve the Vietnam time.
 const start=event.time?`DTSTART:${eventStart().toISOString().replace(/[-:]/g,'').split('.')[0]}Z`:`DTSTART;VALUE=DATE:${date}`;
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Thu Hien//Graduation//VI','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:thu-hien-graduation-20261227',`DTSTAMP:${new Date().toISOString().replace(/[-:]/g,'').split('.')[0]}Z`,start,...(!event.time?['DTEND;VALUE=DATE:20261228']:[]),`SUMMARY:${escape('Lễ tốt nghiệp Nguyễn Thị Thu Hiền')}`,`LOCATION:${escape([event.location,event.address].filter(Boolean).join(', '))}`,`DESCRIPTION:${escape('Cùng chung vui ngày tốt nghiệp của Thu Hiền. '+(event.time?`Đón tiếp từ ${event.time} ngày ${event.dateLabel} (giờ Việt Nam). `:'Giờ lễ sẽ được cập nhật. ')+(event.address?'':'Cơ sở UTH sẽ được cập nhật.'))}`,'END:VEVENT','END:VCALENDAR'];
 return new Response(lines.join('\r\n')+'\r\n',{headers:{'Content-Type':'text/calendar; charset=utf-8','Content-Disposition':'attachment; filename="thu-hien-tot-nghiep.ics"'}});
}
