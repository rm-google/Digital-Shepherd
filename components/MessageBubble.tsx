import React from 'react';
import { Message, Role } from '../types';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isModel = message.role === Role.MODEL;

  return (
    <div
      className={`flex w-full mb-6 ${
        isModel ? 'justify-start' : 'justify-end'
      } animate-fade-in`}
    >
      <div
        className={`relative max-w-[85%] md:max-w-[70%] px-6 py-4 rounded-2xl shadow-sm ${
          isModel
            ? 'bg-white text-stone-800 border border-stone-100 rounded-tl-none font-serif leading-relaxed'
            : 'bg-stone-800 text-stone-100 rounded-tr-none font-sans font-light'
        }`}
      >
        <div className="whitespace-pre-wrap text-base md:text-lg">
          {message.content}
        </div>
        
        {/* Render Image if present */}
        {message.image && (
          <div className="mt-4 mb-1 overflow-hidden rounded-xl border border-stone-100 shadow-sm">
            <img 
              src={message.image} 
              alt="Visual healing" 
              className="w-full h-auto object-cover animate-fade-in"
              loading="lazy"
            />
          </div>
        )}

        <div
          className={`text-[10px] mt-2 opacity-60 uppercase tracking-widest ${
            isModel ? 'text-stone-400' : 'text-stone-400'
          }`}
        >
          {isModel ? 'Shepherd' : 'You'}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
