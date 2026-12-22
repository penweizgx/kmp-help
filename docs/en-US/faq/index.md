# Frequently Asked Questions (FAQ)

This page covers the most common operational questions and troubleshooting steps when using KMP.

## 1. Why are some menus missing or my workspace empty?

Navigation and workspace data are dynamically scoped by your **organization, authorized campus, assigned roles, and active teaching segments**:
- **Verify active organization & campus** in the top bar first.
- **Check role boundaries**:
  - *HQ Operators* focus on creating campuses, configuring Campus Admins, and read-only oversight (no direct frontline charge or attendance writes).
  - *Campus Admins* do not hold direct cash collection permissions by default (separated from Campus Finance).
  - *Head / Class Teachers* must have an **active teaching assignment** for a class to see it in attendance and rosters.
  - *Campus Finance* sees billing and required student/class read-only views (no staff or attendance menus).
- Contact your Tenant Admin to verify assignments under **Employees** and **Roles**.

## 2. What if a payment or refund submission times out?

- **Do not immediately resubmit**, as this risks duplicate transactions.
- Keep the **operation reference**, click **Verify Receipt**, or inspect **Billing Records** to confirm whether the transaction succeeded before retrying.

## 3. What if a batch check-in or batch collection partially fails?

- Review the **per-student results**: students marked successful do not need resubmission.
- Only retry students explicitly marked eligible for retry; for uncertain items, refresh the roster or billing ledger first.

## 4. Why was a leave request rejected with a conflict?

Leave actions enforce **all-or-nothing conflict protection**: if any attendance day in the requested period already has a *Present* check-in or another active leave, the entire request is rejected so nothing is partially applied. Resolve the conflicting day in **Daily Attendance** first, then resubmit.

## 5. Empty results vs. loading failures

- **No matching records (empty state)**: The server responded normally with zero matches—adjust your campus, date, or keyword filters.
- **Load failed / network error**: Check your connection and click **Retry**. **Never treat an unloaded or failed metric as zero.**
