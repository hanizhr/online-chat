// import React, { useState, useRef } from "react";

// const MessageInput = ({ onSend }) => {
//   const [text, setText] = useState("");
//   const textareaRef = useRef(null);

//   const handleSend = (e) => {
//     if (e) e.preventDefault();
    
//     if (text.trim()) {
//       onSend(text.trim());
//       setText("");
      
//       if (textareaRef.current) {
//         textareaRef.current.style.height = "auto";
//       }
//     }
//   };

//   const handleKeyDown = (e) => {
//     // 🔴 اضافه شدن این خط برای جلوگیری از خروج از صفحه هنگام زدن Backspace
//     e.stopPropagation();

//     if (e.key === "Enter" && e.shiftKey) {
//       e.preventDefault();
//       handleSend();
//     }
//   };

//   const handleChange = (e) => {
//     setText(e.target.value);
    
//     if (textareaRef.current) {
//       textareaRef.current.style.height = "auto";
//       textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
//     }
//   };

//   return (
//     <form 
//       className=" sticky bottom-0 flex flex-row-reverse items-end gap-3 p-3 md:p-4 bg-slate-900/50 backdrop-blur-xl border-t border-white/5" 
//       onSubmit={handleSend}
//     >
//       <textarea 
//         ref={textareaRef}
//         placeholder="پیام خود را بنویسید..." 
//         value={text}
//         onChange={handleChange}
//         onKeyDown={handleKeyDown}
//         rows={1}
//         className="flex-1 bg-black/20 text-slate-100 placeholder-slate-400 px-5 py-3 rounded-2xl border border-white/5 focus:outline-none focus:border-blue-500/40 focus:bg-black/30 transition-all duration-300 resize-none overflow-y-auto"
//         style={{ minHeight: "50px" }}
//       />
// <button 
//   type="submit" 
//   disabled={!text.trim()}
//   // تغییرات: جایگزینی px-3 با w-12.5 برای ساختن دایره کامل
//   className="flex items-center justify-center w-[50px] h-[50px] bg-blue-600/80 hover:bg-blue-500 text-white rounded-full backdrop-blur-md border border-blue-400/20 shadow-[0_0_15px_rgba(37,99,235,0.2)] transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
// >
//   <svg 
//     xmlns="http://www.w3.org/2000/svg" 
//     fill="none" 
//     viewBox="0 0 24 24" 
//     strokeWidth={1.5} 
//     stroke="currentColor" 
//     // تغییرات: اضافه کردن کمی جابجایی (translate) برای اصلاح خطای دید بعد از چرخش
//     className="w-6 h-6 text-white -rotate-45 -translate-y-0.5 translate-x-0.5"
//   >
//     <path 
//       strokeLinecap="round" 
//       strokeLinejoin="round" 
//       d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" 
//     />
//   </svg>
// </button>

//     </form>
//   );
// };

// export default MessageInput;


import React, { useState, useRef } from "react";

// تابع فشرده‌سازی عکس در سمت کلاینت
const compressImage = (file, quality = 0.7, maxWidth = 800) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
    };
  });
};

const MessageInput = ({ onSend }) => {
  const [text, setText] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  // ارسال پیام متنی معمولی
  const handleSend = (e) => {
    if (e) e.preventDefault();
    
    if (text.trim()) {
      // تغییر مهم: ارسال به صورت آبجکت
      onSend({ content: text.trim(), messageType: "text" });
      setText("");
      
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  const handleKeyDown = (e) => {
    e.stopPropagation();
    if (e.key === "Enter" && !e.shiftKey) { // تغییر به !e.shiftKey برای ارسال با Enter خالی
      e.preventDefault();
      handleSend();
    }
  };

  const handleChange = (e) => {
    setText(e.target.value);
    
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  };

  // هندل کردن انتخاب و آپلود فایل
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setIsUploading(true);
      let base64Data = "";

      if (file.type.startsWith("image/")) {
        base64Data = await compressImage(file, 0.7, 800);
      } else {
        const reader = new FileReader();
        base64Data = await new Promise((resolve) => {
          reader.readAsDataURL(file);
          reader.onload = () => resolve(reader.result);
        });
      }

      // ارسال به سرور برای ذخیره و رمزنگاری (درخواست به endpoint ای که در server.js ساختیم)
      const response = await fetch("http://localhost:3000/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileData: base64Data,
          fileName: file.name,
        }),
      });

      const data = await response.json();

      if (data.url) {
        // ارسال پیام حاوی فایل به عنوان یک آبجکت به کامپوننت والد
        onSend({ 
          content: file.name, 
          messageType: "image", 
          mediaUrl: data.url 
        });
      }
    } catch (error) {
      console.error("خطا در آپلود فایل:", error);
      alert("آپلود فایل با خطا مواجه شد.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <form 
      className="sticky bottom-0 flex flex-row-reverse items-end gap-3 p-3 md:p-4 bg-slate-900/50 backdrop-blur-xl border-t border-white/5" 
      onSubmit={handleSend}
    >
      <textarea 
        ref={textareaRef}
        placeholder={isUploading ? "در حال آپلود..." : "پیام خود را بنویسید..."} 
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        disabled={isUploading}
        rows={1}
        className="flex-1 bg-black/20 text-slate-100 placeholder-slate-400 px-5 py-3 rounded-2xl border border-white/5 focus:outline-none focus:border-blue-500/40 focus:bg-black/30 transition-all duration-300 resize-none overflow-y-auto"
        style={{ minHeight: "50px" }}
      />
      
      {/* دکمه ارسال */}
      <button 
        type="submit" 
        disabled={!text.trim() || isUploading}
        className="flex items-center justify-center w-[50px] h-[50px] bg-blue-600/80 hover:bg-blue-500 text-white rounded-full backdrop-blur-md border border-blue-400/20 shadow-[0_0_15px_rgba(37,99,235,0.2)] transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-white -rotate-45 -translate-y-0.5 translate-x-0.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
        </svg>
      </button>

      {/* دکمه پیوست فایل */}
      <input
        type="file"
        accept="image/*, video/*, audio/*, application/pdf"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={handleFileChange}
      />
      <button 
        type="button"
        onClick={() => fileInputRef.current.click()}
        disabled={isUploading}
        className="flex items-center justify-center w-[50px] h-[50px] bg-slate-700/50 hover:bg-slate-600/80 text-white rounded-full backdrop-blur-md border border-white/10 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.94-10.94A3 3 0 1119.5 7.372L8.552 18.32m.009-.01l-.01.01m5.699-9.941l-7.81 7.81a1.5 1.5 0 002.112 2.13" />
        </svg>
      </button>

    </form>
  );
};

export default MessageInput;
