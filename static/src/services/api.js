
const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  if (token) {
    return { "Authorization": `Bearer ${token}` };
  }
  console.log("no token")
  return {}; 
};

export const fetchMe = async () => {
  const res = await fetch("/me", {
    method: "GET",
    headers: {
      ...getAuthHeader()
    }
  });
  
  if (res.status === 401) throw new Error("Not authenticated");
  if (!res.ok) throw new Error("Error fetching user data");
  return res.json();
};

export const loginApi = async (username, password) => {
  const res = await fetch("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  const data = await res.json(); 

  if (!res.ok) throw new Error(data.error || "نام کاربری یا رمز عبور اشتباه است");
  
  localStorage.setItem('token', data.token); 
  
  return data;
};

export const registerApi = async (username, password,fn,ln) => {
  const res = await fetch("/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password,fn,ln }),
  });
  
  const data = await res.json();
  
  if (!res.ok) throw new Error(data.error || "خطا در ثبت نام");
  

  localStorage.setItem('token', data.token); 
  
  return data;
};

export const uploadApi = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("/upload", {
    method: "POST",
    headers: {
      ...getAuthHeader() 
    },
    body: formData,
  });

  if (!res.ok) {
    throw new Error("Upload failed");
  }

  const data = await res.json();
  return data; 
};

export const logoutApi = async () => {

  try {
    await fetch("/logout", {
      method: "POST",
      headers: {
        ...getAuthHeader()
      }
    });
  } catch (err) {
    console.error("Error calling logout api", err);
  }


  localStorage.removeItem('token');
};

export const searchUsersApi = async (query) => {
  const res = await fetch(`/search?q=${query}`, {
    method: "GET",
    headers: {
      ...getAuthHeader() 
    }
  });
  
  if (!res.ok) throw new Error("خطا در جستجو");
  return res.json();
};

export const fetchProfileApi = async () => {
  const res = await fetch("/profile", {
    method: "GET",
    headers: {
      ...getAuthHeader()
    }
  });
  
  if (!res.ok) {
    console.log("خطا در دریافت اطلاعات پروفایل");
    return
  }
  
  return res.json();
};

export const updateProfileApi = async (username,fn,ln, profilePic) => {
  const res = await fetch("/profile", {
    method: "PUT",
    headers: { 
      "Content-Type": "application/json",
      ...getAuthHeader()
    },
    body: JSON.stringify({ username,fn,ln, profilePic }),
  });
  
  const data = await res.json();
  
  if (!res.ok) {
    throw new Error(data.error || "خطا در بروزرسانی پروفایل");
  }
  if (data.token) {
    localStorage.setItem('token', data.token);
  }
  return data;
};
export const getUsersProfile = async (id) => {
  const res = await fetch(`/profile/${id}`, {
    method: "GET",
    headers: {
      ...getAuthHeader()
    }
  });
  
  if (!res.ok) {
    throw new Error("خطا در دریافت اطلاعات پروفایل");
  }
  
  return res.json();
};
