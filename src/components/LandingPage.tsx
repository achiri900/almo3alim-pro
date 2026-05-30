import { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Award, CheckCircle2, ChevronLeft, ArrowLeftRight, Sparkles, FileSpreadsheet, LayoutGrid, FileText, Network, Landmark, GraduationCap, Check } from 'lucide-react';

interface FailsafeImageProps {
  sources: string[];
  alt: string;
  className?: string;
  fallbackType: 'education' | 'coatOfArms';
}

function FailsafeImage({ sources, alt, className = "", fallbackType }: FailsafeImageProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [hasFailedAll, setHasFailedAll] = useState(false);

  const handleError = () => {
    if (currentIdx < sources.length - 1) {
      setCurrentIdx(prev => prev + 1);
    } else {
      setHasFailedAll(true);
    }
  };

  if (hasFailedAll) {
    if (fallbackType === 'education') {
      return (
        <svg 
          viewBox="0 0 100 100" 
          className={`${className} min-h-[40px]`} 
          aria-label={alt}
        >
          <circle cx="50" cy="50" r="45" fill="#ffffff" stroke="#c99318" strokeWidth="2.5" />
          <circle cx="50" cy="50" r="41" fill="#fffdf9" stroke="#e2e8f0" strokeWidth="1" />
          <path d="M35 60 L50 35 L65 60 Z" fill="#ebfef5" stroke="#10b981" strokeWidth="2" strokeLinejoin="round" />
          <path 
            d="M50 38 L54 50 L43 43 L57 43 L46 50 Z" 
            fill="none" 
            stroke="#10b981" 
            strokeWidth="1.5" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
          />
          <path d="M42 32 L44 35 L50 30 L56 35 L58 32 L54 28 L46 28 Z" fill="#c99318" />
          <circle cx="50" cy="27" r="1.5" fill="#10b981" />
          <path d="M35 60 C42 58 48 60 50 63 C52 60 58 58 65 60 L62 70 C56 68 51 69 50 71 C49 69 44 68 38 70 Z" fill="#1e293b" />
          <path d="M50 63 L50 71" stroke="#ffffff" strokeWidth="1" />
        </svg>
      );
    } else {
      return (
        <svg 
          viewBox="0 0 100 100" 
          className={`${className} min-h-[40px]`} 
          aria-label={alt}
        >
          <path 
            d="M50 82 C70 82 78 68 78 45 C78 28 50 28 50 28 C50 28 22 28 22 45 C22 68 30 82 50 82 Z" 
            fill="#c99318" 
            stroke="#b47b0e" 
            strokeWidth="1.5" 
          />
          <path 
            d="M50 78 C66 78 74 65 74 45 C74 32 50 32 50 32 C50 32 26 32 26 45 C26 65 34 78 50 78 Z" 
            fill="#dc2626" 
          />
          <path d="M30 65 L45 52 L52 58 L63 48 L70 65 Z" fill="#047857" opacity="0.8" />
          <circle cx="50" cy="45" r="8" fill="#fbbf24" />
          <path d="M50 37 L50 32 M50 53 L50 49 M42 45 L37 45 M58 45 L53 45 M44 39 L40 35 M56 39 L60 35" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" />
          <path 
            d="M50 55 L53 64 L44 59 L56 59 L47 64 Z" 
            fill="none" 
            stroke="#10b981" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
          />
          <path d="M36 26 L38 31 L50 22 L62 31 L64 26 L58 18 L42 18 Z" fill="#fbbf24" stroke="#c99318" strokeWidth="1" />
          <circle cx="50" cy="18" r="2" fill="#dc2626" />
          <circle cx="36" cy="26" r="1.5" fill="#10b981" />
          <circle cx="64" cy="26" r="1.5" fill="#10b981" />
        </svg>
      );
    }
  }

  return (
    <img
      src={sources[currentIdx]}
      alt={alt}
      className={className}
      onError={handleError}
      referrerPolicy="no-referrer"
    />
  );
}

export function MoroccanRoyalEmblem() {
  return (
    <div className="flex items-center justify-center p-2 bg-white/95 backdrop-blur-sm rounded-2xl border border-gold-300 shadow-md max-w-[220px] transition-all hover:scale-105" id="moroccan-royal-emblem">
      <img
        src="https://upload.wikimedia.org/wikipedia/commons/d/d4/Coat_of_arms_of_Morocco.svg"
        alt="شعار المملكة المغربية الرسمي الكامل"
        className="h-32 sm:h-44 w-auto object-contain select-none m-0"
        loading="lazy"
        referrerPolicy="no-referrer"
      />
    </div>
  );
}

interface LandingPageProps {
  onStart: () => void;
  onOpenAuth: () => void;
  onServiceSelect: (service: string) => void;
}

