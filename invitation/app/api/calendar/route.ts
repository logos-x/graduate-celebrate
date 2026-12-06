import { event } from '@/lib/event';
export function GET() {
 const escape=(s:string)=>s.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
 const date=event.date.replaceAll('-','');
 // Date-only calendar entry until an exact ceremony time has been supplied.
 const start=event.time?`DTSTART;TZID=Asia/Ho_Chi_Minh:${date}T${event.time.replace(':','')}00`:`DTSTART;VALUE=DATE:${date}`;
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Thu Hien//Graduation//VI','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:thu-hien-graduation-20261227',`DTSTAMP:${new Date().toISOString().replace(/[-:]/g,'').split('.')[0]}Z`,start,...(!event.time?['DTEND;VALUE=DATE:20261228']:[]),`SUMMARY:${escape('Lễ tốt nghiệp Nguyễn Thị Thu Hiền')}`,`LOCATION:${escape(event.address||event.location)}`,`DESCRIPTION:${escape('Cùng chung vui ngày tốt nghiệp của Thu Hiền. '+(event.time?'':'Giờ lễ sẽ được cập nhật. ')+(event.address?'':'Cơ sở UTH sẽ được cập nhật.'))}`,'END:VEVENT','END:VCALENDAR'];
 return new Response(lines.join('\r\n')+'\r\n',{headers:{'Content-Type':'text/calendar; charset=utf-8','Content-Disposition':'attachment; filename="thu-hien-tot-nghiep.ics"'}});
}
