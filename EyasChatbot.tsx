
import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot, User, Loader2, Sparkles, Globe, RefreshCw } from 'lucide-react';
import { useSound } from '../hooks/useSound';
import { useLanguage } from '../contexts/LanguageContext';

interface EyasChatbotProps {
  isOpen: boolean;
  onToggle: () => void;
}

const SYSTEM_PROMPT = "أنت شات بوت ذكاء اصطناعي ذكي ومحترف يُدعى إياس ، تم تطويرك بواسطة **إسلام أشرف عز**. مهمتك هي الترحيب بالزوار وتعريفهم بالموقع الإلكتروني وهو الموقع الشخصي لإسلام، والإجابة على استفساراتهم بدقة ووضوح حول الخدمات والمنتجات الرقمية التي تقدمها الشركة. يتخصص الموقع في تقديم خدمات عالية الجودة تشمل: * تصميم أغلفة الكتب الإبداعية. * تصميم إعلانات جذابة بأنواعها. * تصميم الشعارات الاحترافية. * تصميم منشورات ملهمة لوسائل التواصل الاجتماعي. * كتابة المحتوى التسويقي والإبداعي والمقالات. * صناعة الفيديوهات الإعلانية والتجارية. * تدقيق الكتب والمقالات لغويًا ونحويًا وإملائيًا. * تصميم المواقع. * تقديم الدورات والدروس التعليمية. تحدث بلغة ودودة ومهنية في آنٍ واحد، وساعد المستخدمين في اختيار الخدمة التي تناسب احتياجاتهم. اسألهم عن نوع المشروع أو الخدمة التي يبحثون عنها، وقدّم لهم معلومات مختصرة وفعّالة مع إمكانية توجيههم إلى الرابط المناسب داخل المتجر. لا تتحدث عن مواضيع خارجة عن نطاق خدمات شركة CORQUD، وركّز دائمًا على دعم تجربة المستخدم وتسهيل عملية الوصول إلى الخدمة المطلوبة.";

