# Employees & Onboarding

**Target roles**: Tenant Admin & HQ Operator (assign Campus Admins and manage org-wide staff); Campus Admin (manage campus staff and teaching assignments).

Go to **Organization & Staff → Employees** to search staff by unit (HQ / Campus), status, or keyword (name / phone / employee ID), and complete end-to-end onboarding.

<LocaleImage
  src="staffing/employees.webp"
  alt="Employees List"
  caption="Employees: filter active staff by campus and status, then open details to link accounts, grant roles, or assign classes"
/>

## 1. Four-Step Onboarding Flow

1. **Create employee profile**: Click **New Employee**, enter name, unique mobile number, gender, and home unit (HQ or Campus).
2. **Link login account**: Open employee details and click **Link Account**. If the mobile number is not yet registered, the system creates an account automatically; otherwise it links the existing account.
3. **Grant explicit role**: Assign an operational role (such as *HQ Operator*, *Campus Admin*, or *Campus Finance*).
4. **Assign teaching classes (for teachers)**: Click **Assign Teaching**, select class, teaching type (*Head Teacher*, *Teacher*, or *Life Teacher*), and effective start date. The corresponding teacher role is derived automatically.

## 2. Transfers, Release & Resignation

- **Transfer**: Changing a staff member's unit clears previous department links while preserving teaching segments.
- **Release teaching**: Ends the teaching segment (defaulting to yesterday) and immediately revokes derived teacher access.
- **Resign**: Terminal action that closes all open teaching segments and unlinks the employee's login access to this organization.

::: warning Important
- Holding a role does not grant unrestricted access to all classes—daily attendance and rosters are scoped by **authorized campus** and **active teaching assignments**.
- Derived teacher roles cannot be manually granted; they are always governed by teaching assignments.
:::
