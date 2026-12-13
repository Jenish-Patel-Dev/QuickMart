import { DemoLoginCard } from '@/components/shared/DemoLoginCard';

export default function WarehouseLoginPage() {
  return (
    <DemoLoginCard
      role="WAREHOUSE"
      portalName="Warehouse / Dark Store"
      subtitle="Pick, pack, dispatch orders, transfer stock, and monitor batch expiries."
      demoEmail="warehouse@quickmart.demo"
      redirectTo="/warehouse/dashboard"
    />
  );
}
