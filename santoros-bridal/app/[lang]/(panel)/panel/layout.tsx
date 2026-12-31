import type { ReactNode } from 'react';
import { Carcasa } from '@/components/panel/Carcasa';

export default function PanelLayout({ children }: { children: ReactNode }) {
  return <Carcasa>{children}</Carcasa>;
}
