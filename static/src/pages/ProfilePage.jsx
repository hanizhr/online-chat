import { useEffect, useState } from 'react';
import SidebarHeader from '../components/menu/SidebarHeader'
import SidebarBody from '../components/menu/SidebarBody';
import SidebarFooter from '../components/menu/SidebarFooter';
import SidebarSetting from '../components/menu/SidebarSetting';
export default function Menu({onmenu, menu}) {
  // وضعیت برای کنترل نمایش منوی اصلی یا تنظیمات
  const [currentView, setCurrentView] = useState('menu'); // 'menu' یا 'settings'

  useEffect(()=>{
    const exithandler = (e) => {
      if(!e.target.closest('.menu') && menu){
        onmenu(false)
      }
    }
    document.addEventListener('mousedown',exithandler)
    return(()=>{
      document.removeEventListener('mousedown',exithandler)
    })
  },[menu, onmenu])

  return (
    <div className="menu w-full md:w-80 h-screen flex flex-col bg-white dark:bg-gray-900/50 border-l border-gray-200 dark:border-gray-800 shadow-xl" dir="rtl">
      <SidebarHeader
        onmenu={onmenu}
        menu={menu}
        currentView={currentView}
        setCurrentView={setCurrentView}
      />
      
      {currentView === 'menu' ? (
        <>
          <SidebarBody setCurrentView={setCurrentView} />
          <SidebarFooter />
        </>
      ) : (
        <SidebarSetting />
      )}
    </div>
  );
}
