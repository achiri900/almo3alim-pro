import { useState } from 'react';
import { motion } from 'motion/react';
import { Search, Heart, Trash2, FileSpreadsheet, FileText, BookOpen, Network, Columns, ArrowRight, Eye, Download, Copy, FolderOpen, Calendar, AlertCircle } from 'lucide-react';
import { SavedItem, ContentType, Subject, Level } from '../types';
import { SUBJECTS_LIST, LEVELS_LIST } from '../data';

interface LibraryProps {
  items: SavedItem[];
  onToggleFavorite: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onSelectSavedItem: (item: SavedItem) => void;
}

export default function Library({ items, onToggleFavorite, onDeleteItem, onSelectSavedItem }: LibraryProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTypeFilter, setActiveTypeFilter] = useState<string>('all');
  const [activeSubjectFilter, setActiveSubjectFilter] = useState<string>('all');
  const [activeLevelFilter, setActiveLevelFilter] = useState<string>('all');

  // Filter items in memory
  const filteredItems = items.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.prompt.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = activeTypeFilter === 'all' || item.type === activeTypeFilter;
    const matchesSubject = activeSubjectFilter === 'all' || item.subject === activeSubjectFilter;
    const matchesLevel = activeLevelFilter === 'all' || item.level === activeLevelFilter;

    return matchesSearch && matchesType && matchesSubject && matchesLevel;
  });

  const getTypeBadge = (type: ContentType) => {
    switch (type) {
      case 'jadada':
        return { text: 'جذاذة تربوية', color: 'bg-emerald-50 text-emerald-700 border-emerald-100', icon: FileSpreadsheet };
      case 'exercises':
        return { text: 'سلسلة تمارين', color: 'bg-indigo-50 text-indigo-700 border-indigo-100', icon: Columns };
      case 'exam':
        return { text: 'فرض محروس', color: 'bg-orange-50 text-orange-700 border-orange-100', icon: FileText };
      case 'lesson':
        return { text: 'ملخص درس', color: 'bg-cyan-50 text-cyan-700 border-cyan-100', icon: BookOpen };
      case 'mindmap':
        return { text: 'خطاطة ذهنية', color: 'bg-purple-50 text-purple-700 border-purple-100', icon: Network };
    }
  };

  const getSubjectName = (sub: Subject) => {
    const s = SUBJECTS_LIST.find((item) => item.id === sub);
    return s ? s.name : sub;
  };

  const getLevelName = (lvl: Level) => {
    const l = LEVELS_LIST.find((item) => item.id === lvl);
    return l ? l.name : `مستوى ${lvl}`;
  };

  return (
    <div className="bg-[#f8fafc] text-right min-h-screen py-8 px-4 sm:px-6 lg:px-8" dir="rtl">
      
      {/* Search Header and Hero */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-6 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
              <FolderOpen className="h-8 w-8 text-gold-500" />
              المكتبة التربوية للأستاذ
            </h1>
            <p className="text-gray-500 text-sm mt-1.5 leading-relaxed">
              ارشيف جذاذاتك ومستنداتك التعليمية المولدة بالذكاء الاصطناعي. تصفح، عدل، صنف، أو استصدر ملفاتك للقسم في أي وقت.
            </p>
          </div>
          <div className="text-xs bg-gold-50 text-gold-800 p-3 rounded-2xl border border-gold-200 shrink-0 self-start md:self-center font-bold shadow-sm">
            مكتملة الأركان • عدد المستندات المقروءة: <span className="font-extrabold">{items.length}</span>
          </div>
        </div>

        {/* Filters Panel Card */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search Input */}
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="ابحث بالعنوان أو الكلمات المفتاحية..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-4 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-gold-300/30 focus:border-gold-400 text-sm font-medium"
              />
              <Search className="absolute left-auto right-3.5 top-1/2 -translate-y-1/2 text-gray-400 h-4.5 w-4.5" />
            </div>

            {/* Quick dropdown filters */}
            <div className="flex gap-2 flex-wrap sm:flex-nowrap">
              <select
                value={activeSubjectFilter}
                onChange={(e) => setActiveSubjectFilter(e.target.value)}
                className="w-full sm:w-40 px-3 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-gold-300/20 focus:border-gold-400 bg-white cursor-pointer"
              >
                <option value="all">كل المواد الدراسية</option>
                {SUBJECTS_LIST.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>

              <select
                value={activeLevelFilter}
                onChange={(e) => setActiveLevelFilter(e.target.value)}
                className="w-full sm:w-40 px-3 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-gold-300/20 focus:border-gold-400 bg-white cursor-pointer"
              >
                <option value="all">كل المستويات</option>
                {LEVELS_LIST.map((l) => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Service/Content types category pill bars */}
          <div className="flex gap-2 overflow-x-auto pb-1 select-none scrollbar-thin">
            <button
              onClick={() => setActiveTypeFilter('all')}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg shrink-0 transition cursor-pointer ${
                activeTypeFilter === 'all'
                  ? 'bg-black text-gold-400 border border-gold-300'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              الكل الكل
            </button>
            {(['jadada', 'exercises', 'exam', 'lesson', 'mindmap'] as ContentType[]).map((type) => {
              const info = getTypeBadge(type);
              const SvgIcon = info.icon;
              return (
                <button
                  key={type}
                  onClick={() => setActiveTypeFilter(type)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg shrink-0 flex items-center gap-1.5 transition cursor-pointer ${
                    activeTypeFilter === type
                      ? 'bg-black text-gold-400 border border-gold-400 shadow'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <SvgIcon className="h-3.5 w-3.5" />
                  {info.text}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Library Inventory Grid */}
      <div className="max-w-7xl mx-auto">
        {filteredItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl border border-dashed border-gray-200 py-16 px-6 text-center max-w-lg mx-auto mt-12"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-50 text-slate-400 mx-auto mb-4 border border-slate-100">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-gray-800">لا توجد مستندات مطابقة للبحث</h3>
            <p className="text-gray-400 text-xs mt-1.5 leading-relaxed max-w-sm mx-auto">
              أرشيف المكتبة التربوية المفضل لديك يبدو فارغاً حالياً أو لم يتم العثور على أي جذاذات مرغوبة بفلاتر التصفية النشطة.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                onClick={() => {
                  setSearchTerm('');
                  setActiveTypeFilter('all');
                  setActiveSubjectFilter('all');
                  setActiveLevelFilter('all');
                }}
                className="px-4 py-2 border border-slate-200 text-slate-600 font-semibold rounded-lg text-xs cursor-pointer hover:bg-slate-50"
              >
                إعادة ضبط الفلاتر
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item, index) => {
              const badge = getTypeBadge(item.type);
              const SvgIcon = badge.icon;
              const formattedDate = new Date(item.createdAt).toLocaleDateString('ar-MA', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              });

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  className="bg-white rounded-2xl border border-gray-100 hover:border-gold-400 hover:shadow-md shadow-sm overflow-hidden flex flex-col justify-between group transition duration-200"
                >
                  {/* Top content wrapper */}
                  <div className="p-5 text-right space-y-3.5">
                    <div className="flex items-center justify-between">
                      {/* Class type badge */}
                      <span className={`px-2.5 py-1 text-[10px] font-extrabold rounded-lg border flex items-center gap-1 ${badge.color}`}>
                        <SvgIcon className="h-3 w-3" />
                        {badge.text}
                      </span>
                      {/* Heart Favorite and Delete actions */}
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => onToggleFavorite(item.id)}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            item.isFavorite
                              ? 'text-red-500 bg-red-50 hover:bg-red-100'
                              : 'text-gray-300 hover:text-red-500 hover:bg-slate-50'
                          }`}
                          title={item.isFavorite ? 'إزالة من المفضلة' : 'أضف للمفضلة'}
                        >
                          <Heart className="h-4 w-4 fill-current" />
                        </button>
                        <button
                          onClick={() => onDeleteItem(item.id)}
                          className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                          title="حذف الجذاذة"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Title */}
                    <div className="space-y-1">
                      <h4 className="text-base font-bold text-gray-900 group-hover:text-gold-700 transition-colors line-clamp-1">
                        {item.title}
                      </h4>
                      <p className="text-[10px] text-gray-400 font-medium flex items-center justify-start gap-1">
                        <Calendar className="h-3 w-3" />
                        {formattedDate} • {item.schoolType === 'pioneer' ? 'مؤسسة ريادة' : 'مؤسسة عادية'}
                      </p>
                    </div>

                    {/* Metadata tags: Level & Subject */}
                    <div className="flex gap-1.5 flex-wrap pt-1">
                      <span className="bg-slate-50 text-gray-600 text-[10px] font-semibold px-2 py-0.5 rounded-md border border-slate-100">
                        {getLevelName(item.level)}
                      </span>
                      <span className="bg-slate-50 text-gray-600 text-[10px] font-semibold px-2 py-0.5 rounded-md border border-slate-100">
                        {getSubjectName(item.subject)}
                      </span>
                    </div>

                    {/* Initial user prompt summary */}
                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed font-normal italic bg-slate-50/70 p-2.5 rounded-xl border border-dashed border-slate-100">
                      "{item.prompt || 'محتوى مولد بالتفصيل...'}"
                    </p>
                  </div>

                  {/* Bottom Trigger Footer */}
                  <div className="bg-slate-50 px-5 py-3 border-t border-slate-100 flex items-center justify-between">
                    <button
                      onClick={() => onSelectSavedItem(item)}
                      className="text-xs font-bold text-slate-850 hover:text-gold-600 flex items-center gap-1 transition cursor-pointer"
                    >
                      <Eye className="h-4 w-4 text-gold-500" />
                      استعراض وتحميل
                    </button>
                    <span className="text-[10px] font-mono text-gray-400">ID: {item.id.slice(0, 7)}</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
