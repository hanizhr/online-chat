
export const fetchMe = async () => {
  const res = await fetch("/me", {
    method: "GET",
    credentials: "include"
  });
  
  if (!res.ok) throw new Error("Not authenticated");
  
  // دقت کنید: بک‌ند شما حتی اگر کاربر لاگین نباشد، استاتوس 200 با { user: null } برمی‌گرداند
  // پس res.ok در هر دو حالت true است. هندل کردن لاگین بودن یا نبودن در AuthContext انجام می‌شود
  console.log("fetch کرد");
  return res.json();
};

export const loginApi = async (username, password) => {
  const res = await fetch("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error("نام کاربری یا رمز عبور اشتباه است");
  return res.json();
};

export const registerApi = async (username, password) => {
  const res = await fetch("/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "خطا در ثبت نام");
  return data;
};

// api.js
export const uploadApi = async (file) => {
  const formData = new FormData();
  // این "file" باید با نامی که در multer گذاشتی ("file") یکی باشد
  formData.append("file", file);

  const res = await fetch("/upload", {
    method: "POST",
    credentials: "include",
    body: formData, // دیگه Content-Type ست نکن، خود مرورگر می‌ذاره
  });

  if (!res.ok) {
    throw new Error("Upload failed");
  }

  const data = await res.json();
  return data; // { url: "..." }
};

export const logoutApi = async () => {
  await fetch("/logout", {
    method: "POST",
    credentials: "include"
  });
};

export const searchUsersApi = async (query) => {
  const res = await fetch(`/search?q=${query}`, {
    method: "GET",
    // اضافه کردن این خط بسیار حیاتی است، وگرنه میدلور requireAuth در بک‌اند اجازه جستجو نمی‌دهد
    credentials: "include" 
  });
  if (!res.ok) throw new Error("خطا در جستجو");
  return res.json();
};

// دریافت اطلاعات پروفایل
export const fetchProfileApi = async () => {
  // فرض بر این است که پروکسی شما /profile را به /api/users/profile متصل می‌کند
  // اگر پروکسی ندارید و مستقیما می‌فرستید، آدرس کامل بدهید: '/api/users/profile'
  const res = await fetch("/profile", {
    method: "GET",
    credentials: "include", // بسیار مهم برای ارسال کوکی سشن
  });
  
  if (!res.ok) {
    throw new Error("خطا در دریافت اطلاعات پروفایل");
  }
  
  return res.json();
};

// ویرایش اطلاعات پروفایل
export const updateProfileApi = async (username, profilePic) => {
  const res = await fetch("/profile", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ username, profilePic }),
  });
  
  const data = await res.json();
  
  if (!res.ok) {
    throw new Error(data.error || "خطا در بروزرسانی پروفایل");
  }
  
  return data;
};

