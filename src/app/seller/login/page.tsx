import { DemoLoginCard } from '@/components/shared/DemoLoginCard';

export default function SellerLoginPage() {
  return (
    <DemoLoginCard
      role="SELLER"
      portalName="Seller Partner Portal"
      subtitle="Manage your store catalog, inventory, incoming orders, and payouts."
      demoEmail="seller@quickmart.demo"
      redirectTo="/seller/dashboard"
      registerHref="/seller/register"
    />
  );
}
