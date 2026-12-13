import { DemoLoginCard } from '@/components/shared/DemoLoginCard';

export default function SupportLoginPage() {
  return (
    <DemoLoginCard
      role="SUPPORT"
      portalName="Customer Support Desk"
      subtitle="Resolve tickets, assist with refunds & cancellations, and chat with shoppers."
      demoEmail="support@quickmart.demo"
      redirectTo="/support/dashboard"
    />
  );
}
