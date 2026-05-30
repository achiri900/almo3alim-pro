import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Send, X, Sparkles, User, HelpCircle, Loader2, RefreshCw } from 'lucide-react';
import { ChatMessage } from '../types';

interface AIChatProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  onClearChat: () => void;
}

export default function AIChat({ isOpen, onClose, messages, onSendMessage, onClearChat }: AIChatProps) {
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickQuestions = [
    'كيف أطبق مقاربة التدريس الصريح بالقسم؟',
    'أفكار عملية لتفادي تشتت انتباه الأطفال بالصف الأول؟',
    'ما هي استراتيجيات الدعم الفوري المعتمدة في مدرسة الريادة؟',
    'كيف أصيغ وضعية ديداكتيكية مشوقة لمادة النشاط العلمي؟'
  ];

  const handleSend = async (text: string) => {
    if (!text.trim() || isSending) return;
    setIsSending(true);
    setInputText('');
    try {
      await onSendMessage(text);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSending(false);
    }
  };

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 30, x: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 30, x: 10 }}
          transition={{ type: 'spring', damping: 25, stiffness: 220 }}
          className="fixed bottom-20 right-4 sm:right-6 w-[calc(100vw-32px)] sm:w-[420px] h-[550px] max-h-[calc(100vh-140px)] bg-white rounded-3xl border border-gray-200/80 shadow-2xl z-40 flex flex-col justify-between overflow-hidden font-sans"
          dir="rtl"
        >
          {/* Header */}
          <div className="bg-black text-white px-4 py-4 flex items-center justify-between border-b-2 border-gold-400 shadow-sm">
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 bg-gold-400 text-slate-900 rounded-xl flex items-center justify-center font-bold">
                <Sparkles className="h-5 w-5 text-black animate-pulse" />
              </div>
              <div className="flex flex-col text-right">
                <span className="text-xs font-bold text-gray-350">المرشد البيداغوجي الموجه</span>
                <span className="text-[13px] font-black text-gold-400 leading-tight">المساعد التربوي الذكي</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={onClearChat}
                className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition"
                title="مسح المحادثة"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
              <button
                onClick={onClose}
                className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition"
                title="إغلاق"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Chat Messages Body Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
            {messages.length === 0 ? (
              <div className="text-center py-6 space-y-4">
                <div className="h-12 w-12 bg-gold-50 text-gold-600 rounded-full flex items-center justify-center border border-gold-200 mx-auto">
                  <HelpCircle className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h5 className="text-sm font-bold text-gray-800">مرحباً بك أستاذنا الفاضل!</h5>
                  <p className="text-xs text-gray-450 leading-relaxed max-w-xs mx-auto">
                    أنا مساعدك البيداغوجي الموجه. اسألني عن مناهج التعليم الابتدائي بالمغرب، طرق التنشيط الصفي، تدبير المجموعات، أو خطط الدعم!
                  </p>
                </div>
                
                {/* Quick Questions bubbles */}
                <div className="space-y-2 text-right pt-2">
                  <span className="text-[10px] font-extrabold text-gold-700 tracking-wider block mb-2 uppercase">اقتراحات سريعة لطرح الأسئلة:</span>
                  <div className="flex flex-col gap-1.5">
                     {quickQuestions.map((q, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSend(q)}
                        className="w-full text-right p-2.5 bg-white hover:bg-gold-50/50 border border-gray-150 hover:border-gold-300 rounded-xl text-xs font-bold text-gray-650 hover:text-gold-900 transition shadow-sm cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg) => {
                  const isUser = msg.sender === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-3 max-w-[85%] ${
                        isUser ? 'mr-auto flex-row-reverse text-left' : 'ml-auto text-right'
                      }`}
                    >
                      {/* Avatar */}
                      <div
                        className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                          isUser ? 'bg-black text-white border border-gold-400 font-extrabold' : 'bg-gold-100 text-gold-700 font-extrabold border border-gold-300'
                        }`}
                      >
                        {isUser ? <User className="h-4 w-4 text-gold-400" /> : <Sparkles className="h-4 w-4" />}
                      </div>

                      {/* Speech Bubble */}
                      <div
                        className={`rounded-2xl p-3 text-xs leading-relaxed border ${
                          isUser
                            ? 'bg-zinc-950 text-white border-2 border-gold-400 font-medium'
                            : 'bg-white text-gray-700 border-gray-200/80 shadow-sm font-normal'
                        }`}
                      >
                        {/* Parse lists/newlines slightly */}
                        {msg.text.split('\n').map((para, i) => (
                          <p key={i} className={i > 0 ? 'mt-1.5' : ''}>
                            {para}
                          </p>
                        ))}
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            )}

            {/* Typing indicator spinner loader */}
            {isSending && (
              <div className="flex gap-3 max-w-[80%] ml-auto text-right">
                <div className="h-8 w-8 rounded-full bg-gold-50 text-gold-600 flex items-center justify-center">
                  <Loader2 className="h-4 w-4 animate-spin" />
                </div>
                <div className="bg-white rounded-2xl p-3 border border-gray-150 shadow-sm flex items-center gap-1.5 text-xs text-gray-400">
                  <span className="font-bold">يرجى الانتظار، يجري تحضير الرأي البيداغوجي...</span>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Keyboard text input field */}
          <div className="p-3 border-t border-gray-100 bg-white">
            <div className="flex gap-2 relative">
              <input
                type="text"
                placeholder="اصغ السؤال التربوي هنا..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSend(inputText);
                }}
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-gold-300/30 text-xs font-semibold"
              />
              <button
                onClick={() => handleSend(inputText)}
                disabled={!inputText.trim() || isSending}
                className="absolute left-1.5 top-1/2 -translate-y-1/2 h-9 w-9 bg-black text-gold-400 hover:bg-zinc-900 border border-gold-400 disabled:bg-gray-100 disabled:text-gray-400 rounded-lg flex items-center justify-center transition cursor-pointer"
              >
                <Send className="h-4 w-4 flip-horizontal text-gold-400" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
