'use client';

import { Moon, Sun } from 'lucide-react';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuButton } from '@/components/ui';

export function ThemeToggle({ showLabel = false }: { showLabel?: boolean }) {
  const theme = useQuickMartStore((s) => s.theme);
  const toggleTheme = useQuickMartStore((s) => s.toggleTheme);

  return (
    <NeuButton
      size={showLabel ? 'sm' : 'icon'}
      variant="default"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {theme === 'light' ? (
        <Moon className="h-4 w-4 text-[var(--qm-text)]" />
      ) : (
        <Sun className="h-4 w-4 text-amber-400" />
      )}
      {showLabel && <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>}
    </NeuButton>
  );
}