export default function LandingPage({ onStart, onOpenAuth, onServiceSelect }: LandingPageProps) {
  const services = [
    {
      id: 'jadada',
      title: 'توليد الجذاذات التربوية',
      desc: 'جذاذات وسيناريوهات دقيقة مطابقة تصف مراحل الدرس بالتفصيل في ثوانٍ.',
      icon: FileSpreadsheet,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    },
    {
      id: 'exercises',
      title: 'توليد التمارين الداعمة',
      desc: 'تمارين تطبيقية متدرجة مع حلول جاهزة للطباعة وسلالم تنقيط واضحة.',
      icon: LayoutGrid,
      color: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    },
    {
      id: 'exam',
      title: 'إنشاء الفروض المحروسة',
      desc: 'امتحانات دورية مخصصة وعناصر الإجابة وشبكة تنقيط متوازنة ومضبوطة.',
      icon: FileText,
      color: 'bg-orange-50 text-orange-600 border-orange-100',
    },
    {
      id: 'lesson',
      title: 'توليد ملخصات الدروس',
      desc: 'صياغة ملخصات قصيرة مركزة تدعم الفهم وترسخ القواعد الأساسية.',
      icon: BookOpen,
      color: 'bg-cyan-50 text-cyan-600 border-cyan-100',
    },
    {
      id: 'mindmap',
      title: 'الخطاطة الذهنية التفاعلية',
      desc: 'تنظيم المفاهيم المعقدة في شجرة مرئية تسهل الاستيعاب والحفظ الصفي.',
      icon: Network,
      color: 'bg-purple-50 text-purple-600 border-purple-100',
    },
  ];

  const highlights = [
    { title: 'توافق رسمي كامل', desc: 'مبني تماماً على مقررات وزارة التربية الوطنية والتعليم المغربي.', icon: Landmark },
    { title: 'مقاربة مدارس الريادة', desc: 'تدعم التدريس الصريح، ممارسات أنشطة الدعم ومقاربات TaRL الحديثة.', icon: Award },
    { title: 'المدارس والكتب القياسية', desc: 'تغطية واسعة شاملة لجميع كتب وأدلة مراجع المعلم المعتمدة.', icon: ArrowLeftRight },
    { title: 'سهولة نسخ وطباعة الأوراق', desc: 'تصدير فوري ذكي، نسخ مباشر للجداول، ونسخ قابلة للتعديل والملء.', icon: CheckCircle2 },
  ];

  return (
    <div className="bg-[#f8fafc] text-right min-h-screen py-6" dir="rtl">
      {/* Hero Section */}
      <div className="relative overflow-hidden py-8 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-50 text-gold-800 border-2 border-gold-200 text-xs font-semibold mb-3 sm:mb-6"
            >
              <Sparkles className="h-4 w-4 text-gold-500" />
              أقوى حل بذكاء اصطناعي للتعليم الابتدائي بالمغرب
            </motion.div>

            {/* Official Royal Emblem of Kingdom of Morocco */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="flex items-center justify-center mb-8 sm:mb-12 max-w-md mx-auto"
            >
              <MoroccanRoyalEmblem />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="text-2xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-gray-900"
            >
              مساعد المعلم الذكي <br />
              <span className="text-gold-600 font-extrabold drop-shadow-sm">
                لوحة الأستاذ الآلية
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="mt-3 sm:mt-4 text-sm sm:text-base leading-relaxed text-gray-500 max-w-2xl mx-auto"
            >
              منصتك المتكاملة لتسهيل صياغة المخططات والوسائل وتحضير الحصص دون تعقيد:
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="mt-4 flex flex-wrap justify-center gap-2 max-w-xl mx-auto"
            >
              <span className="bg-white border border-gray-150 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold text-gray-700 shadow-sm flex items-center gap-1 hover:border-gold-300 transition-colors">
                ⚡️ جذاذات دقيقة في دقائق
              </span>
              <span className="bg-white border border-gray-150 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold text-gray-700 shadow-sm flex items-center gap-1 hover:border-gold-300 transition-colors">
                🎯 تمارين لمستويات التحصيل
              </span>
              <span className="bg-white border border-gray-150 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold text-gray-700 shadow-sm flex items-center gap-1 hover:border-gold-300 transition-colors">
                📁 وثائق جاهزة للطباعة والتعديل
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-6 sm:mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-6"
            >
              <button
                onClick={onStart}
                className="rounded-xl bg-black px-4 sm:px-6 py-2.5 sm:py-3.5 text-xs sm:text-base font-black text-gold-400 border-2 border-gold-400 shadow-md shadow-gold-400/20 hover:bg-gold-400 hover:text-black active:scale-95 transition-all duration-200 flex items-center gap-2 group cursor-pointer"
              >
                ابدأ التوليد الآن
                <ChevronLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1 text-gold-400" />
              </button>

              <button
                onClick={onOpenAuth}
                className="text-xs sm:text-sm font-bold leading-6 text-gray-900 px-4 py-2.5 hover:bg-gold-50 hover:text-gold-700 hover:border hover:border-gold-200 rounded-xl transition duration-200 cursor-pointer"
              >
                دخول الأستاذ <span aria-hidden="true">←</span>
              </button>
            </motion.div>
          </div>
        </div>

        {/* Decorative ambient gradient */}
        <div className="absolute top-1/2 left-1/2 -z-10 h-[400px] w-[600px] -translate-x-1/2 -translate-y-1/2 opacity-30 blur-3xl [background-image:radial-gradient(circle_at_center,#c99318_0,transparent_70%)]"></div>
      </div>

      {/* Services Grid Section */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            حقيبة الأدوات البيداغوجية المتكاملة
          </h2>
          <p className="mt-4 text-base text-gray-600">
            انقر على أي أداة في الأسفل للذهاب مباشرة وإنشاء محتواها وفق تفضيلاتك الخاصة بالمؤسسة والمستوى.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((svc, i) => {
            const IconComponent = svc.icon;
            return (
              <motion.div
                key={svc.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                onClick={() => onServiceSelect(svc.id)}
                className="relative flex flex-col justify-between border-2 border-gray-100 bg-white rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-gold-400 cursor-pointer group transition-all duration-200 hover:-translate-y-1"
              >
                <div>
                  <div className="inline-flex p-3 rounded-xl border border-gold-200 bg-black text-gold-400 mb-5">
                    <IconComponent className="h-6 w-6 text-gold-400" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 group-hover:text-gold-700 transition-colors">
                    {svc.title}
                  </h3>
                  <p className="mt-2 text-sm text-gray-500 leading-relaxed">
                    {svc.desc}
                  </p>
                </div>
                <div className="mt-6 flex items-center text-xs font-bold text-gold-600 group-hover:text-gold-800">
                  ابدأ الاستنتاج البصري
                  <ChevronLeft className="h-4 w-4 mr-1 transition-transform group-hover:-translate-x-1" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Highlights Section */}
      <div className="bg-white/60 backdrop-blur border-y border-gray-100 py-12 mt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-y-8 lg:grid-cols-3 lg:gap-x-12">
            <div className="lg:col-span-1 flex flex-col justify-center">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900 leading-tight">
                لماذا منصتنا محبوبة لدى الأساتذة؟
              </h2>
              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-gold-500 shrink-0"></span>
                  <p className="text-sm font-bold text-gray-700">توفير %80 من وقت التحضير اليومي والجهد.</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-gold-500 shrink-0"></span>
                  <p className="text-sm font-bold text-gray-700">التركيز على الدعم والمعالجة ومرافقة التلاميذ.</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-gold-500 shrink-0"></span>
                  <p className="text-sm font-bold text-gray-700">ملاءمة كاملة لأدلة وقرارات وزارة التربية.</p>
                </div>
              </div>
              <div className="mt-6 flex items-center gap-1.5 border-t border-gray-100 pt-4">
                <span className="text-xs font-bold text-gray-400">تحضير ميسّر بنقرة زر</span>
              </div>
            </div>

            <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
              {highlights.map((item, i) => {
                const ItemIcon = item.icon;
                return (
                  <div key={i} className="flex gap-4 items-start">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-black text-gold-400 border border-gold-300">
                      <ItemIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-gray-900">{item.title}</h4>
                      <p className="mt-1.5 text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Educational message footer banner */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-gradient-to-tr from-black via-zinc-950 to-black rounded-3xl p-8 sm:p-12 border-2 border-gold-400 text-white relative overflow-hidden shadow-xl shadow-gold-400/10">
          <div className="max-w-2xl relative z-10">
            <span className="text-gold-400 text-xs font-bold tracking-widest uppercase">رسالتنا التربوية</span>
            <h3 className="text-2xl sm:text-4xl font-extrabold mt-4 leading-snug">
              نحو مدرسة عمومية ذات كفاءة وجاذبية، بذكاء يخدم المعرفة والمهارة.
            </h3>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="flex items-center gap-2 bg-white/5 p-3 rounded-xl border border-white/10">
                <Check className="h-4.5 w-4.5 text-gold-400 shrink-0 animate-pulse" />
                <span className="text-xs sm:text-sm font-bold">دعم الفوارق الفردية</span>
              </div>
              <div className="flex items-center gap-2 bg-white/5 p-3 rounded-xl border border-white/10">
                <Check className="h-4.5 w-4.5 text-gold-400 shrink-0 animate-pulse" />
                <span className="text-xs sm:text-sm font-bold">إثراء الرصيد اللغوي</span>
              </div>
              <div className="flex items-center gap-2 bg-white/5 p-3 rounded-xl border border-white/10">
                <Check className="h-4.5 w-4.5 text-gold-400 shrink-0 animate-pulse" />
                <span className="text-xs sm:text-sm font-bold">تطوير الجاذبية المعرفية</span>
              </div>
            </div>
            <button
              onClick={onStart}
              className="mt-8 rounded-xl bg-gold-400 px-5 py-3 text-sm font-black text-black shadow-md hover:bg-gold-500 active:scale-95 transition-all text-center cursor-pointer"
            >
              افتح لوحة التحضير الصفية
            </button>
          </div>
          <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none translate-x-12 translate-y-12">
            <GraduationCap className="h-96 w-96 text-white" />
          </div>
        </div>
      </div>
    </div>
  );
}