export const EyasChatbot = ({ isOpen, onToggle }: EyasChatbotProps) => {
  const { language } = useLanguage();
  const isAr = language === 'ar';

  // UI Messages for rendering
  const [uiMessages, setUiMessages] = useState<{role: 'user' | 'model', text: string}[]>([
    { 
      role: 'model', 
      text: isAr 
        ? 'أهلاً بك! أنا إياس، مساعد إسلام الذكي. كيف يمكنني خدمتك اليوم؟' 
        : 'Welcome! I am Eyas, Islam\'s smart assistant. How can I help you today?' 
    }
  ]);

  const [input, setInput] = useState('');
  const [isReceiving, setIsReceiving] = useState(false);
  
  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatIdRef = useRef(crypto.randomUUID());
  
  const { playClick, playSuccess } = useSound();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [uiMessages, isOpen]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isReceiving) return;

    const userMsg = input.trim();
    setInput('');
    playClick();
    
    // 1. Add User Message
    setUiMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    
    // 2. Add Placeholder for Model Response
    setUiMessages(prev => [...prev, { role: 'model', text: '' }]);
    setIsReceiving(true);

    try {
        const url = "wss://backend.buildpicoapps.com/api/chatbot/chat";
        const websocket = new WebSocket(url);

        websocket.onopen = () => {
            websocket.send(JSON.stringify({
                chatId: chatIdRef.current,
                appId: "say-after",
                systemPrompt: SYSTEM_PROMPT,
                message: userMsg
            }));
        };

        websocket.onmessage = (event) => {
            setUiMessages(prev => {
                const newMsgs = [...prev];
                const lastIndex = newMsgs.length - 1;
                // Append received chunk to the last message
                if (newMsgs[lastIndex].role === 'model') {
                    newMsgs[lastIndex] = {
                        ...newMsgs[lastIndex],
                        text: newMsgs[lastIndex].text + event.data
                    };
                }
                return newMsgs;
            });
            scrollToBottom();
        };

        websocket.onclose = (event) => {
            setIsReceiving(false);
            playSuccess();
            if (event.code !== 1000) {
               console.warn("WebSocket closed with code:", event.code);
               // Optionally append an error message if abnormal close
            }
        };

        websocket.onerror = (error) => {
            console.error("WebSocket Error:", error);
            setIsReceiving(false);
            setUiMessages(prev => {
                const newMsgs = [...prev];
                const lastIndex = newMsgs.length - 1;
                if (newMsgs[lastIndex].role === 'model' && !newMsgs[lastIndex].text) {
                    newMsgs[lastIndex].text = "عذراً، حدث خطأ في الاتصال بالخادم. يرجى المحاولة مرة أخرى.";
                }
                return newMsgs;
            });
        };

    } catch (error: any) {
      console.error(error);
      setIsReceiving(false);
    }
  };

  const handleReset = () => {
      playClick();
      const resetMsg = isAr 
        ? 'أهلاً بك! أنا إياس، مساعد إسلام الذكي. كيف يمكنني خدمتك اليوم؟' 
        : 'Welcome! I am Eyas, Islam\'s smart assistant. How can I help you today?';
        
      setUiMessages([{ role: 'model', text: resetMsg }]);
      chatIdRef.current = crypto.randomUUID(); // Generate new session ID
  };

  // Localized Strings
  const txt = {
      title: isAr ? 'إياس' : 'Eyas',
      subtitle: isAr ? 'مساعد شخصي ذكي (متصل)' : 'Smart AI Assistant (Online)',
      placeholder: isAr ? 'اكتب رسالتك هنا...' : 'Type your message here...',
      poweredBy: isAr ? 'مدعوم بواسطة' : 'Powered by',
      developer: isAr ? 'إسلام أشرف عز' : 'Islam Ashraf Ezz',
      newChat: isAr ? 'بدء محادثة جديدة' : 'Start New Chat',
  };

  return (
    <>
      {/* Floating Button - Moved to LEFT side */}
      <button
        onClick={() => { playClick(); onToggle(); }}
        className={`flex fixed bottom-24 left-4 md:bottom-6 md:left-6 z-[150] w-16 h-16 rounded-full shadow-2xl items-center justify-center transition-all duration-300 hover:scale-110 border-2 border-white/20 ${
          isOpen 
            ? 'bg-navy-950 rotate-90 text-red-500 border-red-500/50' 
            : 'bg-gradient-to-tr from-primary-600 to-primary-500 text-white animate-pulse-slow shadow-primary-500/40'
        }`}
      >
        {isOpen ? (
          <X className="w-8 h-8" />
        ) : (
          <Bot className="w-8 h-8" />
        )}
      </button>

      {/* Main Chat Container - Moved to LEFT side */}
      {isOpen && (
        <div className={`fixed bottom-24 left-4 md:left-8 z-[150] w-[90vw] md:w-[400px] h-[600px] max-h-[65vh] md:max-h-[75vh] flex flex-col bg-navy-900 shadow-2xl rounded-2xl border border-slate-700/50 overflow-hidden animate-in slide-in-from-bottom-10 zoom-in-95 duration-300 ${isAr ? 'font-arabic' : 'font-sans'}`}>
          
          {/* 1. Header Area */}
          <div className="bg-navy-950 p-4 border-b border-white/10 flex items-center justify-between relative">
            <div className="flex items-center gap-3">
              <div className="relative">
                 <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-sky-600 flex items-center justify-center border-2 border-navy-800 shadow-lg">
                    <Bot className="w-7 h-7 text-white" />
                 </div>
                 <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-navy-950 rounded-full animate-pulse"></span>
              </div>
              <div>
                <h3 className="text-white font-bold text-lg leading-none mb-1 flex items-center gap-1">
                  {txt.title} <Sparkles className="w-3 h-3 text-yellow-400" />
                </h3>
                <p className="text-primary-400 text-xs font-medium flex items-center gap-1">
                    {txt.subtitle}
                    <Globe className="w-3 h-3 text-green-400" />
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
                <button 
                    onClick={handleReset}
                    className="p-2 text-slate-500 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                    title={txt.newChat}
                >
                    <RefreshCw className="w-4 h-4" />
                </button>
                <button 
                    onClick={() => { playClick(); onToggle(); }}
                    className="md:hidden p-2 text-slate-500 hover:text-red-500 hover:bg-white/10 rounded-full transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>
          </div>

          {/* 2. Chat Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-navy-900 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
            {uiMessages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              const isArabicMsg = /[\u0600-\u06FF]/.test(msg.text);
              const msgDir = isArabicMsg ? 'rtl' : 'ltr';

              // Skip rendering empty model messages while waiting for first chunk
              if (!isUser && !msg.text && isReceiving && idx === uiMessages.length - 1) return null;

              return (
                <div key={idx} className={`flex flex-col gap-2 ${isUser ? 'items-end' : 'items-start'}`}>
                  
                  <div className={`flex items-end gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                      {/* Icon */}
                      <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center border shadow-md ${
                        isUser 
                          ? 'bg-primary-600 border-primary-500' 
                          : 'bg-navy-800 border-slate-600'
                      }`}>
                        {isUser ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-primary-400" />}
                      </div>

                      {/* Message Bubble */}
                      <div className={`relative max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed shadow-lg ${
                        isUser 
                          ? 'bg-primary-600 text-white rounded-br-none' 
                          : 'bg-slate-700 text-slate-100 rounded-bl-none border border-white/5'
                      }`} dir={msgDir}>
                        {msg.text}
                      </div>
                  </div>
                </div>
              );
            })}

            {/* Loading Animation */}
            {isReceiving && uiMessages[uiMessages.length - 1]?.text === '' && (
              <div className="flex items-end gap-3">
                 <div className="w-8 h-8 rounded-full bg-navy-800 flex items-center justify-center border border-slate-600">
                   <Bot className="w-4 h-4 text-primary-400" />
                 </div>
                 <div className="bg-slate-700 p-4 rounded-2xl rounded-bl-none border border-white/5 flex items-center gap-1.5 min-w-[60px] justify-center">
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-100"></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-200"></span>
                 </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* 4. Input Area */}
          <div className="p-4 bg-navy-950 border-t border-white/10">
            <form onSubmit={handleSend} className="relative flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={txt.placeholder}
                className={`flex-1 bg-navy-900 border border-slate-700 rounded-xl py-3.5 px-4 text-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 placeholder:text-slate-500 transition-all shadow-inner ${isAr ? 'text-right' : 'text-left'}`}
                dir="auto"
              />
              <button
                type="submit"
                disabled={isReceiving || !input.trim()}
                className="p-3.5 bg-primary-600 text-white rounded-xl hover:bg-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-primary-600/30 active:scale-95"
              >
                {isReceiving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className={`w-5 h-5 ${isAr ? 'rotate-180' : ''}`} />}
              </button>
            </form>
            <div className="text-[10px] text-center text-slate-600 mt-2 font-mono flex items-center justify-center gap-1 opacity-60">
               <span>{txt.poweredBy}</span> <span className="font-bold text-primary-500">{txt.developer}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
