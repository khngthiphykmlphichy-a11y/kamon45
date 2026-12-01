-- แก้ไขอีเมลด้านล่างเป็นอีเมลบัญชีที่จะให้เป็นผู้ดูแลระบบ แล้วรันใน Supabase SQL Editor
update public.profiles
set role = 'admin'
where lower(email) = lower('ใส่อีเมลผู้ดูแลระบบที่นี่');
