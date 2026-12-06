import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
if(existsSync('.env.local')) { console.log('.env.local đã tồn tại; giữ nguyên cấu hình.'); }
else {
 const template=readFileSync('.env.example','utf8').replace('ADMIN_PASSWORD=','ADMIN_PASSWORD='+randomBytes(24).toString('base64url'));
 writeFileSync('.env.local',template,{mode:0o600});
 console.log('Đã tạo .env.local với mật khẩu quản trị ngẫu nhiên. Mở tệp này để xem mật khẩu.');
}
