import React from 'react';

interface WelcomeScreenProps {
  onStart: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart }) => {
  return (
    <div className="relative w-full h-full overflow-hidden bg-stone-50">
      
      {/* Background Ambient Orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] bg-warm-200/40 rounded-full blur-[80px] animate-pulse-slower mix-blend-multiply filter pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-sky-100/50 rounded-full blur-[100px] animate-pulse-slower mix-blend-multiply filter pointer-events-none" style={{ animationDelay: '4s' }} />

      {/* Abstract Landscape (Gentle Hills) */}
      <div className="absolute bottom-0 left-0 w-full z-0 opacity-20 text-stone-400 pointer-events-none">
         <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320" className="w-full h-auto block align-middle">
            <path fill="currentColor" fillOpacity="1" d="M0,256L60,245.3C120,235,240,213,360,218.7C480,224,600,256,720,245.3C840,235,960,181,1080,170.7C1200,160,1320,192,1380,208L1440,224L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z"></path>
        </svg>
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center h-full p-6 text-center animate-fade-in">
        <div className="max-w-md space-y-8">
          <div className="mb-6 animate-float">
             {/* Abstract Shepherd Icon/Symbol */}
             <svg 
              xmlns="http://www.w3.org/2000/svg" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="1" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              className="w-20 h-20 mx-auto text-stone-600 opacity-80"
            >
              <path d="M12 3a9 9 0 0 1 9 9v9a1 1 0 0 1-1 1h-7" />
              <path d="M11 22h-1a9 9 0 0 1-9-9 9 9 0 0 1 9-9v0" />
              <path d="m11 13 4-4" />
              <path d="m11 9 4 4" />
            </svg>
          </div>

          <h1 className="text-3xl md:text-4xl font-serif text-stone-800 mb-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            Digital Shepherd
          </h1>
          <h2 className="text-xl font-serif italic text-stone-600 mb-8 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            数字牧羊人
          </h2>

          <p className="text-stone-600 leading-relaxed font-light mb-10 animate-slide-up" style={{ animationDelay: '0.4s' }}>
            "Come to me, all you who are weary and burdened, and I will give you rest."
            <br />
            <span className="text-sm mt-2 block text-stone-500">
              “凡劳苦担重担的人，可以到我这里来，我就使你们得安息。”
            </span>
          </p>

          <button
            onClick={onStart}
            className="group relative px-8 py-3 bg-stone-800 text-stone-100 rounded-full font-medium transition-all hover:bg-stone-700 hover:shadow-lg hover:-translate-y-0.5 animate-slide-up focus:outline-none focus:ring-2 focus:ring-stone-400 focus:ring-offset-2"
            style={{ animationDelay: '0.5s' }}
          >
            <span className="flex items-center gap-2">
              Speak with me
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:translate-x-1 transition-transform">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
