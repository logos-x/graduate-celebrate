import type { Metadata } from 'next';
import './globals.css';
import './invitation.css';
export const metadata: Metadata = {
 title: 'Thu Hiền · Một chặng đường, một khởi đầu',
 description: 'Thân mời bạn đến chung vui trong ngày tốt nghiệp của Nguyễn Thị Thu Hiền — 14:00 ngày 27.12.2026, Trường Đại học Giao thông vận tải TP.HCM (UTH), Số 2 đường Võ Oanh.',
 openGraph: { title: 'Bạn có một lời mời từ Thu Hiền 💌', description: 'Đón tiếp từ 14:00 ngày 27.12.2026 tại UTH, Số 2 đường Võ Oanh. Cùng mình khép lại một chặng đường và đón những khởi đầu mới.', locale: 'vi_VN', type: 'website' },
 icons: { icon: '/favicon.svg' },
};
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="vi"><body>{children}</body></html>; }
