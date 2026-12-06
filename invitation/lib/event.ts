export const event = {
  name: 'Nguyễn Thị Thu Hiền', firstName: 'Thu Hiền', field: 'Công nghệ thông tin',
  date: '2026-12-27', dateLabel: '27 tháng 12, 2026',
  time: process.env.NEXT_PUBLIC_EVENT_TIME || '14:00',
  location: process.env.NEXT_PUBLIC_EVENT_LOCATION || 'Trường Đại học Giao thông vận tải Thành phố Hồ Chí Minh (UTH)',
  address: process.env.NEXT_PUBLIC_EVENT_ADDRESS || 'Số 2 đường Võ Oanh, TP. Hồ Chí Minh',
  contact: { name: 'Anh Phước', phone: '0353 894 721', href: 'tel:0353894721' },
  music: process.env.NEXT_PUBLIC_MUSIC_URL || '',
};
export function eventStart() { return new Date(`${event.date}T${event.time || '00:00'}:00+07:00`); }
