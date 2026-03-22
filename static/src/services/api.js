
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

export const uploadApi = async (base64Data , filename) => {
  const res = await fetch("/upload", {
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

