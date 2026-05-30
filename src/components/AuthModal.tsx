import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Lock, Mail, User, ShieldCheck, HelpCircle, Loader2 } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: { name: string; email: string }) => void;
}

export default function AuthModal({ isOpen, onClose, onLoginSuccess }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    if (isSignUp && !name) {
      setError('يرجى إدخال اسمك الكامل');
      return;
    }

    setIsLoading(true);

    // Simulate standard network login validation flow
    setTimeout(() => {
      setIsLoading(false);
      const user = {
        name: isSignUp ? name : 'الأستاذ محمد العشيري',
        email: email || 'achiri.mohamed.ma@gmail.com',
      };
      
      onLoginSuccess(user);
      onClose();
    }, 1200);
  };

  const handleGoogleLogin = () => {
    setIsLoading(true);
    setError('');

    // Simulate redirect popups for OAuth
    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess({
        name: 'الأستاذ محمد العشيري',
        email: 'achiri.mohamed.ma@gmail.com',
      });
      onClose();
    }, 1000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm cursor-pointer"
          />

          {/* Dialog Card box */}
          <motion.div
            initial={{ scale: 0.95, y: 15, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 15, opacity: 0 }}
            className="bg-white rounded-3xl w-full max-w-md shadow-2xl relative overflow-hidden text-right border border-gray-100 z-10"
            dir="rtl"
          >
            <button
              onClick={onClose}
              className="absolute left-4 top-4 p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg cursor-pointer transition"
              title="إغلاق"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            {/* Container */}
            <div className="p-6 sm:p-8 space-y-6">
              {/* Branding and Description */}
              <div className="text-center space-y-2">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#58d5c9]/10 text-[#3abdb1] border border-[#58d5c9]/20">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">
                  {isSignUp ? 'إنشاء حساب أستاذ جديد' : 'بوابة تسجيل دخول المعلم'}
                </h3>
                <p className="text-xs text-gray-500 leading-relaxed max-w-xs mx-auto">
                  انضم لزملائك الأساتذة واستمتع بتخزين جذاذاتك ومفضلتك سحابياً والوصول الكامل لخدمات الذكاء الاصطناعي.
                </p>
              </div>

              {/* Input forms form */}
              <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold text-gray-600">
                {error && (
                  <div className="bg-red-50 text-red-700 p-3 rounded-lg border border-red-100 font-semibold flex items-center gap-2">
                    <span>{error}</span>
                  </div>
                )}

                {isSignUp && (
                  <div>
                    <label className="block text-gray-700 mb-1 font-bold">الاسم الكامل للأستاذ(ة)</label>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="الأستاذ(ة): محمد العلوي"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full pl-3 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#58d5c9]/20 text-xs font-semibold"
                      />
                      <User className="absolute right-3.5 left-auto top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-gray-700 mb-1 font-bold">البريد الإلكتروني المهني / الشخصي</label>
                  <div className="relative">
                    <input
                      type="email"
                      placeholder="teacher@example.ma"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-3 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#58d5c9]/20 text-xs font-semibold"
                    />
                    <Mail className="absolute right-3.5 left-auto top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-gray-700 font-bold">كلمة المرور السريّة</label>
                    {!isSignUp && (
                      <span className="text-[10px] text-gray-400 hover:text-emerald-700 hover:underline cursor-pointer">
                        هل نسيت الرقم؟
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-3 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#58d5c9]/20 text-xs font-semibold"
                    />
                    <Lock className="absolute right-3.5 left-auto top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  </div>
                </div>

                {/* Confirm Login Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-[#58d5c9] hover:bg-[#3abdb1] disabled:bg-[#58d5c9]/60 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer mt-3"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      يرجى الانتظار جاري المصادقة...
                    </>
                  ) : (
                    isSignUp ? 'تسجيل كأستاذ ممتاز' : 'تأكيد تسجيل الدخول'
                  )}
                </button>
              </form>

              {/* Dividers for OAuth */}
              <div className="relative pt-2">
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="w-full border-t border-gray-100" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-3 text-[10px] font-bold text-gray-400 uppercase">أو أكمل الدخول بـ</span>
                </div>
              </div>

              {/* Google OAuth simulated trigger */}
              <button
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className="w-full py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2.5 cursor-pointer shadow-sm"
              >
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    fill="#EA4335"
                  />
                </svg>
                دخول سريع بحساب قوقل (Google Connect)
              </button>

              {/* Bottom toggle between states */}
              <div className="text-center pt-2">
                <button
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="text-xs font-semibold text-emerald-600 hover:text-emerald-800 hover:underline cursor-pointer"
                >
                  {isSignUp ? 'إذا كنت بملك حساباً بالفعل؟ سجل دخولك' : 'لا تملك حساباً بعد؟ أنشئ حسابك كمعلم في دقيقة'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
