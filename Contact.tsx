
// ... imports ... (keep existing imports)
import React, { useState } from 'react';
import { useConfig } from '../contexts/ConfigContext';
import { SocialLink } from '../types';
import { sendContactMessage } from '../services/db';
import { useToast } from '../contexts/ToastContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Mail, Phone, MapPin, Send, MessageCircle, Github, Linkedin, Twitter, ExternalLink, Globe, Facebook, Instagram, Youtube, Palette, Dribbble, AtSign } from 'lucide-react';
import { useSound } from '../hooks/useSound';

// --- Custom Icons ---
const WhatsAppBrandIcon = (props: any) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    {...props}
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.008-.57-.008-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

export default function Contact() {
  const { config } = useConfig();
  const { t, language } = useLanguage();
  const { showToast } = useToast();
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [isSending, setIsSending] = useState(false);
  const { playHover, playClick, playSuccess } = useSound();

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation: Require either Email OR Phone
    if (!formData.email && !formData.phone) {
      showToast(t('provideContactMethod'), "error");
      return;
    }

    playClick();
    setIsSending(true);

    try {
      await sendContactMessage({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        subject: formData.subject,
        message: formData.message
      });
      
      playSuccess();
      showToast(t('messageSentSuccess'), 'success');
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (error: any) {
      console.error(error);
      showToast(`Error: ${error.message}`, 'error');
    } finally {
      setIsSending(false);
    }
  };

  const getSocialIcon = (platform: string) => {
    switch (platform) {
        case 'github': return Github;
        case 'linkedin': return Linkedin;
        case 'twitter': return Twitter;
        case 'instagram': return Instagram;
        case 'facebook': return Facebook;
        case 'youtube': return Youtube;
        case 'behance': return Palette;
        case 'dribbble': return Dribbble;
        case 'whatsapp': return WhatsAppBrandIcon;
        default: return Globe;
    }
  };

  // Helper to get brand colors for icons
  const getBrandColorClass = (platform: string) => {
    switch (platform) {
        case 'github': return 'text-[#181717] group-hover:text-black';
        case 'linkedin': return 'text-[#0A66C2] group-hover:text-[#004182]';
        case 'twitter': return 'text-[#1DA1F2] group-hover:text-[#0c85d0]';
        case 'instagram': return 'text-[#E4405F] group-hover:text-[#d62e4c]';
        case 'facebook': return 'text-[#1877F2] group-hover:text-[#0c5dc7]';
        case 'youtube': return 'text-[#FF0000] group-hover:text-[#cc0000]';
        case 'behance': return 'text-[#1769FF] group-hover:text-[#0050e6]';
        case 'dribbble': return 'text-[#EA4C89] group-hover:text-[#d32d69]';
        default: return 'text-slate-700 group-hover:text-primary-600';
    }
  };

  const renderSocialLinks = () => {
    if (!config.socialLinks) return null;
    
    return Object.entries(config.socialLinks).map(([platform, data]) => {
      const link = data as SocialLink | undefined;
      
      // Filter out whatsapp and telegram from the general list as they are displayed prominently above
      if (!link || !link.visible || !link.url || platform === 'whatsapp' || platform === 'telegram') return null;
      
      const Icon = getSocialIcon(platform);
      const colorClass = getBrandColorClass(platform);
      
      // Capitalize first letter for display
      const label = platform.charAt(0).toUpperCase() + platform.slice(1);

      return (
         <a 
            key={platform} 
            href={link.url} 
            onClick={playClick} 
            onMouseEnter={playHover} 
            target="_blank" 
            rel="noreferrer" 
            className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 hover:bg-white hover:shadow-md transition-all group duration-300"
         >
            <Icon className={`w-5 h-5 transition-colors ${colorClass}`} />
            <span className="text-sm text-slate-600 group-hover:text-slate-900 font-medium">{label}</span>
         </a>
      );
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">{t('getInTouch')}</h1>
        <p className="text-primary-200 max-w-2xl mx-auto">
          {t('contactSubtitle')}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-12">
        {/* Contact Info Column */}
        <div className="space-y-8 animate-in slide-in-from-left-4 fade-in duration-500">
          <div className="glass-panel p-8 rounded-2xl border border-white/50">
            <h3 className="text-xl font-bold text-navy-900 mb-6 font-display">{t('contactInfo')}</h3>
            
            <div className="space-y-6">
              {config.email && (
                <div className="flex items-start gap-4 group">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0 group-hover:border-primary-500/50 transition-colors">
                    <Mail className="w-5 h-5 text-primary-600" />
                  </div>
                  <div className="overflow-hidden">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">{t('emailLabel')}</label>
                    <a href={`mailto:${config.email}`} onClick={playClick} className="text-navy-900 hover:text-primary-600 transition-colors font-medium break-all block">
                      {config.email}
                    </a>
                  </div>
                </div>
              )}

              {config.contactInfo?.phone && (
                <div className="flex items-start gap-4 group">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0 group-hover:border-primary-500/50 transition-colors">
                    <Phone className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">{t('phoneLabel')}</label>
                    <a href={`tel:${config.contactInfo.phone}`} onClick={playClick} className="text-navy-900 hover:text-primary-600 transition-colors font-medium">
                      {config.contactInfo.phone}
                    </a>
                  </div>
                </div>
              )}

              {config.contactInfo?.address && (
                <div className="flex items-start gap-4 group">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0 group-hover:border-primary-500/50 transition-colors">
                    <MapPin className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">{t('locationLabel')}</label>
                    <span className="text-slate-600 font-medium">
                      {config.contactInfo.address}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="glass-panel p-8 rounded-2xl border border-white/50">
            <h3 className="text-xl font-bold text-navy-900 mb-6 font-display">{t('socialMessaging')}</h3>
            <div className="grid grid-cols-2 gap-4">
              {config.contactInfo?.whatsapp && (
                <a href={config.contactInfo.whatsapp} onClick={playClick} onMouseEnter={playHover} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3 rounded-lg bg-emerald-50 border border-emerald-100 hover:bg-emerald-100 transition-all group">
                  <WhatsAppBrandIcon className="w-5 h-5 text-emerald-600" />
                  <span className="text-sm text-slate-600 group-hover:text-emerald-900">{t('whatsapp')}</span>
                </a>
              )}
              {config.contactInfo?.telegram && (
                <a href={config.contactInfo.telegram} onClick={playClick} onMouseEnter={playHover} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 border border-blue-100 hover:bg-blue-100 transition-all group">
                  <Send className="w-5 h-5 text-blue-500" />
                  <span className="text-sm text-slate-600 group-hover:text-blue-900">{t('telegram')}</span>
                </a>
              )}
              
              {/* Dynamic Social Links */}
              {renderSocialLinks()}
            </div>
          </div>
        </div>

        {/* Contact Form Column */}
        {/* ... (rest of the file remains unchanged) ... */}
        <div className="glass-panel p-8 md:p-10 rounded-3xl border border-white/50 animate-in slide-in-from-right-4 fade-in duration-500">
           <h3 className="text-2xl font-bold text-navy-900 mb-2 font-display">{t('sendMessage')}</h3>
           <p className="text-slate-500 text-sm mb-8">{t('contactSubtitle')}</p>
           
           <form onSubmit={handleSend} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('yourName')}</label>
                <input 
                  type="text" 
                  required
                  onFocus={playHover}
                  className="w-full bg-navy-800 border border-slate-200 rounded-xl p-4 text-navy-900 focus:border-primary-500 outline-none transition-colors placeholder:text-slate-400"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('yourEmail')}</label>
                    <div className="relative">
                        <input 
                          type="email" 
                          onFocus={playHover}
                          className="w-full bg-navy-800 border border-slate-200 rounded-xl p-4 text-navy-900 focus:border-primary-500 outline-none transition-colors placeholder:text-slate-400 pl-4 rtl:pl-4 rtl:pr-4"
                          placeholder="you@example.com"
                          value={formData.email}
                          onChange={e => setFormData({...formData, email: e.target.value})}
                        />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">WhatsApp / Phone</label>
                    <div className="relative">
                        <input 
                          type="text" 
                          onFocus={playHover}
                          className="w-full bg-navy-800 border border-slate-200 rounded-xl p-4 text-navy-900 focus:border-primary-500 outline-none transition-colors placeholder:text-slate-400 pl-4 rtl:pl-4 rtl:pr-4"
                          placeholder="+20 123 456 789"
                          value={formData.phone}
                          onChange={e => setFormData({...formData, phone: e.target.value})}
                        />
                    </div>
                  </div>
              </div>
              <p className="text-[10px] text-slate-400 -mt-3 ml-1">{t('atLeastOneMethod')}</p>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('subject')}</label>
                <input 
                  type="text" 
                  required
                  onFocus={playHover}
                  className="w-full bg-navy-800 border border-slate-200 rounded-xl p-4 text-navy-900 focus:border-primary-500 outline-none transition-colors placeholder:text-slate-400"
                  placeholder="Project Inquiry"
                  value={formData.subject}
                  onChange={e => setFormData({...formData, subject: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t('message')}</label>
                <textarea 
                  required
                  onFocus={playHover}
                  className="w-full bg-navy-800 border border-slate-200 rounded-xl p-4 text-navy-900 focus:border-primary-500 outline-none transition-colors min-h-[150px] resize-none placeholder:text-slate-400"
                  placeholder="Tell me about your project..."
                  value={formData.message}
                  onChange={e => setFormData({...formData, message: e.target.value})}
                />
              </div>

              <button 
                type="submit"
                disabled={isSending}
                onMouseEnter={playHover}
                className="w-full bg-primary-600 text-white font-bold py-4 rounded-xl hover:bg-primary-500 transition-all shadow-lg hover:shadow-primary-500/25 flex items-center justify-center group disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSending ? (
                  <>
                     <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white mr-3"></div>
                     {t('processing')}
                  </>
                ) : (
                  <>
                    {t('sendBtn')}
                    <Send className="w-4 h-4 ml-2 opacity-70 group-hover:opacity-100 rtl:mr-2 rtl:ml-0 rtl:rotate-180" />
                  </>
                )}
              </button>
           </form>
        </div>
      </div>
    </div>
  );
}
