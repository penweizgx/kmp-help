import type { DefaultTheme, LocaleSpecificConfig } from 'vitepress';

export const enUS: LocaleSpecificConfig<DefaultTheme.Config> & {
  label: string;
  link?: string;
} = {
  label: 'English',
  lang: 'en-US',
  link: '/en-US/',
  title: 'KMP Help Center',
  description: 'Online user manual for the KMP Academic & Campus Management Platform',
  themeConfig: {
    nav: [
      { text: 'Getting Started', link: '/en-US/guide/getting-started' },
      { text: 'Org & Academics', link: '/en-US/org/campus' },
      { text: 'Admissions', link: '/en-US/enrollment/admissions' },
      { text: 'Attendance', link: '/en-US/attendance/daily' },
      { text: 'Billing', link: '/en-US/billing/charge' },
      { text: 'FAQ', link: '/en-US/faq/' },
    ],
    sidebar: [
      {
        text: 'Getting Started',
        items: [
          { text: 'Sign In & Workspace', link: '/en-US/guide/getting-started' },
        ],
      },
      {
        text: 'Organization & Setup',
        items: [
          { text: 'Campus Management', link: '/en-US/org/campus' },
          { text: 'Campus Calendar', link: '/en-US/org/calendar' },
          { text: 'Data Dictionaries', link: '/en-US/org/dictionaries' },
        ],
      },
      {
        text: 'Staff & Permissions',
        items: [
          { text: 'Employees & Onboarding', link: '/en-US/staffing/employees' },
          { text: 'Roles & Permissions', link: '/en-US/staffing/roles' },
        ],
      },
      {
        text: 'Academics & Classes',
        items: [
          { text: 'Academic Terms', link: '/en-US/academic/terms' },
          { text: 'Classes & Rosters', link: '/en-US/academic/classes' },
        ],
      },
      {
        text: 'Admissions & Students',
        items: [
          { text: 'Admissions', link: '/en-US/enrollment/admissions' },
          { text: 'Student Profiles', link: '/en-US/enrollment/students' },
          { text: 'Guardian Lookup', link: '/en-US/enrollment/guardians' },
        ],
      },
      {
        text: 'Student Attendance',
        items: [
          { text: 'Daily Attendance', link: '/en-US/attendance/daily' },
          { text: 'Leave Management', link: '/en-US/attendance/leave' },
        ],
      },
      {
        text: 'Student Billing',
        items: [
          { text: 'Billing Settings', link: '/en-US/billing/settings' },
          { text: 'Collect Payment', link: '/en-US/billing/charge' },
          { text: 'Batch Collection', link: '/en-US/billing/batch' },
          { text: 'Student Billing Profiles', link: '/en-US/billing/students' },
          { text: 'Deposits', link: '/en-US/billing/deposits' },
          { text: 'Monthly Fees', link: '/en-US/billing/monthly' },
          { text: 'Billing Records', link: '/en-US/billing/records' },
        ],
      },
      {
        text: 'FAQ',
        items: [
          { text: 'Troubleshooting & FAQ', link: '/en-US/faq/' },
        ],
      },
    ],
    outline: {
      level: [2, 3],
      label: 'On this page',
    },
    docFooter: {
      prev: 'Previous page',
      next: 'Next page',
    },
    lastUpdated: {
      text: 'Last updated',
    },
    langMenuLabel: 'Change language',
  },
};
