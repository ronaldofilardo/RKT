'use client';

import { Tabs, type TabItem } from '@/components/ui/tabs';
import { MessageSquareIcon, MicIcon } from '@/components/ui/status-icons';

interface CommentModeTabsProps {
  mode: 'text' | 'voice';
  onChange: (mode: 'text' | 'voice') => void;
}

const ITEMS: ReadonlyArray<TabItem<'text' | 'voice'>> = [
  { key: 'text', label: 'Texto', icon: <MessageSquareIcon className="w-4 h-4 shrink-0" /> },
  { key: 'voice', label: 'Voz', icon: <MicIcon className="w-4 h-4 shrink-0" /> },
];

export function CommentModeTabs({ mode, onChange }: CommentModeTabsProps) {
  return (
    <Tabs
      variant="segmented"
      items={ITEMS}
      activeKey={mode}
      onChange={onChange}
      ariaLabel="Modo de comentário"
      className="mb-4"
    />
  );
}
