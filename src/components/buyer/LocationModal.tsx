'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MapPin, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { addressesStorage, settingsStorage } from '@/lib/storage';
import { useQuickMartStore } from '@/store/useQuickMartStore';
import { NeuBadge, NeuButton, NeuCard, NeuInput, NeuModal } from '@/components/ui';

export function LocationModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const session = useQuickMartStore((s) => s.session);
  const selectedLocation = useQuickMartStore((s) => s.selectedLocation);
  const setSelectedLocation = useQuickMartStore((s) => s.setSelectedLocation);

  const [pincode, setPincode] = useState('');
  const [checkMsg, setCheckMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const settings = settingsStorage.get();
  const savedAddresses = session ? addressesStorage.findByUserId(session.userId) : [];

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pincode.trim();
    const found = settings.serviceablePincodes.find((p) => p.pincode === clean);
    if (!found) {
      setCheckMsg({
        ok: false,
        text: `Pincode ${clean} is outside our demo hyperlocal zones. Try 560034, 560038, 400050, or 110001.`,
      });
      return;
    }
    setSelectedLocation(found);
    setCheckMsg({
      ok: true,
      text: `Serviceable! Delivering to ${found.area}, ${found.city} in ~${found.etaMinutes} mins (demo estimate).`,
    });
    toast.success(`Location set to ${found.area} (${found.pincode})`);
  };

  return (
    <NeuModal
      open={open}
      onClose={onClose}
      title="Select Delivery Location"
      description="Simulated hyperlocal pincode serviceability checker (no real-time GPS)."
      size="md"
    >
      <div className="space-y-5">
        <form onSubmit={handleCheckPincode} className="flex gap-2.5 items-end">
          <div className="flex-1">
            <NeuInput
              label="Check Serviceable Pincode"
              placeholder="e.g. 560034, 400050, 110001"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              maxLength={6}
            />
          </div>
          <NeuButton type="submit" variant="primary" className="h-11">
            Check
          </NeuButton>
        </form>

        {checkMsg && (
          <div
            className={`rounded-[14px] p-3 flex items-start gap-2.5 text-xs font-medium ${
              checkMsg.ok
                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
            }`}
          >
            {checkMsg.ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            )}
            <span>{checkMsg.text}</span>
          </div>
        )}

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--qm-text-muted)] mb-2.5">
            Available Demo Dark Store Zones
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {settings.serviceablePincodes.map((loc) => {
              const active = selectedLocation?.pincode === loc.pincode;
              return (
                <button
                  key={loc.pincode}
                  type="button"
                  onClick={() => {
                    setSelectedLocation(loc);
                    toast.success(`Delivering to ${loc.area}, ${loc.city}`);
                    onClose();
                  }}
                  className={`text-left p-3 rounded-[14px] transition-all cursor-pointer ${
                    active ? 'neu-inset-sm border border-[var(--qm-primary)]' : 'neu-raised-sm'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[var(--qm-text)]">{loc.area}</span>
                    <NeuBadge tone={active ? 'primary' : 'neutral'}>
                      <Clock className="h-3 w-3" /> {loc.etaMinutes}m
                    </NeuBadge>
                  </div>
                  <p className="text-xs text-[var(--qm-text-muted)] mt-0.5">
                    {loc.city} · {loc.pincode}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {savedAddresses.length > 0 && (
          <div className="pt-2 border-t border-[var(--qm-border-subtle)] space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--qm-text-muted)]">
                Your Saved Addresses
              </p>
              <Link
                href="/addresses"
                onClick={onClose}
                className="text-xs font-semibold text-[var(--qm-primary)] hover:underline"
              >
                Manage →
              </Link>
            </div>
            {savedAddresses.map((addr) => (
              <NeuCard
                key={addr.id}
                variant="raised-sm"
                padding="sm"
                interactive
                onClick={() => {
                  const zone = settings.serviceablePincodes.find((p) => p.pincode === addr.pincode);
                  setSelectedLocation(
                    zone ?? {
                      pincode: addr.pincode,
                      area: addr.line2 || addr.city,
                      city: addr.city,
                      etaMinutes: 15,
                    }
                  );
                  toast.success(`Selected ${addr.label} (${addr.pincode})`);
                  onClose();
                }}
              >
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[var(--qm-primary)] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--qm-text)]">
                      {addr.label} · {addr.pincode}
                    </p>
                    <p className="text-xs text-[var(--qm-text-muted)] truncate">
                      {addr.line1}, {addr.city}
                    </p>
                  </div>
                </div>
              </NeuCard>
            ))}
          </div>
        )}
      </div>
    </NeuModal>
  );
}
