import type { Metadata } from 'next';
import { Toaster } from 'sonner';
import { StoreProvider } from '@/context/StoreProvider';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'QuickMart — Multi-Vendor Quick Commerce Marketplace',
    template: '%s | QuickMart',
  },
  description:
    'Fresh groceries & daily essentials delivered fast. Unified multi-vendor quick commerce marketplace with Buyer, Seller, Admin, Warehouse, Delivery & Support portals.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased selection:bg-emerald-500/20 selection:text-emerald-700">
        <StoreProvider>
          {children}
          <Toaster
            position="bottom-right"
            richColors
            toastOptions={{
              className:
                '!rounded-[16px] !border !border-[var(--qm-border)] !bg-[var(--qm-surface-elevated)] !text-[var(--qm-text)] !shadow-[var(--qm-shadow-raised)]',
            }}
          />
        </StoreProvider>
      </body>
    </html>
  );
}
