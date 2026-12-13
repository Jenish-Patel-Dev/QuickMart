import { BuyerHeader } from '@/components/buyer/BuyerHeader';
import { BuyerFooter } from '@/components/buyer/BuyerFooter';

export default function BuyerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--qm-bg)] text-[var(--qm-text)]">
      <BuyerHeader />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">{children}</main>
      <BuyerFooter />
    </div>
  );
}
