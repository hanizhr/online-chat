import { useState,useContext } from 'react';
import SidebarMenuItem from './SidebarMenuItem';
import { AuthContext } from '../../contexts/AuthContext';
import { 
  Users, Megaphone, Lock, 
  UserRound, Phone, Bookmark, 
  UserPlus, Settings 
} from 'lucide-react';

export default function SidebarBody({ setCurrentView }) {
  const [user, setuser] = useState(useContext(AuthContext)['user']);
  
  return (
    <div className="flex-1 overflow-y-auto py-2 scrollbar-hide">
      {/* بخش اول: ایجاد */}
      <div className="px-2">
        <SidebarMenuItem icon={Users} label="گروه جدید" />
        <SidebarMenuItem icon={Megaphone} label="کانال جدید" />
      </div>

      <hr className="my-2 border-gray-200 dark:border-gray-700" />

      {/* بخش دوم: دسترسی‌های شخصی */}
      <div className="px-2">
        <SidebarMenuItem icon={UserRound} label="مخاطبین" />
        <SidebarMenuItem icon={Bookmark} label="پیام‌های ذخیره‌شده" />
      </div>

      <hr className="my-2 border-gray-200 dark:border-gray-700" />

      {/* بخش سوم: سیستم و تنظیمات */}
      <div className="px-2">
        <SidebarMenuItem icon={UserPlus} label="دعوت از دوستان" />
        <SidebarMenuItem 
          icon={Settings} 
          label="تنظیمات" 
          onClick={() => setCurrentView('settings')} // اضافه کردن رویداد کلیک
        />
      </div>
    </div>
  );
}
