
export const fetchMe = async () => {
  const res = await fetch("api/auth/me", {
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
  const res = await fetch("api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error("نام کاربری یا رمز عبور اشتباه است");
  return res.json();
};

export const registerApi = async (username, password) => {
  const res = await fetch("api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "خطا در ثبت نام");
  return data;
};

export const uploadApi = async (base64Data , filename) => {
  const res = await fetch("/api/media/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        fileData: base64Data,
        fileName: filename,
      }),
      });
  const data = await res.json();
  if (!res.ok) throw new Error (data.error || "خطا در بارگزاری فایل")
  return data;
}

export const logoutApi = async () => {
  await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "include"
  });
};

export const searchUsersApi = async (query) => {
  const res = await fetch(`/api/users/search?q=${query}`, {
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
  const res = await fetch("/api/users/profile", {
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
  const res = await fetch("/api/users/profile", {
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

