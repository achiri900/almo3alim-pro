import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileSpreadsheet, LayoutGrid, FileText, BookOpen, Network, Sparkles, 
  School, Check, Bookmark, Copy, Download, RefreshCw, Layers, MapPin, 
  HelpCircle, ChevronLeft, Calendar, FileDown, Eye, Plus, AlertTriangle
} from 'lucide-react';
import { 
  ContentType, Level, Subject, SchoolType, GeneratedContent, SavedItem, MindMapNode 
} from '../types';
import { SUBJECTS_LIST, LEVELS_LIST, SMART_SUGGESTIONS } from '../data';
import MindMapCanvas from './MindMapCanvas';
import { convertMarkdownToHtml, ResponsiveMarkdownRenderer } from '../utils';

const LOADING_MESSAGES_JADADA = [
  "استحضار المسار الديداكتيكي للمنهاج الوطني ومنهجية التدريس الصريح...",
  "تحديد الأهداف التعلمية وصياغة وضعية انطلاق مشوقة مرتبطة بسياق المتعلم...",
  "تخطيط التفاعل الصفي والوسائل الديداكتيكية: أنشطة المدرس وتفاعل المتعلمين المأمول...",
  "هندسة محطات التقويم التكويني وتوقع الأخطاء الشائعة والحلول العلاجية..."
];

const LOADING_MESSAGES_EXERCISES = [
  "تحليل المستويات المعرفية المحددة للدرس وموازنة درجات الصعوبة والمطالب...",
  "بناء أسئلة تطبيقية مباشرة (بسيطة) لتمهيد وتثبيت القاعدة المفاهيمية...",
  "صياغة مسائل وضعياتية مركبة لتعزيز مهارات حل المشكلات والتطبيق العملي...",
  "إعداد سلالم تصحيح بيداغوجية وعناصر الدعم الفوري لتجاوز عوائق الفهم..."
];

const LOADING_MESSAGES_EXAM = [
  "رسم العقد الديداكتيكي للامتحان وموازنة عناصر الفرض وتوزيع سلم التنقيط...",
  "تأليف أسئلة موضوعية ومغلقة تغطي بدقة المكتسبات المعرفية المستهدفة...",
  "ابتكار وضعية تقييمية إدماجية دالة ومستمدة من المحيط اليومي المعيش للمتعلم...",
  "تحبير شبكة التصحيح التفصيلية وعناصر الإجابة لمساعدة الأستاذ في التقويم العادل..."
];

const LOADING_MESSAGES_LESSON = [
  "تحليل الكفايات وتحديد المقاصد المعرفية والمصطلحات الدقيقة للدرس التوجيهي...",
  "تنسيق هيكل الملخص وتدرج المحاور العلمية بسلاسة من البسيط إلى المركب...",
  "صياغة المخرجات المركزة مع تظليل القواعد المفتاحية ومكامن الانتباه الضرورية...",
  "بناء فقرات 'تذكر أن' التلخيصية البصرية الموجهة لتسهيل الحفظ الممنهج والتذكر..."
];

const LOADING_MESSAGES_MINDMAP = [
  "استخراج المفهوم المرجعي المحوري وتحديد القطب المعرفي المحرك...",
  "تأصيل الروابط والعلاقات السببية مع الدروس السابقة لتشكيل شجيرة بيداغوجية متينة...",
  "تنضيد إحداثيات الخلايا وتنسيق تفرعات الـ JSON التفاعلية لاستجابة مرنة...",
  "صقل سمات العرض البصري الراديالي وتعيين خطوط الربط والأيقونات الموضحة..."
];

interface DashboardProps {
  onSaveResource: (item: Omit<SavedItem, 'id' | 'isFavorite' | 'createdAt'>) => void;
  savedItems: SavedItem[];
  preselectedService?: string | null;
}

