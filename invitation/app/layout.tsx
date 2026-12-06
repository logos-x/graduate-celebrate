import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
 title: 'Thu Hiền · Một chặng đường, một khởi đầu',
 description: 'Thân mời bạn đến chung vui trong ngày tốt nghiệp của Nguyễn Thị Thu Hiền — 27.12.2026, Trường Đại học UTH.',
 openGraph: { title: 'Bạn có một lời mời từ Thu Hiền 💌', description: 'Hẹn bạn ngày 27.12.2026. Cùng mình khép lại một chặng đường và đón những khởi đầu mới.', locale: 'vi_VN', type: 'website' },
 icons: { icon: '/favicon.svg' },
};
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="vi"><body>{children}</body></html>; }
