# QuickMart — Known Issues & Demo Limitations

## Architectural Demo Boundaries (Intentional)
1. **LocalStorage Persistence Only:** There is no backend database. Data lives exclusively in browser `localStorage` on the user's device and clears if browser site data is wiped.
2. **Demo Authentication:** Role-based login (`quickmart_current_session`) and route protection run client-side for demonstration purposes. This is **not** production-grade security and can be inspected/modified via browser DevTools.
3. **Simulated Payments, OTP, GPS & Push Notifications:** Payment methods (`UPI_DEMO`, `CARD_DEMO`, `NETBANKING_DEMO`, `COD`), delivery OTPs, pincode serviceability ETAs, and live support chat are simulated locally with no external gateway or telecom integration.

---

## Active Defects
- None recorded yet.
