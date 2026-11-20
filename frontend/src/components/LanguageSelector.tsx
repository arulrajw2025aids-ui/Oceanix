import React, { useState, useEffect, useRef } from 'react';
import { Globe, Search, ChevronDown } from 'lucide-react';

const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা' },
  { code: 'mr', name: 'Marathi', native: 'मराठी' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
  { code: 'ur', name: 'Urdu', native: 'اردو' },
  { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ' }
];

export default function LanguageSelector() {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [currentLang, setCurrentLang] = useState('en');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 1. Create the hidden google translate container on the body if it doesn't exist
    if (!document.getElementById('google_translate_element')) {
      const gtContainer = document.createElement('div');
      gtContainer.id = 'google_translate_element';
      gtContainer.style.display = 'none';
      document.body.appendChild(gtContainer);
    }

    // 2. Check if script already exists
    if (!document.querySelector('#google-translate-script')) {
      // Define the init function in global scope
      (window as any).googleTranslateElementInit = () => {
        new (window as any).google.translate.TranslateElement(
          { 
            pageLanguage: 'en', 
            includedLanguages: LANGUAGES.map(l => l.code).join(','),
            autoDisplay: false
          },
          'google_translate_element'
        );
      };

      const script = document.createElement('script');
      script.id = 'google-translate-script';
      script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      document.body.appendChild(script);
    }
    
    // Read current lang from cookie if it exists
    const match = document.cookie.match(/(?:^|;)\s*googtrans=([^;]*)/);
    if (match && match[1]) {
      const parts = match[1].split('/');
      if (parts.length > 2 && parts[2]) {
        setCurrentLang(parts[2]);
      }
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    // Continuous cleaner to remove any floating translation widgets, badges, or icons injected by Google Translate
    const removeGoogleBadges = () => {
      const selectors = [
        '.skiptranslate:not(.goog-te-combo)',
        '#google_translate_element:not(.goog-te-combo)',
        '[class*="VIpgJd"]',
        '[id*="goog-gt"]',
        '.goog-te-gadget',
        '.goog-te-gadget-icon',
        '.goog-te-banner-frame'
      ];
      document.querySelectorAll(selectors.join(',')).forEach((el) => {
        if (el.tagName !== 'SELECT' && !el.classList.contains('goog-te-combo')) {
          (el as HTMLElement).style.setProperty('display', 'none', 'important');
          (el as HTMLElement).style.setProperty('visibility', 'hidden', 'important');
          (el as HTMLElement).style.setProperty('opacity', '0', 'important');
          (el as HTMLElement).style.setProperty('pointer-events', 'none', 'important');
          (el as HTMLElement).style.setProperty('position', 'absolute', 'important');
          (el as HTMLElement).style.setProperty('top', '-9999px', 'important');
          (el as HTMLElement).style.setProperty('left', '-9999px', 'important');
        }
      });
    };

    removeGoogleBadges();
    const observer = new MutationObserver(removeGoogleBadges);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      observer.disconnect();
    };
  }, []);

  const changeLanguage = (langCode: string) => {
    setCurrentLang(langCode);
    setIsOpen(false);
    
    // Look for the standard Google Translate select dropdown
    const translateElement = document.querySelector('.goog-te-combo') as HTMLSelectElement;
    if (translateElement) {
      translateElement.value = langCode;
      translateElement.dispatchEvent(new Event('change'));
    } else {
      // Fallback: set cookie and reload if widget is not ready or blocked
      document.cookie = `googtrans=/en/${langCode}; path=/`;
      document.cookie = `googtrans=/en/${langCode}; domain=.${window.location.hostname}; path=/`;
      window.location.reload();
    }
  };

  const filteredLanguages = LANGUAGES.filter(l => 
    l.name.toLowerCase().includes(search.toLowerCase()) || 
    l.native.toLowerCase().includes(search.toLowerCase())
  );

  const selectedLang = LANGUAGES.find(l => l.code === currentLang) || LANGUAGES[0];

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-white/80 hover:bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-full transition-colors backdrop-blur-sm"
        translate="no"
      >
        <Globe className="w-4 h-4 text-blue-500" />
        <span className="text-sm font-medium text-slate-700 hidden sm:block">{selectedLang.native}</span>
        <ChevronDown className="w-4 h-4 text-slate-400" />
      </button>

      {isOpen && (
        <div 
          className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50 translate-not-this"
          translate="no"
        >
          <div className="p-3 border-b border-slate-100 bg-slate-50/50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search language..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
              />
            </div>
          </div>
          <div className="max-h-64 overflow-y-auto p-2 custom-scrollbar">
            {filteredLanguages.map(lang => (
              <button
                key={lang.code}
                onClick={() => changeLanguage(lang.code)}
                className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors flex justify-between items-center ${
                  currentLang === lang.code 
                    ? 'bg-blue-50 text-blue-700 font-bold' 
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>{lang.native}</span>
                <span className="text-[10px] text-slate-400 font-medium uppercase">{lang.name}</span>
              </button>
            ))}
            {filteredLanguages.length === 0 && (
              <div className="px-3 py-4 text-center text-sm text-slate-500">No languages found.</div>
            )}
          </div>
        </div>
      )}
      <style>{`
        /* Completely hide all Google Translate floating widgets, attribution icons, badges, gadgets, and banners */
        .skiptranslate,
        #google_translate_element,
        .goog-te-banner-frame,
        .goog-te-gadget,
        .goog-te-gadget-simple,
        .goog-te-gadget-icon,
        #goog-gt-tt,
        .goog-te-balloon-frame,
        .goog-te-spinner-pos,
        div[class*="VIpgJd"],
        span[class*="VIpgJd"],
        iframe[class*="VIpgJd"],
        .VIpgJd-ZVi9od-aZ2wEe-wOHMy,
        .VIpgJd-ZVi9od-ORHb-OEVmcd,
        .VIpgJd-ZVi9od-l4eHX-hSRGPd,
        .VIpgJd-ZVi9od-xl07Ob-OEVmcd,
        .VIpgJd-ZVi9od-SmMuJa {
          display: none !important;
          visibility: hidden !important;
          opacity: 0 !important;
          pointer-events: none !important;
          width: 0 !important;
          height: 0 !important;
          position: absolute !important;
          top: -9999px !important;
          left: -9999px !important;
          z-index: -9999 !important;
        }

        .goog-te-combo {
          display: none !important;
        }

        /* Hide the annoying top bar that Google Translate injects */
        .skiptranslate iframe,
        iframe.skiptranslate {
          display: none !important;
        }
        body {
          top: 0 !important;
          position: static !important;
        }
        
        /* Stop translation inside the dropdown */
        .translate-not-this {
           /* Sometimes adding translate="no" HTML attribute works, we'll apply it via react as well */
        }
        
        .goog-text-highlight, font {
          background: transparent !important;
          background-color: transparent !important;
          box-shadow: none !important;
          outline: none !important;
          border: none !important;
        }

        /* Fix for translated languages (especially Indic scripts) appearing too large, overlapping, and breaking layouts */
        .translated-ltr font, .translated-rtl font {
          font-size: 90% !important;
          line-height: 1.5 !important;
          word-break: break-word !important;
        }
        
        /* Prevent double-scaling if Google Translate nests font tags */
        .translated-ltr font font, .translated-rtl font font {
          font-size: 100% !important;
        }

        /* Specific fix for massive headings dominating the screen in other languages */
        .translated-ltr h1 font, .translated-rtl h1 font,
        .translated-ltr h2 font, .translated-rtl h2 font,
        .translated-ltr .text-4xl font, .translated-ltr .text-5xl font, .translated-ltr .text-6xl font {
          font-size: 80% !important;
          line-height: 1.4 !important;
        }
      `}</style>
    </div>
  );
}
