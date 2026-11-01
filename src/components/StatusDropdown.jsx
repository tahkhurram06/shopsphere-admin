'use client';
import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

const statusDot = {
  pending: 'bg-gray-400',
  processing: 'bg-amber-500',
  shipped: 'bg-gray-900',
  delivered: 'bg-emerald-500',
  cancelled: 'bg-red-500',
};

export default function StatusDropdown({ value, onChange, disabled, onOpenChange }) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, openUpward: false });
  const [mounted, setMounted] = useState(false);
  const ref = useRef(null);
  const btnRef = useRef(null);

  useEffect(() => setMounted(true), []);

  const setOpenState = (next) => {
    if (next && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const menuHeight = 5 * 36 + 16;
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUpward = spaceBelow < menuHeight;
      setCoords({
        top: openUpward ? rect.top - menuHeight - 6 : rect.bottom + 6,
        left: rect.right - 144, // 144px = w-36
        openUpward,
      });
    }
    setOpen(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        ref.current &&
        !ref.current.contains(e.target) &&
        !e.target.closest('[data-status-dropdown-menu]')
      ) {
        setOpenState(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={ref} className="relative inline-block text-left">
      <button
        ref={btnRef}
        type="button"
        disabled={disabled}
        onClick={() => setOpenState(!open)}
        className="inline-flex items-center gap-2 border border-gray-200 rounded-lg pl-2.5 pr-2 py-1.5 text-xs capitalize outline-none transition-all duration-150 hover:border-gray-300 focus:border-gray-900 focus:ring-4 focus:ring-gray-900/5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-white"
      >
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDot[value]}`} />
        {value}
        <svg
          className={`w-3 h-3 text-gray-400 transition-transform duration-150 shrink-0 ${open ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {mounted && open &&
        createPortal(
          <div
            data-status-dropdown-menu
            style={{ position: 'fixed', top: coords.top, left: coords.left }}
            className="z-[9999] w-36 bg-white border border-gray-200 rounded-xl shadow-lg shadow-gray-900/10 overflow-hidden animate-fade-in"
          >
            {STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  onChange(s);
                  setOpenState(false);
                }}
                className={`w-full flex items-center gap-2 px-3 py-2 text-xs capitalize text-left transition-colors duration-100 cursor-pointer ${
                  s === value ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${s === value ? 'bg-white' : statusDot[s]}`} />
                {s}
              </button>
            ))}
          </div>,
          document.body
        )}
    </div>
  );
}