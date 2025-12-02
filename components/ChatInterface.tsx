import React, { useState, useRef, useEffect } from 'react';
import { Message, Role } from '../types';
import { sendMessageToShepherd, initializeChat } from '../services/geminiService';
import MessageBubble from './MessageBubble';
import WelcomeScreen from './WelcomeScreen';

const ChatInterface: React.FC = () => {
  const [hasStarted, setHasStarted] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // Initialize session on mount
    initializeChat();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, hasStarted]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'inherit';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(scrollHeight, 120)}px`;
    }
  }, [input]);

  const handleStart = () => {
    setHasStarted(true);
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      content: input.trim(),
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    try {
      const response = await sendMessageToShepherd(userMessage.content, messages);
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: Role.MODEL,
        content: response.text,
        image: response.image,
        timestamp: Date.now(),
      };
      
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: Role.MODEL,
        content: "My child, the connection seems weak. Please forgive me and try speaking again.",
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!hasStarted) {
    return <WelcomeScreen onStart={handleStart} />;
  }

  return (
    <div className="flex flex-col h-screen bg-stone-50 overflow-hidden relative">
      {/* Subtle Background for Chat - lighter and less distracting than welcome screen */}
      <div className="absolute top-[-30%] left-[-20%] w-[80vw] h-[80vw] bg-warm-100/30 rounded-full blur-[100px] animate-pulse-slower mix-blend-multiply filter pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[70vw] h-[70vw] bg-sky-50/50 rounded-full blur-[120px] animate-pulse-slower mix-blend-multiply filter pointer-events-none" style={{ animationDelay: '5s' }} />

      {/* Header */}
      <header className="flex-none px-6 py-4 bg-white/60 backdrop-blur-md border-b border-stone-100 z-10 flex justify-between items-center relative">
        <div className="flex items-center gap-3">
             <svg 
            xmlns="http://www.w3.org/2000/svg" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="1.5" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            className="w-6 h-6 text-stone-600"
          >
            <path d="M12 3a9 9 0 0 1 9 9v9a1 1 0 0 1-1 1h-7" />
            <path d="M11 22h-1a9 9 0 0 1-9-9 9 9 0 0 1 9-9v0" />
            <path d="m11 13 4-4" />
          </svg>
          <div>
            <h1 className="text-lg font-serif text-stone-800">Digital Shepherd</h1>
            <p className="text-xs text-stone-500 font-light">A bridge to peace • 宁静之桥</p>
          </div>
        </div>
      </header>

      {/* Messages Area */}
      <main className="flex-1 overflow-y-auto px-4 md:px-6 py-6 scroll-smooth z-10 relative">
        <div className="max-w-3xl mx-auto min-h-full flex flex-col justify-end">
           {messages.length === 0 && (
             <div className="flex flex-col items-center justify-center h-64 text-stone-400 animate-fade-in">
               <p className="font-serif italic text-lg">"I am here. Speak, my friend."</p>
             </div>
           )}
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          {isLoading && (
            <div className="flex justify-start mb-6 animate-fade-in">
              <div className="bg-white/90 backdrop-blur-sm px-6 py-4 rounded-2xl rounded-tl-none shadow-sm border border-stone-100">
                <div className="flex gap-2">
                  <div className="w-2 h-2 bg-stone-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                  <div className="w-2 h-2 bg-stone-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-stone-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} className="h-4" />
        </div>
      </main>

      {/* Input Area */}
      <footer className="flex-none p-4 md:p-6 bg-gradient-to-t from-stone-50 via-stone-50/80 to-transparent z-10 relative">
        <div className="max-w-3xl mx-auto relative bg-white/80 backdrop-blur-sm shadow-lg shadow-stone-200/50 rounded-3xl border border-stone-200 focus-within:ring-2 focus-within:ring-stone-200 focus-within:border-stone-400 transition-all">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Share your burden..."
            rows={1}
            className="w-full px-6 py-4 pr-16 bg-transparent border-none focus:ring-0 resize-none max-h-32 text-stone-800 placeholder:text-stone-400"
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 bottom-2 p-2 rounded-full bg-stone-800 text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-stone-700 transition-colors"
            aria-label="Send message"
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              className="w-5 h-5"
            >
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </div>
        <div className="text-center mt-3 text-[10px] text-stone-400">
           AI generated responses. For acute crises, please seek professional help.
        </div>
      </footer>
    </div>
  );
};

export default ChatInterface;
