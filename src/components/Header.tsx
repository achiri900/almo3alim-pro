import { useState } from 'react';
import { GraduationCap, User, LogOut, Menu, X, Sparkles, FolderHeart } from 'lucide-react';

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  user: { name: string; email: string } | null;
  onLogout: () => void;
  onOpenAuth: () => void;
}

export default function Header({
  currentTab,
  setCurrentTab,
  user,
  onLogout,
  onOpenAuth,
}: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleTabClick = (tab: string) => {
    setCurrentTab(tab);
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-100 bg-white/95 backdrop-blur shadow-sm select-none">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8" dir="rtl">
        {/* Right side: LOGO and Name */}
        <div className="flex items-center gap-2 sm:gap-3 cursor-pointer" onClick={() => handleTabClick('landing')}>
          <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-black border-2 border-gold-400 text-gold-405 shadow-md shadow-gold-400/10 transition-all hover:scale-105">
            <GraduationCap className="h-5 w-5 sm:h-6 sm:w-6 text-gold-400" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm sm:text-xl font-bold tracking-tight text-gray-900 flex items-center gap-1">
              المكْتب التربوي <span className="text-gold-600 font-extrabold">المعلم الآلي</span>
            </span>
            <span className="text-[8px] sm:text-[10px] font-bold text-gold-700 self-start bg-gold-50 border border-gold-200 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
              <span className="h-1 text-emerald-500 rounded-full bg-gold-500 animate-pulse"></span>
              المنهاج المغربي المحدث 2026
            </span>
          </div>
        </div>

        {/* Center: Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1">
          <button
            onClick={() => handleTabClick('landing')}
            className={`px-4 py-2 text-sm font-bold transition-colors duration-200 rounded-lg ${
              currentTab === 'landing'
                ? 'bg-gold-100/60 text-gold-800 border-2 border-gold-200'
                : 'text-gray-600 hover:bg-gray-50/80 hover:text-gray-950'
            }`}
          >
            الرئيسية
          </button>
          <button
            onClick={() => handleTabClick('dashboard')}
            className={`px-4 py-2 text-sm font-bold transition-colors duration-200 rounded-lg ${
              currentTab === 'dashboard'
                ? 'bg-black text-white border-2 border-gold-400'
                : 'text-gray-600 hover:bg-gray-50/80 hover:text-gray-950'
            }`}
          >
            لوحة الاستنساخ التربوي
          </button>
          <button
            onClick={() => handleTabClick('library')}
            className={`px-4 py-2 text-sm font-bold transition-colors duration-200 rounded-lg flex items-center gap-2 ${
              currentTab === 'library'
                ? 'bg-gold-100/60 text-gold-800 border-2 border-gold-200'
                : 'text-gray-600 hover:bg-gray-50/80 hover:text-gray-950'
            }`}
          >
            <FolderHeart className="h-4 w-4 text-gold-550" />
            المكتبة التربوية
          </button>
        </nav>

        {/* Left: User Actions */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="flex flex-col text-left items-end">
                <span className="text-xs font-bold text-gray-800">{user.name}</span>
                <span className="text-[10px] text-gray-400">{user.email}</span>
              </div>
              <div className="h-8 w-8 rounded-full bg-gold-50 border border-gold-200 flex items-center justify-center text-gold-600 font-bold text-sm">
                <User className="h-4 w-4" />
              </div>
              <button
                onClick={onLogout}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                title="تسجيل الخروج"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-black rounded-lg bg-black text-gold-400 border border-gold-400 hover:bg-gold-400 hover:text-black hover:border-black active:scale-95 transition-all duration-200 shadow"
            >
              <User className="h-4 w-4" />
              دخول الأستاذ
            </button>
          )}
        </div>

        {/* Mobile Hamburger menu */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu panel */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-2" dir="rtl">
          <button
            onClick={() => handleTabClick('landing')}
            className={`w-full text-right px-4 py-2.5 text-sm font-semibold rounded-lg block ${
              currentTab === 'landing' ? 'bg-[#58d5c9]/10 text-[#3abdb1]' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            الرئيسية
          </button>
          <button
            onClick={() => handleTabClick('dashboard')}
            className={`w-full text-right px-4 py-2.5 text-sm font-semibold rounded-lg block ${
              currentTab === 'dashboard' ? 'bg-[#58d5c9]/10 text-emerald-700' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            لوحة الاستنساخ التربوي
          </button>
          <button
            onClick={() => handleTabClick('library')}
            className={`w-full text-right px-4 py-2.5 text-sm font-semibold rounded-lg block ${
              currentTab === 'library' ? 'bg-[#58d5c9]/10 text-[#3abdb1]' : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            المكتبة التربوية
          </button>
          <div className="border-t border-gray-100 pt-3 flex flex-col gap-3">
            {user ? (
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center text-[#3abdb1]">
                    <User className="h-4 w-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-gray-800">{user.name}</span>
                    <span className="text-[10px] text-gray-400">{user.email}</span>
                  </div>
                </div>
                <button
                  onClick={onLogout}
                  className="p-1 px-2 text-xs font-semibold text-red-500 bg-red-50 hover:bg-red-100 rounded-lg flex items-center gap-1 transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  خروج
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  onOpenAuth();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-lg bg-[#58d5c9] text-white hover:bg-[#3abdb1]"
              >
                <User className="h-4 w-4" />
                دخول الأستاذ
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
