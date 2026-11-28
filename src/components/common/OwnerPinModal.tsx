import React, { useState } from 'react';
import { Crown, X, Check, KeyRound } from 'lucide-react';
import { soundManager } from '../../services/soundEffects';
import { safeStorage } from '../../services/safeStorage';
import { SecurityShieldService } from '../../services/securityShieldService';

interface OwnerPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  language: 'en' | 'hi';
  ownerPin?: string;
}

export const OwnerPinModal: React.FC<OwnerPinModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  language,
  ownerPin = '',
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  // Resolve active 6-digit PIN silently from storage/service/props without ever leaking defaults in UI
  const getEffectivePin = (): string => {
    try {
      const stored = (safeStorage.getItem('smart_india_owner_pin') || '').trim();
      if (/^\d{6}$/.test(stored)) return stored;
      const master = (SecurityShieldService.getMasterPin() || '').trim();
      if (/^\d{6}$/.test(master)) return master;
    } catch {}
    const propPin = (ownerPin || '').trim();
    if (/^\d{6}$/.test(propPin)) return propPin;
    return SecurityShieldService.getMasterPin();
  };

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const activePin = getEffectivePin();
    if (pin.trim() === activePin) {
      soundManager.playSuccessCoin();
      setError(null);
      setPin('');
      onSuccess();
      onClose();
    } else {
      soundManager.playWarning();
      setError(
        language === 'hi'
          ? 'गलत पिन! कृपया अपना 6-अंकों का गुप्त ओनर पिन दर्ज करें।'
          : 'Incorrect PIN! Please enter your secret 6-digit Owner PIN.'
      );
      setPin('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-amber-500/40 rounded-2xl max-w-sm w-full p-5 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
        <button
          onClick={() => {
            soundManager.playTap();
            setPin('');
            setError(null);
            onClose();
          }}
          className="absolute right-4 top-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-slate-950 shadow-md shadow-amber-500/20">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white">
              {language === 'hi' ? 'ऐप मालिक / एडमिन सत्यापन' : 'App Owner & Admin Access'}
            </h3>
            <p className="text-[11px] text-slate-400">
              {language === 'hi' ? 'केवल अधिकृत मालिक के लिए' : 'Restricted to authorized owner only'}
            </p>
          </div>
        </div>

        <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 mb-4 text-[11px] text-amber-300">
          {language === 'hi'
            ? '🔐 मालिक पोर्टल पूरी तरह सुरक्षित है। पोर्टल खोलने के लिए अपना 6-अंकों का गुप्त पिन डालें। (पिन केवल ओनर पोर्टल के अंदर से ही बदला जा सकता है।)'
            : '🔐 Owner portal is PIN protected. Enter your secret 6-digit Owner PIN to unlock. (PIN can only be updated inside the Owner Console.)'}
        </div>

        <form onSubmit={handleUnlockSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
              <span>{language === 'hi' ? 'मालिक का 6-अंकों का पिन दर्ज करें' : 'Enter 6-Digit Owner PIN'}</span>
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              autoFocus
              value={pin}
              onChange={(e) => {
                setError(null);
                setPin(e.target.value.replace(/\D/g, '').slice(0, 6));
              }}
              placeholder="••••••"
              className={`w-full bg-slate-950 border ${
                error ? 'border-rose-500 ring-2 ring-rose-500/30' : 'border-slate-800 focus:border-amber-500'
              } rounded-xl px-4 py-3 text-center text-xl tracking-[0.45em] font-mono text-white focus:outline-none transition-all`}
            />
            {error && (
              <p className="text-xs text-rose-400 font-semibold mt-1.5 text-center">
                {error}
              </p>
            )}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setPin('');
                setError(null);
                onClose();
              }}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors"
            >
              {language === 'hi' ? 'रद्द करें' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs shadow-md shadow-amber-500/20 transition-all flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{language === 'hi' ? 'पोर्टल खोलें' : 'Unlock Portal'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
