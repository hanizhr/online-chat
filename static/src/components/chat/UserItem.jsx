import { getUsersProfile } from "../../services/api";
import { useState,useEffect } from "react";

const UserItem =({ user, isActive = false, onClick, isOnline = false }) => {
  // دریافت نام کاربری به شکلی ساده و مطمئن از آبجکت استانداردسازی شده
  const [profilePic, setprofilePic] = useState("")
  useEffect(()=>{
    const getpic = async () => {
      if (user){
      setprofilePic(await getUsersProfile(user.id))
      }
    }
    getpic() 
    
  },[])
  const username = user?.username || user?.contact || "کاربر نامشخص";
  const subtitle = user?.lastMessage || user?.subtitle || "";

  const avatarLetter = username !== "کاربر نامشخص"
    ? username.charAt(0).toUpperCase()
    : "?";
  const profPic = ()=>{
    if (profilePic.profilePic) {
      return(<img className="w-full h-full object-cover rounded-full" src={profilePic.profilePic}  />)
      
    } else {return( avatarLetter)}
  }
  return (
    <div
      className={`flex items-center p-3 mx-2 my-1 rounded-2xl cursor-pointer transition-all duration-300 border border-transparent 
        ${
          isActive
            ? "bg-blue-600/20 border-blue-500/30 shadow-[0_0_10px_rgba(37,99,235,0.1)]"
            : "hover:bg-white/5 hover:border-white/5"
        }`}
      onClick={onClick}
    >
      <div className="relative flex items-center justify-evenly w-12 h-12 rounded-full bg-gradient-to-br from-blue-900/60 to-slate-800/60 border border-blue-400/20 text-blue-100 font-bold text-lg shrink-0 shadow-inner">
        {profPic()}
        {isOnline && (
          <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-slate-900 rounded-full shadow-[0_0_5px_rgba(34,197,94,0.5)]"></div>
        )}
      </div>

      <div className="flex flex-col ms-3 overflow-hidden">
        <div
          className={`font-medium truncate ${
            isActive ? "text-blue-100" : "text-slate-200"
          }`}
        >
          {username}
        </div>
        {subtitle && (
          <div className="text-xs text-slate-400 truncate mt-0.5">
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserItem;
