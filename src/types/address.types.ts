export interface Address {
  id: string;
  userId: string;
  label: 'Home' | 'Work' | 'Other';
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
  serviceable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SelectedLocation {
  pincode: string;
  area: string;
  city: string;
  etaMinutes: number;
}
