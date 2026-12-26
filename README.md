# Web Portfolio

Portfolio แบบ motion 3D สำหรับสมัครฝึกงานตำแหน่ง Project Manager

## เปิดดู

```bash
node server.mjs
```

แล้วเปิด http://localhost:5180 (เปิดไฟล์ `index.html` ตรง ๆ ฉาก 3D จะไม่ขึ้น และต้องต่อเน็ตเพื่อโหลด Three.js)

## ไฟล์

- `index.html` เนื้อหา ข้อความใน `[ ]` คือจุดที่ต้องใส่ข้อมูลจริง
- `style.css` หน้าตา
- `scene.js` ฉาก 3D ที่ขยับตามการเลื่อน
- `server.mjs` เซิร์ฟเวอร์ดูงานในเครื่อง ไม่ใช้ตอนขึ้นเว็บจริง
- `drafts/` แบบร่าง แนวที่กำลังทำคือ `/drafts/d.html` (ตัวละครดาว `star.js`, ขนกับไอคอน `cast.js`, การเดินเรื่อง `d.js`) ลองเล่นเฉพาะตัวละครที่ `/drafts/star.html` ส่วน a, b, c คือแนวที่ไม่ได้เลือก
- `assets/` รูป เรซูเม่ และไฟล์ผลงาน

ตรวจฉาก: `/?check` ชื่อแท็บต้องเป็น PASS, `/?p=0.5` หยุดฉากที่ 50%

ไลบรารี: Three.js 0.187.0 (MIT) ฟอนต์: Gabarito (Google Fonts, OFL)

บันทึกโครงการอยู่ใน Obsidian: `FRAMEWork/Projects/Peronsal Web Portfolio`
