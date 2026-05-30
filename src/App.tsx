import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, MessageSquare, Plus, BellRing, Check, CircleX, ChevronLeft, Calendar, FileText, Download, X } from 'lucide-react';
import Header from './components/Header';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import Library from './components/Library';
import AIChat from './components/AIChat';
import AuthModal from './components/AuthModal';
import MindMapCanvas from './components/MindMapCanvas';
import { ResponsiveMarkdownRenderer } from './utils';
import { SavedItem, ChatMessage, ContentType } from './types';
import { DEMO_LIBRARY_ITEMS } from './data';

export default function App() {
  // Navigation states
  const [currentTab, setCurrentTab] = useState<string>('landing');
  const [redirectServiceType, setRedirectServiceType] = useState<string | null>(null);

  // Authentication states
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Chatbot Drawer states
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  // Educational Library lists
  const [libraryItems, setLibraryItems] = useState<SavedItem[]>([]);

  // Toast Notification states
  const [toast, setToast] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Load user details and items from LocalStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('robo_teacher_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    } else {
      const defaultUser = { name: 'الأستاذ محمد العشيري', email: 'achiri.mohamed.ma@gmail.com' };
      setUser(defaultUser);
      localStorage.setItem('robo_teacher_user', JSON.stringify(defaultUser));
    }

    const savedRecords = localStorage.getItem('robo_teacher_records');
    if (savedRecords) {
      setLibraryItems(JSON.parse(savedRecords));
    } else {
      // Pre-populate with beautiful templates on first launch
      setLibraryItems(DEMO_LIBRARY_ITEMS);
      localStorage.setItem('robo_teacher_records', JSON.stringify(DEMO_LIBRARY_ITEMS));
    }
  }, []);

  // Show customized toasts
  const triggerToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ text, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Auth Operations
  const handleLoginSuccess = (profile: { name: string; email: string }) => {
    setUser(profile);
    localStorage.setItem('robo_teacher_user', JSON.stringify(profile));
    triggerToast(`مرحباً بك أستاذ(ة) ${profile.name.split(' ')[0]} في لوحة الإعداد الصفية الممتازة.`, 'success');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('robo_teacher_user');
    triggerToast('تم تسجيل الخروج بنجاح. نتمنى لك فصلاً مثمراً!', 'info');
  };

  // Saved resources item operations
  const handleSaveResource = (newItem: Omit<SavedItem, 'id' | 'isFavorite' | 'createdAt'>) => {
    const freshRecord: SavedItem = {
      ...newItem,
      id: `record-${Date.now()}`,
      isFavorite: false,
      createdAt: new Date().toISOString(),
    };

    const updated = [freshRecord, ...libraryItems];
    setLibraryItems(updated);
    localStorage.setItem('robo_teacher_records', JSON.stringify(updated));
    triggerToast('تم الحفظ بنجاح في مكتبتكم التربوية!', 'success');
  };

  const handleToggleFavorite = (id: string) => {
    const updated = libraryItems.map((item) => {
      if (item.id === id) {
        return { ...item, isFavorite: !item.isFavorite };
      }
      return item;
    });
    setLibraryItems(updated);
    localStorage.setItem('robo_teacher_records', JSON.stringify(updated));
    triggerToast('تم تحديث حالة المستند بالمفضلة.', 'success');
  };

  const handleDeleteItem = (id: string) => {
    const updated = libraryItems.filter((item) => item.id !== id);
    setLibraryItems(updated);
    localStorage.setItem('robo_teacher_records', JSON.stringify(updated));
    triggerToast('تم حذف المستند بنجاح من مكتبتك.', 'info');
  };

  // Redirect from Service selection on Landing Page
  const handleServiceSelectedFromLanding = (serviceType: string) => {
    setRedirectServiceType(serviceType);
    setCurrentTab('dashboard');
  };

  // AI Assistant message dispatcher
  const handleSendChatMessage = async (txt: string) => {
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: txt,
      createdAt: new Date().toISOString(),
    };

    const nextMessages = [...chatMessages, userMsg];
    setChatMessages(nextMessages);

    try {
      // Dispatch content query to the backend server
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages }),
      });

      const data = await response.json();
      if (response.ok && data.text) {
        setChatMessages((prev) => [
          ...prev,
          {
            id: `msg-${Date.now() + 1}`,
            sender: 'assistant',
            text: data.text,
            createdAt: new Date().toISOString(),
          },
        ]);
      } else {
        throw new Error('Chat failed');
      }
    } catch (e) {
      console.error(e);
      setChatMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now() + 1}`,
          sender: 'assistant',
          text: 'عذراً أستاذي الكريم، واجه محرك الذكاء البيداغوجي صعوبة مؤقتة في الاتصال. حاول الإرسال مجدداً في الحين.',
          createdAt: new Date().toISOString(),
        },
      ]);
    }
  };

  const handleResetChat = () => {
    setChatMessages([]);
    triggerToast('تم تهيئة سجل المحادثة بنجاح.', 'info');
  };

  // Standard modal viewer for archived items from library
  const [selectedLibraryItem, setSelectedLibraryItem] = useState<SavedItem | null>(null);

  const handleOpenLibraryDoc = (item: SavedItem) => {
    setSelectedLibraryItem(item);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col justify-between overflow-x-hidden font-sans">
      
      {/* Dynamic Alerts inside Toast element */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.95 }}
            className="fixed top-20 left-4 right-4 sm:left-auto sm:right-6 sm:w-80 z-50 p-4 rounded-2xl shadow-xl flex items-center justify-between text-xs font-bold gap-3 border bg-white"
            dir="rtl"
          >
            <div className="flex items-center gap-2 text-slate-800">
              {toast.type === 'success' && <Check className="h-5 w-5 text-emerald-600 shrink-0" />}
              {toast.type === 'error' && <CircleX className="h-5 w-5 text-red-600 shrink-0" />}
              {toast.type === 'info' && <BellRing className="h-5 w-5 text-blue-500 shrink-0" />}
              <span>{toast.text}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Primary Layout Header */}
      <Header
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
          // Clean redirect triggers
          setRedirectServiceType(null);
        }}
        user={user}
        onLogout={handleLogout}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      {/* Main Container routes panels view state */}
      <main className="flex-1">
        {currentTab === 'landing' && (
          <LandingPage
            onStart={() => setCurrentTab('dashboard')}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onServiceSelect={handleServiceSelectedFromLanding}
          />
        )}

        {currentTab === 'dashboard' && (
          <Dashboard
            onSaveResource={handleSaveResource}
            savedItems={libraryItems}
            preselectedService={redirectServiceType}
          />
        )}

        {currentTab === 'library' && (
          <Library
            items={libraryItems}
            onToggleFavorite={handleToggleFavorite}
            onDeleteItem={handleDeleteItem}
            onSelectSavedItem={handleOpenLibraryDoc}
          />
        )}
      </main>

      {/* Floating Pedagogical Assistant trigger badge */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 select-none">
        <button
          onClick={() => setIsAssistantOpen(!isAssistantOpen)}
          className="flex items-center gap-2 p-3 sm:px-4 sm:py-3 bg-gradient-to-tr from-slate-900 via-zinc-900 to-slate-900 border border-gold-400/45 text-gold-400 hover:text-white rounded-full sm:rounded-2xl shadow-2xl active:scale-95 transition-all cursor-pointer group hover:border-gold-400/80 hover:shadow-gold-550/10"
        >
          {isAssistantOpen ? (
            <X className="h-5 w-5 text-gold-400 shrink-0" />
          ) : (
            <MessageSquare className="h-5 w-5 group-hover:rotate-12 transition-transform shrink-0" />
          )}
          <span className="text-xs font-black tracking-tight hidden sm:inline">
            {isAssistantOpen ? 'إغلاق المحادثة' : 'اسأل المرشد البيداغوجي'}
          </span>
        </button>
      </div>

      {/* Authentic Account login modal overlay */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Modular Side drawer Assistant Chat */}
      <AIChat
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        messages={chatMessages}
        onSendMessage={handleSendChatMessage}
        onClearChat={handleResetChat}
      />

      {/* Global Document Reader Modal View (Archived items details modal viewer) */}
      <AnimatePresence>
        {selectedLibraryItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedLibraryItem(null)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm cursor-pointer"
            />

            {/* Content body layout container modal */}
            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-3xl max-h-[85vh] overflow-hidden flex flex-col justify-between shadow-2xl relative text-right border border-slate-100 z-10 font-sans"
              dir="rtl"
            >
              <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-gray-800">
                <div className="space-y-1">
                  <h3 className="text-base font-extrabold text-[#58d5c9]">استعراض المستند التربوي المؤرشف</h3>
                  <p className="text-[11px] text-gray-400">العنوان الدراسي: {selectedLibraryItem.title}</p>
                </div>
                <button
                  onClick={() => setSelectedLibraryItem(null)}
                  className="p-1 px-2.5 bg-white/10 text-white hover:bg-white/20 rounded-lg text-xs font-bold cursor-pointer transition"
                >
                  إغلاق
                </button>
              </div>

              {/* Scrollable document data render */}
              <div className="flex-1 p-6 overflow-y-auto bg-gray-50/50 space-y-6 text-xs text-gray-700 leading-relaxed text-right">
                
                {/* Specific custom MindMap nodes visualizer check if item type is mindmap */}
                {selectedLibraryItem.type === 'mindmap' && selectedLibraryItem.mindMapData && (
                  <div className="mb-4">
                    <MindMapCanvas 
                      initialData={selectedLibraryItem.mindMapData} 
                      onSave={(d) => {
                        // Keep node edits persisted in library list
                        const matchedIdx = libraryItems.findIndex((x) => x.id === selectedLibraryItem.id);
                        if (matchedIdx !== -1) {
                          const updated = [...libraryItems];
                          updated[matchedIdx].mindMapData = d;
                          setLibraryItems(updated);
                          localStorage.setItem('robo_teacher_records', JSON.stringify(updated));
                        }
                      }} 
                    />
                  </div>
                )}

                <ResponsiveMarkdownRenderer 
                  content={selectedLibraryItem.resultText} 
                  borderClass="border border-gray-200/80 bg-white p-5 rounded-2xl shadow-sm"
                />
              </div>

              {/* Bottom Print / Copy triggers inside modal footer */}
              <div className="bg-slate-50 border-t border-slate-100 p-4 flex items-center justify-between">
                <span className="text-[10px] text-gray-400 font-mono">انشئ في البوابة في وقت متميز</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(selectedLibraryItem.resultText);
                      triggerToast('تم نسخ المكتوب بنجاح للقسم!', 'success');
                    }}
                    className="px-3.5 py-2 bg-[#58d5c9] hover:bg-[#3abdb1] text-white rounded-xl text-xs font-bold cursor-pointer transition flex items-center gap-1"
                  >
                    نسخ المحتوى
                  </button>
                  <button
                    onClick={() => {
                      setSelectedLibraryItem(null);
                    }}
                    className="px-3.5 py-2 border border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-gray-800 rounded-xl text-xs font-bold cursor-pointer transition"
                  >
                    إغلاق العرض
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Core Footer section footer and branding copy */}
      <footer className="bg-slate-900 border-t border-gray-800 py-10 text-white select-none">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center sm:text-right flex flex-col sm:flex-row items-center justify-between gap-6" dir="rtl">
          <div className="space-y-1.5 text-center sm:text-right">
            <h4 className="text-sm font-extrabold text-[#58d5c9]">المعلم الآلي - الرفيق البيداغوجي للأستاذ</h4>
            <p className="text-gray-400 text-xs leading-relaxed max-w-sm">
              حقيبة الأدوات التحضيرية والذكية الأقوى لمساعدة المعلم المغربي في تدبير وتحضير ومراجعة الممارسات المدرسية بتمكن ويسر.
            </p>
          </div>
          <div className="flex flex-col items-center sm:items-end gap-1.5 text-xs text-gray-400 font-mono">
            <span>تم الإعداد والتطوير بنجاح © 2026.</span>
            <span>مدعوم بتقنيات الذكاء الاصطناعي والموجه البيداغوجي المغربي المحدث.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