export default function Dashboard({ onSaveResource, savedItems, preselectedService }: DashboardProps) {
  // Current settings
  const [activeTab, setActiveTab] = useState<ContentType>('jadada');
  const [selectedSchool, setSelectedSchool] = useState<SchoolType | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<Level>('3');
  const [selectedSubject, setSelectedSubject] = useState<Subject>('arabic');
  const [lessonTitle, setLessonTitle] = useState('');
  
  // Generating state
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [errorDetails, setErrorDetails] = useState<{
    message: string;
    cause: string;
    actions: string[];
    type: 'validation' | 'network' | 'quota' | 'server' | 'auth' | 'general';
  } | null>(null);
  const [generatedOutput, setGeneratedOutput] = useState<string>('');
  const [parsedMindMap, setParsedMindMap] = useState<MindMapNode | null>(null);

  // Copy-saved notification signals
  const [copySuccess, setCopySuccess] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Mindmap Template Choice state ('tariq' | 'french' | 'general')
  const [selectedMindmapTemplate, setSelectedMindmapTemplate] = useState<'tariq' | 'french' | 'general'>('tariq');

  // Keep the selectedMindmapTemplate in sync with chosen school/subject as a premium default
  useEffect(() => {
    if (selectedSubject === 'french') {
      setSelectedMindmapTemplate('french');
    } else if (selectedSchool === 'pioneer') {
      setSelectedMindmapTemplate('tariq');
    } else if (selectedSchool === 'normal') {
      setSelectedMindmapTemplate('general');
    }
  }, [selectedSchool, selectedSubject]);

  // Dynamic Loading Message States
  const [loadingStep, setLoadingStep] = useState(0);

  // Cycle through encouraging pedagogical steps every 3.2 seconds
  useEffect(() => {
    if (!isGenerating) {
      setLoadingStep(0);
      return;
    }
    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev + 1) % 4);
    }, 3200);
    return () => clearInterval(interval);
  }, [isGenerating]);

  // Retrieve loading text based on selected service tab and current active step
  const getLoadingStageText = () => {
    let list = LOADING_MESSAGES_LESSON;
    if (activeTab === 'jadada') list = LOADING_MESSAGES_JADADA;
    else if (activeTab === 'exercises') list = LOADING_MESSAGES_EXERCISES;
    else if (activeTab === 'exam') list = LOADING_MESSAGES_EXAM;
    else if (activeTab === 'lesson') list = LOADING_MESSAGES_LESSON;
    else if (activeTab === 'mindmap') list = LOADING_MESSAGES_MINDMAP;
    return list[loadingStep] || list[0];
  };

  // High-fidelity dynamic skeleton structure according to activeTab
  const renderSkeletonLoader = () => {
    if (activeTab === 'jadada') {
      return (
        <div className="space-y-4 w-full animate-pulse text-right" dir="rtl">
          {/* Card header */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-slate-50 p-2.5 rounded-xl border border-slate-100/80 flex flex-col gap-1.5">
                <div className="h-2.5 w-1/3 bg-slate-200 rounded"></div>
                <div className="h-3.5 w-3/4 bg-gold-200/50 rounded"></div>
              </div>
            ))}
          </div>
          {/* Main Table skeleton */}
          <div className="border border-slate-150 rounded-xl overflow-hidden bg-white shadow-xs">
            <div className="bg-slate-50 p-3 border-b border-gray-100 grid grid-cols-3 gap-2">
              <div className="h-3 bg-slate-300 rounded w-1/2"></div>
              <div className="h-3 bg-slate-300 rounded w-2/3"></div>
              <div className="h-3 bg-slate-300 rounded w-1/2"></div>
            </div>
            <div className="p-4 space-y-4 divide-y divide-slate-100">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="pt-4 first:pt-0 grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <div className="h-3.5 bg-gold-200/30 rounded w-4/5"></div>
                    <div className="h-2.5 bg-slate-200 rounded w-1/2"></div>
                  </div>
                  <div className="space-y-1.5 col-span-2">
                    <div className="h-2.5 bg-slate-200 rounded w-full"></div>
                    <div className="h-2.5 bg-slate-200 rounded w-11/12"></div>
                    <div className="h-2.5 bg-slate-150 rounded w-4/5"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 'exercises') {
      return (
        <div className="space-y-4 w-full animate-pulse text-right" dir="rtl">
          <div className="h-4.5 bg-slate-200 rounded w-1/4 mb-4"></div>
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white border border-slate-100 p-4 rounded-xl shadow-xs space-y-3">
              <div className="flex justify-between items-center">
                <div className="h-4 bg-gold-200/40 rounded w-1/3"></div>
                <div className="h-3 bg-slate-100 rounded w-10"></div>
              </div>
              <div className="space-y-2">
                <div className="h-2.5 bg-slate-200 rounded w-11/12"></div>
                <div className="h-2.5 bg-slate-200 rounded w-full"></div>
                <div className="h-2.5 bg-slate-150 rounded w-2/3"></div>
              </div>
              <div className="flex gap-2 pt-2">
                <div className="h-5 bg-slate-100 rounded-md w-14"></div>
                <div className="h-5 bg-slate-100 rounded-md w-14"></div>
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (activeTab === 'exam') {
      return (
        <div className="space-y-4 w-full animate-pulse text-right border border-dashed border-slate-200 p-4 rounded-2xl bg-slate-50/20" dir="rtl">
          {/* Academic Header Mockup */}
          <div className="flex justify-between items-start border-b border-slate-200 pb-4">
            <div className="space-y-2 text-right">
              <div className="h-3 bg-slate-200 rounded w-24"></div>
              <div className="h-2.5 bg-slate-150 rounded w-20"></div>
            </div>
            <div className="h-8 w-8 bg-gold-100/30 rounded-full border border-gold-200/50"></div>
            <div className="space-y-2 text-left">
              <div className="h-3.5 bg-slate-300 rounded-md w-12"></div>
              <div className="h-3 bg-slate-200 rounded w-16"></div>
            </div>
          </div>
          {/* Exam Questions mockup */}
          <div className="space-y-5 pt-2">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-4.5 bg-gold-150/40 rounded w-12"></div>
                  <div className="h-4 bg-slate-300 rounded w-1/2"></div>
                </div>
                <div className="space-y-2 pr-1">
                  <div className="h-2.5 bg-slate-200 rounded w-11/12 font-bold"></div>
                  <div className="h-2.5 bg-slate-200 rounded w-4/5"></div>
                  {/* Dashed lines for writing */}
                  <div className="border-b border-dashed border-slate-300 h-2.5 w-full opacity-50"></div>
                  <div className="border-b border-dashed border-slate-300 h-2.5 w-full opacity-50"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeTab === 'lesson') {
      return (
        <div className="space-y-4 w-full animate-pulse text-right" dir="rtl">
          {/* Page title placeholder */}
          <div className="h-5.5 bg-slate-300 rounded-md w-1/3 mb-5"></div>
          
          <div className="space-y-3">
            <div className="h-4 bg-slate-200 rounded w-1/4"></div>
            <div className="h-2.5 bg-slate-200 rounded w-11/12"></div>
            <div className="h-2.5 bg-slate-200 rounded w-full"></div>
            <div className="h-2.5 bg-slate-150 rounded w-5/6"></div>
          </div>

          {/* Aesthetic summary/quote box */}
          <div className="bg-gold-50/40 border-r-4 border-gold-400/70 p-4 rounded-l-xl space-y-2">
            <div className="h-3.5 bg-gold-200/40 rounded w-1/5"></div>
            <div className="h-2.5 bg-slate-200 rounded w-11/12"></div>
            <div className="h-2.5 bg-slate-200 rounded w-3/4"></div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="h-4 bg-slate-200 rounded w-1/3"></div>
            <div className="h-2.5 bg-slate-200 rounded w-full"></div>
          </div>
        </div>
      );
    }

    if (activeTab === 'mindmap') {
      return (
        <div className="flex-1 min-h-[280px] flex items-center justify-center relative overflow-hidden animate-pulse">
          {/* Central concept hub node */}
          <div className="absolute h-16 w-16 bg-gold-50 border-2 border-gold-300 rounded-full flex items-center justify-center shadow-md shadow-gold-50 z-10 flex-col gap-1 pr-1.5 pl-1">
            <div className="h-1.5 bg-gold-300 rounded w-8"></div>
            <div className="h-1 bg-gold-250 rounded w-5"></div>
          </div>

          {/* Assembly connections */}
          <svg className="absolute w-full h-full inset-0 pointer-events-none opacity-30">
            <line x1="50%" y1="50%" x2="25%" y2="25%" stroke="#b89b30" strokeWidth="2" strokeDasharray="4 3" />
            <line x1="50%" y1="50%" x2="75%" y2="25%" stroke="#b89b30" strokeWidth="2" strokeDasharray="4 3" />
            <line x1="50%" y1="50%" x2="25%" y2="75%" stroke="#b89b30" strokeWidth="2" strokeDasharray="4 3" />
            <line x1="50%" y1="50%" x2="75%" y2="75%" stroke="#b89b30" strokeWidth="2" strokeDasharray="4 3" />
          </svg>

          {/* Leaf nodes placement coordinates */}
          <div className="absolute top-[18%] left-[10%] p-2 bg-slate-50 border border-slate-100 rounded-xl w-20">
            <div className="h-1.5 bg-slate-300 rounded w-3/4 mb-1"></div>
            <div className="h-1 bg-slate-200 rounded w-1/2"></div>
          </div>
          <div className="absolute top-[18%] right-[10%] p-2 bg-slate-50 border border-slate-100 rounded-xl w-20">
            <div className="h-1.5 bg-slate-300 rounded w-3/4 mb-1"></div>
            <div className="h-1 bg-slate-200 rounded w-1/2"></div>
          </div>
          <div className="absolute bottom-[18%] left-[10%] p-2 bg-slate-50 border border-slate-100 rounded-xl w-20">
            <div className="h-1.5 bg-slate-300 rounded w-3/4 mb-1"></div>
            <div className="h-1 bg-slate-200 rounded w-1/2"></div>
          </div>
          <div className="absolute bottom-[18%] right-[10%] p-2 bg-slate-50 border border-slate-100 rounded-xl w-20">
            <div className="h-1.5 bg-slate-300 rounded w-3/4 mb-1"></div>
            <div className="h-1 bg-slate-200 rounded w-1/2"></div>
          </div>
        </div>
      );
    }

    return null;
  };

  // Auto handle service redirects from cards
  useEffect(() => {
    if (preselectedService) {
      setActiveTab(preselectedService as ContentType);
    }
  }, [preselectedService]);

  const tabsConfig = [
    { id: 'jadada', text: 'جذاذة تربوية', icon: FileSpreadsheet, color: 'text-gold-550' },
    { id: 'exercises', text: 'تمارين داعمة', icon: LayoutGrid, color: 'text-gold-550' },
    { id: 'exam', text: 'فروض واختبارات', icon: FileText, color: 'text-gold-550' },
    { id: 'lesson', text: 'تلخيص درس', icon: BookOpen, color: 'text-gold-550' },
    { id: 'mindmap', text: 'خطاطة مفاهيمية', icon: Network, color: 'text-gold-550' },
  ];

  // Map JSON from returned markdown block for mindmap
  const parseMindMapJson = (text: string): MindMapNode | null => {
    try {
      const blockMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
      if (blockMatch && blockMatch[1]) {
        return JSON.parse(blockMatch[1].trim());
      }
      const braceMatch = text.match(/\{[\s\S]*\}/);
      if (braceMatch) {
        return JSON.parse(braceMatch[0].trim());
      }
    } catch (e) {
      console.error('Failed to parse node configuration JSON:', e);
    }
    return null;
  };

  // Click handler to auto-fill configurations from suggestion cards
  const applySuggestion = (sug: typeof SMART_SUGGESTIONS[0]) => {
    setSelectedLevel(sug.level);
    setSelectedSubject(sug.subject);
    setActiveTab(sug.type);
    setLessonTitle(sug.title);
    setErrorDetails(null);
    setErrorMsg('');
    if (!selectedSchool) {
      setSelectedSchool('pioneer');
    }
    
    // Smooth scroll back to form
    const container = document.getElementById('dashboard-app-section');
    if (container) {
      container.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Connects with the Express backend
  const handleGenerateAIResource = async () => {
    if (!selectedSchool) {
      setErrorDetails({
        message: 'يرجى اختيار نموذج المؤسسة التعليمية أولاً.',
        cause: 'لم يتم تحديد نوع المؤسسة (مؤسسة الريادة أو مؤسسة عادية) لتوجيه نموذج التحضير والدعم الديداكتيكي المناسب.',
        actions: [
          'يرجى تحديد النموذج من قسم "نموذج المؤسسة التعليمية" في الجزء العلوي الأيمن من اللوحة.',
          'اختيار "مؤسسة الريادة" سيعتمد صياغة التدريس الصريح والبطاقات ومقاربة TaRL الحديثة.',
          'اختيار "مؤسسة عادية" سيعتمد برامج وتوجيهات المنهاج القياسي السنوي.'
        ],
        type: 'validation'
      });
      setErrorMsg('فضلاً، يرجى اختيار نموذج المؤسسة التعليمية أولاً لتحديد نظام المسار والدعم الديداكتيكي الملائم.');
      return;
    }
    if (!lessonTitle.trim()) {
      setErrorDetails({
        message: 'يرجى كتابة عنوان تفصيلي للدرس والمستهدف التعلمي.',
        cause: 'حقل العنوان فارغ تماماً، ومن الضروري تحديد موضوع الدرس بدقة لصياغة سيناريو بيداغوجي ملائم ومكتمل الأبعاد.',
        actions: [
          'يرجى كتابة عنوان تفصيلي واضح في مدخل العنوان (مثال: "تقديم التقنية الاعتيادية للجمع" أو "التبخر والتكاثف").',
          'يمكنك نقر إحدى التوصيات الجاهزة في أسفل الصفحة لتعبئة الفراغ التلقائي بنقرة واحدة والتوليد الفوري.'
        ],
        type: 'validation'
      });
      setErrorMsg('فضلاً، يرجى كتابة عنوان تفصيلي للدرس والمستهدف التعلمي أولاً.');
      return;
    }

    setIsGenerating(true);
    setErrorMsg('');
    setErrorDetails(null);
    setGeneratedOutput('');
    setParsedMindMap(null);
    setSaveSuccess(false);

    let endpoint = '/api/generate-jadada';
    if (activeTab === 'exercises') endpoint = '/api/generate-exercises';
    else if (activeTab === 'exam') endpoint = '/api/generate-exam';
    else if (activeTab === 'lesson') endpoint = '/api/generate-lesson';
    else if (activeTab === 'mindmap') endpoint = '/api/generate-mindmap';

    let response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: lessonTitle,
          subject: selectedSubject,
          level: selectedLevel,
          schoolType: selectedSchool,
          template: selectedMindmapTemplate
        })
      });
    } catch (netErr: any) {
      console.error("AI Network Failure:", netErr);
      setErrorDetails({
        message: 'فشل الاتصال بالخادم الخلفي أو عطل بالشبكة المحلية.',
        cause: 'يتعذر الوصول إلى خادم معالجة الذكاء الاصطناعي حالياً. يرجع ذلك عادةً لانقطاع اتصال الإنترنت لديك، أو حظر المتصفح للطلب، أو توقف مؤقت لمنصة الخادم.',
        actions: [
          'تحقق من سلامة اتصال جهازك بشبكة الواي فاي أو خلية البيانات ثم قم بتحديث الصفحة.',
          'إذا كنت تعمل بنظام محلي، يرجى التأكد من تشغيل خادم التطوير (dev server) وعدم توقفه.',
          'انتظر لبضع ثوانٍ ثم أعد الضغط على زر التوليد مجدداً.'
        ],
        type: 'network'
      });
      setErrorMsg('عطل في الشبكة المحلية أو تعذر العثور على خادم التوليد.');
      setIsGenerating(false);
      return;
    }

    try {
      const data = await response.json();
      if (response.ok && data.result) {
        setGeneratedOutput(data.result);
        setErrorMsg('');
        setErrorDetails(null);
        
        if (activeTab === 'mindmap') {
          const nodes = parseMindMapJson(data.result);
          if (nodes) {
            setParsedMindMap(nodes);
          } else {
            // Setup robust default node tree based on selected template so canvas always draws
            if (selectedMindmapTemplate === 'tariq') {
              setParsedMindMap({
                id: 'root',
                label: lessonTitle,
                description: 'برنامج الدعم طارق - السنة الدراسية 2025/2026',
                children: [
                  { id: 'obj', label: 'الأهداف (Objectives)', description: 'تثبيت المفاهيم والتعلمات الأساس' },
                  { id: 'opening', label: 'افتتاح الحصة', description: 'تهيئة الأذهان وبناء رغبة التعلم' },
                  { id: 'routine', label: 'نشاط اعتيادي (Routine)', description: 'تنشيط الطلاقة والدقة الذهنية' },
                  { id: 'main', label: 'النشاط الرئيسي', description: 'النمذجة والممارسة الموجهة والمستقلة' },
                  { id: 'game', label: 'نشاط اللعبة', description: 'اللعب التربوي في مجموعات صغيرة' },
                  { id: 'closing', label: 'اختتام الحصة (Closing)', description: 'تقييم تحصيلي ودعم فوري بالتكامل' }
                ]
              });
            } else if (selectedMindmapTemplate === 'french') {
              setParsedMindMap({
                id: 'root',
                label: lessonTitle,
                description: 'Carte Mentale [Français] - Maroc',
                children: [
                  { id: 'obj', label: 'Objectifs de la Séance', description: 'Compétences de communication cibles' },
                  { id: 'act1', label: 'Activité 1 : Découverte', description: 'Observation active et décodage' },
                  { id: 'act2', label: 'Activité 2 : Structuration', description: 'Savoir-faire et conceptualisation' },
                  { id: 'act3', label: 'Activité 3 : Consolidation', description: 'Jeux de rôle et intégration linguistique' },
                  { id: 'bilan', label: 'Bilan & Remédiation', description: 'Régulation immédiate des erreurs' }
                ]
              });
            } else {
              setParsedMindMap({
                id: 'root',
                label: lessonTitle,
                description: 'الخطاطة المنهجية العامة للدرس',
                children: [
                  { id: 'obj', label: 'الأهداف التربوية', description: 'القدرات الإجرائية والكفايات المستهدفة' },
                  { id: 'routine', label: '1 - نشاط اعتيادي', description: 'الطلاقة والكلمات البصرية' },
                  { id: 'vocab', label: '2 - التملّك والمعجم', description: 'خريطة المفردات وبناء المعنى' },
                  { id: 'listening', label: '3 - استماع وتحدث', description: 'مهارات التحدث والتوقع الصفا' },
                  { id: 'reading', label: '4 - القراءة والفهم', description: 'القراءة الفردية والتحليل العام' },
                  { id: 'closing', label: '5 - اختتام الحصة', description: 'تطبيق منزلي وتقويم نهائي داعم' }
                ]
              });
            }
          }
        }
      } else {
        const status = response.status;
        let errorTitle = 'تعذر صياغة الرأي الديداكتيكي بنجاح.';
        let errorCause = data.message || 'أرجع نظام المعالجة استجابة خاطئة أو فارغة أثناء قراءة طلبك.';
        let errorActions: string[] = [];
        let errorType: 'quota' | 'server' | 'auth' | 'general' = 'general';

        if (status === 429) {
          errorTitle = 'تجاوز للحد الأقصى المسموح به للطلبات (Gemini API Limit).';
          errorCause = 'لقد بلغت الحد الأقصى الآمن لقناة توليد Gemini، أو انتهى رصيد حساب Google AI Studio المربوط حالياً.';
          errorActions = [
            'الرجاء الانتظار دقيقة كاملة قبل نقر زر التوليد للسماح بإعادة تهيئة معدل الطلبات.',
            'تجنب التوليد السريع المتوالي لعدة مستندات في نفس اللحظة.',
            'تحقق من صلاحية مفتاح GEMINI_API_KEY المسجل في ملف الإعدادات البيئية الخاص بك.'
          ];
          errorType = 'quota';
        } else if (status === 401 || status === 403) {
          errorTitle = 'مفتاح الوصول (Gemini API Key) غير صالح أو مفقود.';
          errorCause = 'تفتقد المنصة الخلفية لمفتاح تصريح التشغيل السليم للذكاء الاصطناعي، أو أن المفتاح المسجل غير مرخص له بالوصول للنماذج الحالية.';
          errorActions = [
            'تأكد من إدراج المتغير GEMINI_API_KEY داخل ملف متغيرات البيئة .env بالخادم الخلفي.',
            'تحقق من نسخ المفتاح كاملاً دون أي نقائص أو فراغات طرفية من وحدة تحكم Google AI Studio.',
            'أعد تشغيل التطوير من خلال الخادم لتشغيل الإعدادات المحدثة.'
          ];
          errorType = 'auth';
        } else if (status >= 500) {
          errorTitle = 'خطأ داخلي مباغت في الخادم المضيف (Internal Error).';
          errorCause = `عجز الخادم عن المضي قدماً في الاستجابة الفعالة لطلبك (كود الخطأ: ${status}). تفاصيل الرد: ${data.message || 'استثناء داخلي بالتطبيق خلف الكواليس'}.`;
          errorActions = [
            'تبسيط صياغة عنوان الدرس في الخيار الجانبي وتفادي الرموز الخاصة المفرطة لتجنب تصفية محتوى السلامة.',
            'تأكد من خلو ملفات المعالجة بالخلفية لـ server.ts من أي أخطاء تمنع الخادم من الاستجابة السليمة.',
            'قم بإلقاء نظرة على سجل الكونسول الخاص بالخادم لمعاينة تفاصيل ترايس الاستثناء.'
          ];
          errorType = 'server';
        } else {
          errorActions = [
            'تأكد من بقاء الخادم قيد العمل ومن تعيين نموذج المؤسسة بشكل دقيق.',
            'حاول تغيير المادة أو تبسيط العنوان والمحاولة مجدداً.',
            'أعد تنشيط اتصال المتصفح والمحاولة بعد فترة وجيزة.'
          ];
        }

        setErrorDetails({
          message: errorTitle,
          cause: errorCause,
          actions: errorActions,
          type: errorType
        });
        setErrorMsg(data.message || 'فشلت عملية التوليد.');
      }
    } catch (err: any) {
      console.error("AI Generation error:", err);
      setErrorDetails({
        message: 'حدث خطأ غير متوقع أثناء معالجة بيانات الرد.',
        cause: err.message || 'واجه التطبيق استثناء غير متوقع أثناء فك تشفير وتنسيق رد الذكاء الاصطناعي، أو فشلت هيكلة شجرة مصفوفة الخطاطة الذهنية.',
        actions: [
          'أعد تحميل الصفحة لإفراغ الذاكرة العشوائية للمتصفح ومسح الذاكرة الموقتة المتخلفة.',
          'تأكد من صياغة عنوان درس لا يخالف سياسات الأمان أو يسبب ردود فعل مشوهة من الموديل.',
          'الرجوع للمكتبة التلقائية كمرجع بديل في حال استمرار التراكم وتكرار التوقف.'
        ],
        type: 'general'
      });
      setErrorMsg(err.message || 'عذراً، واجهنا صعوبة في صياغة المحتوى بالذكاء الاصطناعي. يرجى مراجعة التهيئة أو الاتصال بالخادم.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Helper utility to export as structured Microsoft Word document
  const handleDownloadWord = () => {
    if (!generatedOutput) return;

    // Build rich styled Word document envelope via basic Word HTML
    const content = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8">
        <title>${lessonTitle}</title>
        <style>
          body { font-family: 'Arial', sans-serif; direction: rtl; text-align: right; line-height: 1.6; }
          h2 { color: #ab7310; border-bottom: 2px solid #c99318; padding-bottom: 8px; }
          h3 { color: #88530e; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          th, td { border: 1px solid #cbd5e1; padding: 10px; text-align: right; }
          th { background-color: #f1f5f9; }
          ul, ol { padding-right: 20px; }
        </style>
      </head>
      <body>
        <div style="text-align: center; border-bottom: 4px solid #c99318; padding-bottom: 12px; margin-bottom: 25px;">
          <h1 style="color: #ab7310; margin-bottom: 5px;">المعلم الآلي - المستند التربوي</h1>
          <p style="color: #64748b; font-size: 14px;">مستخرج ديداكتيكي متوافق مع المنهاج المغربي المحدث</p>
        </div>
        <div>
          ${convertMarkdownToHtml(generatedOutput)}
        </div>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + content], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `المعلم_الآلي_${lessonTitle.replace(/\s+/g, '_')}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Print optimized view which lets teacher save as PDF in premium styles
  const handlePrintPDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html dir="rtl" lg="ar">
      <head>
        <title>المعلم الآلي - ${lessonTitle}</title>
        <meta charset="utf-8">
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap" rel="stylesheet">
        <style>
          body { font-family: 'Cairo', Arial, sans-serif; direction: rtl; padding: 40px; color: #1e293b; background-color: #fff; line-height: 1.8; }
          .header { text-align: center; border-bottom: 5px double #ab7310; padding-bottom: 15px; margin-bottom: 30px; }
          .header h1 { font-size: 26px; color: #ab7310; margin: 0; font-weight: 700; }
          .header p { color: #64748b; margin: 5px 0 0 0; font-size: 13px; }
          h2 { color: #ab7310; border-right: 4px solid #c99318; padding-right: 12px; margin-top: 30px; font-size: 20px; font-weight: 700; }
          h3 { color: #88530e; margin-top: 25px; font-size: 16px; font-weight: 600; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; margin-bottom: 25px; }
          th, td { border: 1px solid #cbd5e1; padding: 12px; text-align: right; font-size: 12px; }
          th { background-color: #f8fafc; color: #ab7310; font-weight: bold; }
          ul, ol { padding-right: 25px; margin-bottom: 20px; }
          li { font-size: 13px; margin-bottom: 6px; }
          .footer { text-align: center; margin-top: 50px; border-t: 1px solid #e2e8f0; padding-top: 20px; font-size: 11px; color: #94a3b8; }
          @media print {
            body { padding: 20px; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="no-print" style="background:#f1f5f9; padding: 12px; border-radius: 10px; text-align:center; margin-bottom: 25px; font-weight:600; font-size:13px; color:#475569;">
          انقر على CTRL+P أو اختر حفظ بتنسيق PDF in نافذة الطبع لحفظ المستند كملف PDF منظم.
        </div>
        <div class="header">
          <h1>منصة المعلم الآلي للتعليم الابتدائي</h1>
          <p>مخرجات ديداكتيكية ذكية مطابقة للتوجيهات الوطنية والمقاربات الحديثة بالمغرب</p>
        </div>
        <div>
          ${convertMarkdownToHtml(generatedOutput)}
        </div>
        <div class="footer">
          المعلم الآلي 2026 • تم التوليد بنجاح لخدمة الأساتذة المغاربة والترقية بوعي التلميذ.
        </div>
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Helper utility to copy generated content text
  const handleCopyClipboard = () => {
    if (!generatedOutput) return;
    navigator.clipboard.writeText(generatedOutput);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  // Saves completed generation to historical cabinet
  const handleSaveToLibrary = () => {
    if (!generatedOutput) return;
    
    onSaveResource({
      title: lessonTitle,
      type: activeTab,
      schoolType: selectedSchool,
      level: selectedLevel,
      subject: selectedSubject,
      prompt: `إنشاء ${tabsConfig.find((t) => t.id === activeTab)?.text} لدرس ${lessonTitle}`,
      resultText: generatedOutput,
      mindMapData: parsedMindMap || undefined
    });

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const getActiveTabLabel = () => {
    return tabsConfig.find((tab) => tab.id === activeTab)?.text || '';
  };

  return (
    <div className="bg-[#f8fafc] text-right min-h-screen py-8 px-4 sm:px-6 lg:px-8 select-none" id="dashboard-app-section" dir="rtl">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Page Title & description Header */}
        <div>
          <h2 className="text-3xl font-extrabold text-[#111827] tracking-tight flex items-center gap-2">
            <Sparkles className="h-7 w-7 text-gold-500 animate-pulse" />
            لوحة الاستنساخ التربوي الذكي
          </h2>
          <p className="text-sm text-gray-500 mt-1.5 leading-relaxed max-w-2xl">
            حدد تفضيلات المادة، المستوى، الدرس، ونظام مدرستك، ودع الذكاء الاصطناعي المغربي يصيغ لك جذاذات رائدة وتمارين ممتازة فورا.
          </p>
        </div>

        {/* Modular Tabs category selection */}
        <div className="flex border-b border-gray-100 bg-white p-1 rounded-2xl shadow-sm overflow-x-auto scrollbar-none">
          {tabsConfig.map((tab) => {
            const TabIcon = tab.icon;
            const isTabActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as ContentType);
                  // Reset output if switching tabs
                  setGeneratedOutput('');
                  setParsedMindMap(null);
                  setErrorDetails(null);
                  setErrorMsg('');
                }}
                className={`flex-1 min-w-[130px] flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs font-black transition-all duration-200 cursor-pointer ${
                  isTabActive 
                    ? 'bg-black text-gold-400 border-2 border-gold-400 shadow-md scale-[1.02]' 
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <TabIcon className="h-4.5 w-4.5" />
                <span>{tab.text}</span>
              </button>
            );
          })}
        </div>

        {/* Workspace Form Configuration */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Controls Form Box (Right column / Span 1) */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm h-fit space-y-5">
            <div className="flex items-center gap-2 border-b border-gray-50 pb-3">
              <span className="text-sm font-extrabold text-gold-600">1. إعدادات المحتوى</span>
              <div className="h-1.5 w-1.5 bg-gold-500 rounded-full animate-ping"></div>
            </div>

            <div className="space-y-4 text-xs font-semibold text-gray-600">
              
              {/* Institution System standard (Pioneer vs Ordinary) */}
              <div>
                <label className="block text-gray-700 mb-1.5 font-bold">نموذج المؤسسة التعليمية</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setSelectedSchool('pioneer')}
                    className={`p-3 rounded-xl border-2 transition cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                      selectedSchool === 'pioneer'
                        ? 'border-gold-400 bg-gold-50 text-slate-900 font-bold'
                        : 'border-gray-100 hover:bg-gray-50 text-gray-500'
                    }`}
                  >
                    <School className="h-4.5 w-4.5 text-gold-600" />
                    <span>مؤسسة الريادة</span>
                  </button>
                  <button
                    onClick={() => setSelectedSchool('normal')}
                    className={`p-3 rounded-xl border-2 transition cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                      selectedSchool === 'normal'
                        ? 'border-indigo-500 bg-indigo-50/10 text-slate-900 font-bold'
                        : 'border-gray-100 hover:bg-gray-50 text-gray-500'
                    }`}
                  >
                    <Layers className="h-4.5 w-4.5 text-indigo-500" />
                    <span>مؤسسة عادية</span>
                  </button>
                </div>
                <p className="text-[10px] text-gray-400 mt-1 leading-snug font-medium">
                  {selectedSchool === 'pioneer' 
                    ? 'يركز تحضير مدارس الريادة على التدريس الصريح والبطاقات ومقاربة TaRL.' 
                    : selectedSchool === 'normal'
                    ? 'يعتمد على برامج وتوجيهات الكتاب السنوي القياسي لوزارة التربية.'
                    : 'فضلاً اختر نموذج المؤسسة أعلاه لفتح خيارات المواد والمستويات.'}
                </p>
              </div>

              <AnimatePresence mode="wait">
                {selectedSchool ? (
                  <motion.div
                    key="selections-panel"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-4 overflow-hidden"
                  >
                    {/* Subject Material Selection */}
                    <div>
                      <label className="block text-gray-700 mb-1.5 font-bold">المادة الدراسية</label>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {SUBJECTS_LIST.map((subj) => (
                          <button
                            key={subj.id}
                            onClick={() => setSelectedSubject(subj.id as Subject)}
                            className={`py-2 px-1 rounded-xl border-2 text-[11px] font-bold transition flex flex-col items-center justify-center gap-1 cursor-pointer ${
                              selectedSubject === subj.id
                                ? 'border-gold-400 bg-gold-50 text-slate-900'
                                : 'border-gray-100 hover:border-gray-200 text-gray-500 hover:text-gray-800 bg-white'
                            }`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${subj.color}`}></span>
                            <span>{subj.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Grade Level selection */}
                    <div>
                      <label className="block text-gray-700 mb-1.5 font-bold">المستوى الدراسي ابتدائي</label>
                      <div className="grid grid-cols-3 gap-2">
                        {LEVELS_LIST.map((level) => (
                          <button
                            key={level.id}
                            onClick={() => setSelectedLevel(level.id as Level)}
                            className={`py-2.5 rounded-xl border-2 text-[11px] font-bold transition cursor-pointer ${
                              selectedLevel === level.id
                                ? 'bg-[#111827] text-white border-[#111827] shadow'
                                : 'border-gray-100 hover:bg-gray-50 text-gray-600'
                            }`}
                          >
                            {level.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="selector-warning"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-4 bg-amber-50/50 border border-amber-200 text-amber-800 rounded-2xl text-center text-xs font-bold leading-normal flex flex-col items-center justify-center gap-1"
                  >
                    <span>⚠️ يرجى تحديد نموذج المؤسسة أولاً للتمكن من اختيار المادة وتحديد المستوى التعليمي.</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Lesson Title input */}
              <div>
                <label className="block text-gray-700 mb-1 font-bold">عنوان الدرس ومكوناته</label>
                <input
                  type="text"
                  placeholder="مثال: تقديم التقنية الاعتيادية للجمع"
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  className="w-full px-3 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-gold-300/30 text-xs font-semibold"
                />
              </div>

              {/* Mindmap Template Selection - Only visible when activeTab is mindmap */}
              {activeTab === 'mindmap' && (
                <div className="space-y-2 border-t border-gray-100 pt-3 text-right" dir="rtl">
                  <label className="block text-gray-700 font-bold mb-1">نموذج وهيكل الخطاطة الذهنية</label>
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => setSelectedMindmapTemplate('tariq')}
                      className={`text-right p-2.5 rounded-xl border-2 text-[11px] font-bold transition flex items-center justify-between gap-1.5 cursor-pointer w-full ${
                        selectedMindmapTemplate === 'tariq'
                          ? 'border-gold-500 bg-gold-50/50 text-slate-900 shadow-sm'
                          : 'border-gray-100 hover:border-gray-200 text-gray-500 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm">🎯</span>
                        <div className="flex flex-col text-right">
                          <span className="font-extrabold text-[11px] text-slate-800">برنامج الدعم طارق (المقاربة العلاجية)</span>
                          <span className="text-[9px] text-gray-400 mt-0.5 leading-normal">التدريب الموجه والتعلمات الأساس (6 عقد تربوية)</span>
                        </div>
                      </div>
                      {selectedMindmapTemplate === 'tariq' && <span className="text-[#3abdb1] font-black mr-auto leading-none">✓</span>}
                    </button>

                    <button
                      onClick={() => setSelectedMindmapTemplate('general')}
                      className={`text-right p-2.5 rounded-xl border-2 text-[11px] font-bold transition flex items-center justify-between gap-1.5 cursor-pointer w-full ${
                        selectedMindmapTemplate === 'general'
                          ? 'border-indigo-500 bg-indigo-50/20 text-slate-900 shadow-sm'
                          : 'border-gray-100 hover:border-gray-200 text-gray-500 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm">📚</span>
                        <div className="flex flex-col text-right">
                          <span className="font-extrabold text-[11px] text-slate-800">الخطاطة المنهجية العامة</span>
                          <span className="text-[9px] text-gray-400 mt-0.5 leading-normal">منهاج وزارة التربية الوطنية للتعليم العام (5 عقد)</span>
                        </div>
                      </div>
                      {selectedMindmapTemplate === 'general' && <span className="text-indigo-600 font-black mr-auto leading-none">✓</span>}
                    </button>

                    <button
                      onClick={() => setSelectedMindmapTemplate('french')}
                      className={`text-right p-2.5 rounded-xl border-2 text-[11px] font-bold transition flex items-center justify-between gap-1.5 cursor-pointer w-full ${
                        selectedMindmapTemplate === 'french'
                          ? 'border-emerald-500 bg-emerald-50/20 text-slate-900 shadow-sm'
                          : 'border-gray-100 hover:border-gray-200 text-gray-500 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm">🇫🇷</span>
                        <div className="flex flex-col text-right">
                          <span className="font-extrabold text-[11px] text-slate-800">Carte Mentale (Français Pro)</span>
                          <span className="text-[9px] text-gray-400 mt-0.5 leading-normal">Découverte, Structuration, Consolidation, Bilan (5 عقد)</span>
                        </div>
                      </div>
                      {selectedMindmapTemplate === 'french' && <span className="text-emerald-600 font-black mr-auto leading-none">✓</span>}
                    </button>
                  </div>
                </div>
              )}

              {/* Actionable Error alert banner right on the form if error occurs */}
              {errorDetails && (
                <div className="p-3 bg-red-50 border-r-4 border-red-500 text-red-900 rounded-xl space-y-1 text-xs animate-fadeIn text-right" dir="rtl">
                  <div className="flex items-center gap-1.5 font-bold text-red-950">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
                    <span>تنبيه: {errorDetails.message}</span>
                  </div>
                  <p className="text-[10px] text-red-700 leading-relaxed font-semibold">
                    يرجى تصحيح الخطأ. يمكنك الاطلاع على الأسباب التفصيلية والحلول الإرشادية والخطوات المقترحة داخل لوحة استعراض النتائج المعروضة على اليسار.
                  </p>
                </div>
              )}

              {/* AI generator Button */}
              <button
                onClick={handleGenerateAIResource}
                disabled={isGenerating}
                className="w-full py-3.5 bg-black text-gold-400 hover:bg-zinc-900 border-2 border-gold-400 disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-200 font-black text-xs rounded-xl shadow-md active:scale-95 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer pt-3"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin text-gold-400" />
                    جاري صياغة المحتوى الديداكتيكي...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4.5 w-4.5 animate-pulse text-gold-400" />
                    توليد بيداغوجي بالذكاء الاصطناعي
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Output displays Content results (Left column / Span 2) */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col min-h-[480px]">
            <div className="flex items-center justify-between border-b border-gray-50 pb-3.5 mb-5 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold text-gray-800">
                  لوحة استعراض النتائج: <span className="text-gold-600 font-extrabold">{getActiveTabLabel()}</span>
                </span>
                {generatedOutput && (
                  <span className="text-[10px] font-bold self-center bg-gold-50 text-gold-800 px-2 py-0.5 rounded-full border-2 border-gold-200">
                    جاهزة للقسم
                  </span>
                )}
              </div>

              {/* Actions panel only if output exists */}
              {generatedOutput && !isGenerating && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleCopyClipboard}
                    className="p-2 text-gray-500 hover:text-slate-900 bg-gray-50 hover:bg-gray-100 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition"
                    title="نسخ للقسم"
                  >
                    {copySuccess ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                    <span>{copySuccess ? 'تم النسخ!' : 'نسخ'}</span>
                  </button>
                  <button
                    onClick={handleDownloadWord}
                    className="p-2 text-gray-500 hover:text-indigo-800 bg-indigo-50/50 hover:bg-indigo-50 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition"
                    title="تصدير كـ Word"
                  >
                    <FileDown className="h-4 w-4 text-indigo-600" />
                    <span>تصدير Word</span>
                  </button>
                  <button
                    onClick={handlePrintPDF}
                    className="p-2 text-gray-500 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition"
                    title="طباعة وتحميل PDF"
                  >
                    <Eye className="h-4 w-4 text-emerald-600" />
                    <span>طباعة وترسيم</span>
                  </button>
                  <button
                    onClick={handleSaveToLibrary}
                    className="p-2 text-gray-500 hover:text-pink-600 bg-pink-50/50 hover:bg-pink-50 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition"
                    title="أضف إلى الأرشيف"
                  >
                    <Bookmark className={`h-4 w-4 ${saveSuccess ? 'text-pink-500 fill-current' : 'text-pink-600'}`} />
                    <span>{saveSuccess ? 'محفوظ!' : 'حفظ بالمكتبة'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Results Canvas Body area */}
            <div className="flex-1 flex flex-col h-full relative">
              {isGenerating ? (
                // SKELETON LOADING VIEW WITH ENCOURAGING MESSAGES
                <div className="flex-1 flex flex-col items-stretch text-center p-6 space-y-6 animate-fadeIn bg-slate-50/20 rounded-2xl border border-slate-100/50">
                  {/* High fidelity skeleton elements */}
                  <div className="flex-1 flex flex-col justify-start">
                    {renderSkeletonLoader()}
                  </div>

                  {/* Progressive loading card & rotating messages */}
                  <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl flex flex-col items-center space-y-3.5 shadow-xs max-w-xl mx-auto w-full">
                    {/* Animated central core indicators */}
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="h-9 w-9 border-2 border-gold-300/30 border-t-gold-500 rounded-full animate-spin"></div>
                        <Sparkles className="absolute inset-0 m-auto h-4.5 w-4.5 text-gold-500 animate-pulse" />
                      </div>
                      <span className="text-xs font-black text-slate-800 animate-pulse">
                        جاري صياغة المورد البيداغوجي بالذكاء الاصطناعي
                      </span>
                    </div>

                    {/* Step progress dots */}
                    <div className="flex items-center gap-2" dir="rtl">
                      {[1, 2, 3, 4].map((stepNum) => {
                        const isPastOrActive = stepNum - 1 <= loadingStep;
                        const isActive = stepNum - 1 === loadingStep;
                        return (
                          <div key={stepNum} className="flex items-center">
                            <div 
                              className={`h-5.5 w-5.5 rounded-full flex items-center justify-center font-bold text-[10px] transition-all duration-300 border-2 ${
                                isActive 
                                  ? 'bg-[#111827] text-gold-400 border-gold-400 scale-110 shadow-xs ring-2 ring-gold-100 animate-pulse' 
                                  : isPastOrActive
                                    ? 'bg-gold-50 text-gold-700 border-gold-300'
                                    : 'bg-white text-slate-300 border-slate-200'
                              }`}
                            >
                              {stepNum}
                            </div>
                            {stepNum < 4 && (
                              <div 
                                className={`w-6 h-0.5 transition-all duration-300 ${
                                  isPastOrActive ? 'bg-gold-300' : 'bg-slate-200'
                                }`}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Stage Title and subtitles */}
                    <div className="space-y-1.5 text-center">
                      <p className="text-xs font-bold text-gold-750 transition-all duration-300 h-5">
                        {getLoadingStageText()}
                      </p>
                      <p className="text-[10px] text-slate-450 leading-relaxed max-w-sm">
                        يرجى الانتظار قليلاً، نقوم بفرز المعينات وتنسيق الخطوات الديداكتيكية لتلائم المنهاج المحدث ومقاربات التنشيط بنجاح.
                      </p>
                    </div>
                  </div>
                </div>
              ) : errorDetails ? (
                // USER-FRIENDLY RICH DIAGNOSTIC ERROR VIEW
                <div className="flex-1 flex flex-col items-stretch text-right p-6 bg-red-50/10 border border-red-100 rounded-2xl space-y-5 animate-fadeIn select-text" dir="rtl">
                  <div className="flex items-start gap-3 border-b border-red-150 pb-4">
                    <div className="h-10 w-10 bg-red-50 text-red-600 rounded-xl flex items-center justify-center shrink-0 shadow-sm border border-red-200">
                      <AlertTriangle className="h-5.5 w-5.5 text-red-600 animate-bounce" />
                    </div>
                    <div className="space-y-1.5">
                      <h4 className="text-sm font-black text-red-950">
                        {errorDetails.message}
                      </h4>
                      <p className="text-[11px] text-red-700 font-bold">
                        طبيعة الإشكال: <span className="font-extrabold underline">{
                          errorDetails.type === 'validation' ? 'تحقق من دقة الخيارات والمدخلات' :
                          errorDetails.type === 'network' ? 'عائق في الشبكة المحلية أو خطوط الاتصال' :
                          errorDetails.type === 'quota' ? 'استيقاد الطلبات أو تجاوز حصة الموديل' :
                          errorDetails.type === 'auth' ? 'خلل في تراخيص ومفاتيح API المسجلة' :
                          errorDetails.type === 'server' ? 'خطأ برمجي من السيرفر المركزي' : 'مشكلة من جانب النموذج المضيف'
                        }</span>
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 bg-white/80 p-4 rounded-xl border border-red-100 shadow-sm text-xs select-text">
                    <span className="font-black text-red-950 block mb-1">🔍 السبب المفسر للخلل:</span>
                    <p className="text-slate-700 leading-relaxed font-semibold">
                      {errorDetails.cause}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <span className="font-black text-slate-800 text-xs block">🛠️ إجراءات عملية مقترحة للحل وتجاوز المشكل:</span>
                    <ul className="space-y-2.5">
                      {errorDetails.actions.map((act, index) => (
                        <li key={index} className="text-xs text-slate-700 flex items-start gap-2.5 leading-relaxed">
                          <span className="h-5 w-5 bg-amber-550/10 text-amber-900 rounded-full flex items-center justify-center shrink-0 text-[10px] font-black border border-amber-300">
                            {index + 1}
                          </span>
                          <span className="font-semibold select-text">{act}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-red-100/30 flex items-center gap-3 flex-wrap">
                    <button
                      onClick={handleGenerateAIResource}
                      className="px-5 py-2.5 bg-black hover:bg-zinc-900 text-gold-400 border border-gold-300 font-black text-xs rounded-xl shadow-md cursor-pointer transition flex items-center gap-2 active:scale-95 duration-150"
                    >
                      <RefreshCw className="h-4 w-4" />
                      <span>إعادة محاولة التوليد</span>
                    </button>
                    {errorDetails.type !== 'validation' && (
                      <span className="text-[10px] text-red-500 font-bold leading-normal">
                        💡 تلميح: يرجى التأكد من تشغيل السيرفر وثبات إعدادات API في لوحة الإعدادات.
                      </span>
                    )}
                  </div>
                </div>
              ) : generatedOutput ? (
                // CONTENT RENDER VIEW (Standard Markdown styled view vs MindMap Visualizer)
                <div className="space-y-6 flex-1 h-full">
                  
                  {/* If MindMap tab & JSON configuration has successfully parsed */}
                  {activeTab === 'mindmap' && parsedMindMap && (
                    <div className="mb-4">
                      <MindMapCanvas initialData={parsedMindMap} onSave={(d) => setParsedMindMap(d)} />
                    </div>
                  )}

                  {/* Complete rich markdown viewer */}
                  <ResponsiveMarkdownRenderer content={generatedOutput} />
                </div>
              ) : (
                // DEFAULT EMPTY STATE
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border border-dashed border-gold-300 bg-gold-50/15 rounded-2xl">
                  <div className="h-16 w-16 bg-gold-50 text-gold-600 rounded-full flex items-center justify-center border-2 border-gold-200 mb-5">
                    <FileSpreadsheet className="h-8 w-8" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-800">حقل صياغة المحتوى فارغ حالياً</h4>
                  <p className="text-xs text-gray-400 max-w-sm mt-1.5 leading-relaxed">
                    اختر الإعدادات المناسبة من القسم الجانبي الأيمن ثم اضغط على زر التوليد لتشغيل الذكاء الاصطناعي وبدء دمج وإعداد وتحضير ملفاتك.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Content recommendations (Apt instructions of Morocco sections) */}
        <div className="border-t border-gray-100 pt-10">
          <div className="flex items-center gap-1.5 mb-5 flex-wrap">
            <h3 className="text-lg font-extrabold text-gray-950 flex items-center gap-1">
              مكتبة المحتوى التربوي التلقائي
            </h3>
            <span className="text-[10px] font-bold bg-gold-50 text-gold-850 border border-gold-200 px-2 py-0.5 rounded-full">
              تلقائيات بضغطة واحدة
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SMART_SUGGESTIONS.map((sug) => {
              const matchedSub = SUBJECTS_LIST.find((item) => item.id === sug.subject);
              return (
                <div
                  key={sug.id}
                  onClick={() => applySuggestion(sug)}
                  className="bg-white border hover:border-gold-400 rounded-xl p-4 shadow-sm hover:shadow transition cursor-pointer flex flex-col justify-between group"
                >
                  <div className="space-y-2 text-right">
                    <div className="flex items-center justify-between flex-wrap gap-1">
                      <span className="text-[9px] bg-slate-50 text-gray-500 font-extrabold px-1.5 py-0.5 rounded border border-slate-100">
                        {LEVELS_LIST.find((l) => l.id === sug.level)?.name || sug.level}
                      </span>
                      <span className={`h-2 w-2 rounded-full ${matchedSub?.color || 'bg-gold-400'}`} title={matchedSub?.name}></span>
                    </div>
                    <h5 className="text-xs font-bold text-gray-900 group-hover:text-gold-700 transition line-clamp-2">
                      {sug.title}
                    </h5>
                    <p className="text-[10px] text-gray-400 leading-relaxed line-clamp-2">
                      {sug.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-2.5 border-t border-gray-50 flex items-center justify-between text-[10px] font-black text-gold-600 group-hover:text-gold-800">
                    <span>تحضير سريع للدرس</span>
                    <ChevronLeft className="h-3.5 w-3.5 mr-1 transition group-hover:-translate-x-1" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
