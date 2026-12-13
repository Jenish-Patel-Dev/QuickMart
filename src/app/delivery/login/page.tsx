import { DemoLoginCard } from '@/components/shared/DemoLoginCard';

export default function DeliveryLoginPage() {
  return (
    <DemoLoginCard
      role="DELIVERY"
      portalName="Delivery Partner Portal"
      subtitle="Accept hyperlocal pickup tasks, update transit status, and complete deliveries with demo OTP."
      demoEmail="delivery@quickmart.demo"
      redirectTo="/delivery/dashboard"
    />
  );
}
