import { supabase } from "./supabase.js";

const $ = (id) => document.getElementById(id);
const msg = (text, isError=false) => { const el=$("message"); if(el){el.textContent=text;el.className=isError?"error":"success";} };
const page = location.pathname.split("/").pop() || "index.html";

async function ensureStudentProfile(user) {
  const { data: existing } = await supabase.from("profiles").select("id,role").eq("id", user.id).maybeSingle();
  if (existing) return existing;
  const m = user.user_metadata || {};
  const row = { id:user.id, student_code:m.student_code || "", full_name:m.full_name || user.email, department:m.department || "", email:user.email, role:"student" };
  const { data, error } = await supabase.from("profiles").insert(row).select().single();
  if (error) throw error;
  return data;
}

if (page === "index.html") {
  $("showLogin")?.addEventListener("click",()=>{$("loginForm").classList.remove("hidden");$("registerForm").classList.add("hidden");$("showLogin").classList.add("active");$("showRegister").classList.remove("active");});
  $("showRegister")?.addEventListener("click",()=>{$("registerForm").classList.remove("hidden");$("loginForm").classList.add("hidden");$("showRegister").classList.add("active");$("showLogin").classList.remove("active");});
  $("registerForm")?.addEventListener("submit", async e=>{
    e.preventDefault(); msg("กำลังสมัครสมาชิก...");
    const email=$("registerEmail").value.trim(), password=$("registerPassword").value;
    const metadata={student_code:$("studentCode").value.trim(),full_name:$("fullName").value.trim(),department:$("department").value.trim()};
    const {data,error}=await supabase.auth.signUp({email,password,options:{data:metadata,emailRedirectTo:location.origin+"/index.html"}});
    if(error) return msg(error.message,true);
    if(data.user && data.session){ try{await ensureStudentProfile(data.user);}catch(err){return msg("สมัครแล้ว แต่บันทึกโปรไฟล์ไม่สำเร็จ: "+err.message,true);} }
    msg(data.session?"สมัครสำเร็จ กำลังเข้าสู่ระบบ...":"สมัครสำเร็จ กรุณาตรวจสอบอีเมลเพื่อยืนยันบัญชี แล้วเข้าสู่ระบบ");
    if(data.session) location.href="calendar.html";
  });
  $("loginForm")?.addEventListener("submit",async e=>{
    e.preventDefault();msg("กำลังเข้าสู่ระบบ...");
    const {data,error}=await supabase.auth.signInWithPassword({email:$("loginEmail").value.trim(),password:$("loginPassword").value});
    if(error)return msg(error.message,true);
    try{await ensureStudentProfile(data.user);}catch(err){return msg("เข้าสู่ระบบได้ แต่สร้างโปรไฟล์ไม่สำเร็จ: "+err.message,true);}
    location.href="calendar.html";
  });
}
if(page==="forgot-password.html"){
  $("forgotForm")?.addEventListener("submit",async e=>{e.preventDefault();const {error}=await supabase.auth.resetPasswordForEmail($("forgotEmail").value.trim(),{redirectTo:location.origin+"/reset-password.html"});msg(error?error.message:"ส่งลิงก์แล้ว กรุณาตรวจสอบอีเมล");});
}
if(page==="reset-password.html"){
  $("resetForm")?.addEventListener("submit",async e=>{e.preventDefault();const {error}=await supabase.auth.updateUser({password:$("newPassword").value});msg(error?error.message:"เปลี่ยนรหัสผ่านสำเร็จ กลับไปเข้าสู่ระบบได้เลย");});
}
if(page==="calendar.html"){
  const {data:{subscription}}=supabase.auth.onAuthStateChange((event,session)=>{if(event==="SIGNED_OUT")location.href="index.html";});
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) location.href="index.html";
  else {
    let profile; try{profile=await ensureStudentProfile(user);}catch(e){msg(e.message,true);}
    $("welcome").textContent=`ผู้ใช้งาน: ${profile?.full_name || user.email}`;
    $("logout").onclick=async()=>{await supabase.auth.signOut();location.href="index.html";};
    if(profile?.role==="admin") $("adminPanel").classList.remove("hidden");
    let shown=new Date(); shown.setDate(1);
    const load=async()=>{
      $("monthTitle").textContent=shown.toLocaleDateString("th-TH",{month:"long",year:"numeric"});
      const start=new Date(shown.getFullYear(),shown.getMonth(),1).toISOString().slice(0,10);
      const end=new Date(shown.getFullYear(),shown.getMonth()+1,0).toISOString().slice(0,10);
      const {data,error}=await supabase.from("activities").select("*").gte("activity_date",start).lte("activity_date",end).order("activity_date");
      if(error){msg(error.message,true);return;}
      const cal=$("calendar");cal.innerHTML="";
      ["อา","จ","อ","พ","พฤ","ศ","ส"].forEach(d=>{const h=document.createElement("div");h.className="day head";h.textContent=d;cal.append(h);});
      const offset=new Date(shown.getFullYear(),shown.getMonth(),1).getDay();
      for(let i=0;i<offset;i++){const blank=document.createElement("div");blank.className="day empty";cal.append(blank);}
      const days=new Date(shown.getFullYear(),shown.getMonth()+1,0).getDate();
      for(let d=1;d<=days;d++){const cell=document.createElement("div");cell.className="day";const date=`${shown.getFullYear()}-${String(shown.getMonth()+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;cell.innerHTML=`<strong>${d}</strong>`;(data||[]).filter(a=>a.activity_date===date).forEach(a=>{const item=document.createElement("div");item.className="event";item.textContent=`${a.activity_time||""} ${a.activity_name}`;item.title=[a.location,a.description].filter(Boolean).join(" • ");if(profile?.role==="admin"){item.onclick=()=>edit(a);item.classList.add("editable");}cell.append(item);});cal.append(cell);}
    };
    $("prevMonth").onclick=()=>{shown.setMonth(shown.getMonth()-1);load();};
    $("nextMonth").onclick=()=>{shown.setMonth(shown.getMonth()+1);load();};
    const edit=a=>{$("activityId").value=a.id;$("activityName").value=a.activity_name;$("activityDate").value=a.activity_date;$("activityTime").value=a.activity_time||"";$("activityLocation").value=a.location||"";$("activityDescription").value=a.description||"";};
    $("cancelEdit").onclick=()=>{$("activityForm").reset();$("activityId").value="";};
    $("activityForm")?.addEventListener("submit",async e=>{e.preventDefault();const id=$("activityId").value;const row={activity_name:$("activityName").value.trim(),activity_date:$("activityDate").value,activity_time:$("activityTime").value||null,location:$("activityLocation").value.trim(),description:$("activityDescription").value.trim()};const result=id?await supabase.from("activities").update(row).eq("id",id):await supabase.from("activities").insert(row);if(result.error)msg(result.error.message,true);else{msg("บันทึกกิจกรรมแล้ว");$("activityForm").reset();$("activityId").value="";load();}});
    await load();
  }
}
