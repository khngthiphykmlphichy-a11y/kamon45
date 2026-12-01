# ระบบปฏิทินกิจกรรม วิทยาลัยเทคนิคนางรอง

## ไฟล์ในโครงการ
- `index.html` หน้าเข้าสู่ระบบและสมัครสมาชิก
- `calendar.html` หน้าปฏิทินกิจกรรม
- `forgot-password.html` และ `reset-password.html` สำหรับรีเซ็ตรหัสผ่าน
- `app.js`, `supabase.js`, `style.css` ไฟล์ทำงานของเว็บไซต์
- `database/schema.sql` โครงสร้างฐานข้อมูลสำหรับโปรเจกต์ Supabase ใหม่
- `database/make_first_admin.sql` คำสั่งกำหนดผู้ดูแลระบบ

## ทดลองในเครื่อง
เปิดโฟลเดอร์นี้ด้วย VS Code แล้วเปิด `index.html` ด้วย Live Server.

## Supabase
ไฟล์ `supabase.js` ใส่ Project URL และ Publishable key ไว้แล้ว ห้ามนำ Secret/service_role key ไปใส่ในเว็บไซต์
หากใช้โปรเจกต์ Supabase เดิมที่มีตาราง `profiles` และ `activities` อยู่แล้ว ไม่ต้องรัน `database/schema.sql` ซ้ำ
ใน Supabase Dashboard ไปที่ Authentication > URL Configuration แล้วเพิ่ม Redirect URLs:
- `http://127.0.0.1:5500/**`
- `http://localhost:5500/**`
หลังเผยแพร่ GitHub Pages ให้เพิ่ม `https://USERNAME.github.io/REPOSITORY/**` โดยแทน USERNAME และ REPOSITORY ด้วยค่าจริง

## ตั้งผู้ดูแลระบบ
1. สมัครบัญชีผ่านหน้าเว็บและยืนยันอีเมล
2. เข้าสู่ระบบอย่างน้อยหนึ่งครั้ง เพื่อให้ระบบสร้างแถวใน `profiles`
3. เปิด `database/make_first_admin.sql` แทนอีเมลตัวอย่างด้วยอีเมลบัญชีของคุณ
4. รัน SQL ใน Supabase SQL Editor

## GitHub Pages
สร้าง repository ใหม่บน GitHub แล้วอัปโหลดไฟล์และโฟลเดอร์ทั้งหมดภายในโฟลเดอร์นี้ (ไม่ใช่อัปโหลด ZIP)
ไปที่ Settings > Pages > Deploy from a branch เลือก `main` และ `/ (root)` แล้ว Save.
