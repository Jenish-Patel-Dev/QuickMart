import { DemoLoginCard } from '@/components/shared/DemoLoginCard';

export default function AdminLoginPage() {
  return (
    <DemoLoginCard
      role="ADMIN"
      portalName="Super Admin Control Center"
      subtitle="Govern sellers, products, dark stores, riders, coupons, refunds & platform settings."
      demoEmail="admin@quickmart.demo"
      redirectTo="/admin/dashboard"
    />
  );
}
