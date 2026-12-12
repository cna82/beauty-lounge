# Backend Modules

The backend follows a **modular monolith** architecture. Each business domain is a
self-contained module under `app/Modules/<Name>/`:

```
app/Modules/<Name>/
├─ Controllers/
├─ Requests/
├─ Services/        (or Actions/)
├─ Models/
├─ Policies/
├─ Resources/
├─ Events/          (optional)
├─ Listeners/       (optional)
├─ Jobs/            (optional)
├─ Notifications/   (optional)
└─ routes.php       (module routes)
```

Planned modules:

- `Identity` — users, roles, permissions, OTP auth, sessions
- `Scheduling` — weekly working hours, breaks, holidays
- `Appointment` — booking engine, statuses, cancel/reschedule
- `Service` — service lines, services, durations, prices, expert assignment
- `Customer` — customer profiles, history
- `Finance` — invoices, deposits, Mellat payments, discounts
- `Notification` — SMS, email, in-app
- `Content` — gallery, before/after, announcements
- `System` — settings, audit logs, files, health

Rules:

- Controllers stay thin. Business logic lives in Services/Actions.
- Cross-module interaction only through service classes.
- Authorization is enforced in the backend with Policies/Gates.
- Do not add a module until its domain is actually implemented.