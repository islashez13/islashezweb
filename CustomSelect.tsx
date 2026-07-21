
import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

interface Option {
  value: string;
  label: string;
  icon?: any;
}

interface CustomSelectProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  placeholder?: string;
  className?: string;
}

export const CustomSelect: React.FC<CustomSelectProps> = ({ 
  label, 
  value, 
  onChange, 
  options, 
  placeholder,
  className = ""
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find(o => o.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {label && <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{label}</label>}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-white border border-slate-200 rounded-xl p-3 text-left flex items-center justify-between focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-all hover:border-slate-300"
      >
        <span className={`flex items-center truncate ${!selectedOption ? 'text-slate-400' : 'text-navy-900'}`}>
          {selectedOption?.icon && <selectedOption.icon className="w-4 h-4 mr-2 text-primary-600 flex-shrink-0" />}
          {selectedOption ? selectedOption.label : placeholder || 'Select option...'}
        </span>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-slate-100 rounded-xl shadow-2xl max-h-60 overflow-y-auto animate-in fade-in zoom-in-95 duration-200 scrollbar-thin scrollbar-thumb-slate-200">
          <div className="p-1">
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center px-3 py-2.5 text-sm rounded-lg transition-colors mb-0.5 last:mb-0 ${
                  option.value === value 
                    ? 'bg-primary-50 text-primary-700 font-bold' 
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {option.icon && <option.icon className={`w-4 h-4 mr-2 flex-shrink-0 ${option.value === value ? 'text-primary-600' : 'text-slate-400'}`} />}
                <span className="flex-1 text-left truncate">{option.label}</span>
                {option.value === value && <Check className="w-4 h-4 text-primary-600 ml-2 flex-shrink-0" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
