import type { Page } from 'playwright';

export type DocLocale = 'zh-CN' | 'en-US';

export type DocRole =
  | 'public'
  | 'admin'
  | 'hq'
  | 'campusAdmin'
  | 'headTeacher'
  | 'teacher'
  | 'finance';

export interface ScreenshotScene {
  /** 场景唯一 ID，可用于 KMP_DOCS_SCENES 过滤 */
  id: string;
  /** 输出相对路径（位于 docs/public/screenshots/{locale}/ 下，统一 .webp） */
  output: string;
  /** 执行该场景截图使用的角色视角 */
  role: DocRole;
  /** 目标路由（相对于 KMP_DOCS_BASE_URL） */
  route: string;
  /** 各语言下用于确认页面已切换到目标语言的期望文本（命中任意一项即可） */
  expectText?: Record<DocLocale, string[]>;
  /** 截图前可选交互（例如点击某个 tab、打开弹窗/抽屉） */
  beforeCapture?: (page: Page, locale: DocLocale) => Promise<void>;
  /** 截图前的额外等待时间（毫秒），确保表格与图表渲染稳定 */
  settleMs?: number;
  /** 是否截全页，默认 false（固定 1280x800 视口更适合帮助文档排版） */
  fullPage?: boolean;
}

export const SUPPORTED_LOCALES: DocLocale[] = ['zh-CN', 'en-US'];

export const SCREENSHOT_SCENES: ScreenshotScene[] = [
  // Batch 1: 快速开始 + 学生考勤
  {
    id: 'login',
    output: 'guide/login.webp',
    role: 'public',
    route: '/auth/login',
    expectText: {
      'zh-CN': ['欢迎回来', '登录', '手机号'],
      'en-US': ['Welcome Back', 'Login', 'Remember Me'],
    },
    settleMs: 500,
  },
  {
    id: 'workspace',
    output: 'guide/workspace.webp',
    role: 'campusAdmin',
    route: '/',
    expectText: {
      'zh-CN': ['工作台', '启智示范园'],
      'en-US': ['Workspace', 'Dashboard', 'Home'],
    },
    settleMs: 900,
  },
  {
    id: 'attendance-daily',
    output: 'attendance/daily-roster.webp',
    role: 'headTeacher',
    route: '/attendance/daily',
    expectText: {
      'zh-CN': ['班级日考勤', '日考勤名册', '大一班'],
      'en-US': ['Daily attendance', 'Daily attendance roster', 'Expected'],
    },
    settleMs: 1000,
  },
  {
    id: 'attendance-leave',
    output: 'attendance/leave-list.webp',
    role: 'headTeacher',
    route: '/attendance/leave',
    expectText: {
      'zh-CN': ['请假管理', '请假申请', '请假记录'],
      'en-US': ['Leave management', 'Leave requests', 'Leave records'],
    },
    settleMs: 1000,
  },

  // Batch 2: 机构与配置 + 人员与权限 + 教务与班级
  {
    id: 'org-campus',
    output: 'org/campus.webp',
    role: 'hq',
    route: '/org/campus',
    expectText: {
      'zh-CN': ['校区', '阳光示范园', '启智示范园'],
      'en-US': ['Campus', 'Campuses', 'Organization'],
    },
    settleMs: 900,
  },
  {
    id: 'org-calendar',
    output: 'org/calendar.webp',
    role: 'campusAdmin',
    route: '/org/calendar',
    expectText: {
      'zh-CN': ['日历', '启智示范园'],
      'en-US': ['Calendar', 'Working day', 'Holiday'],
    },
    settleMs: 900,
  },
  {
    id: 'org-dictionaries',
    output: 'org/dictionaries.webp',
    role: 'hq',
    route: '/system/dictionaries',
    expectText: {
      'zh-CN': ['字典', '数据字典'],
      'en-US': ['Dictionary', 'Dictionaries'],
    },
    settleMs: 900,
  },
  {
    id: 'staffing-employees',
    output: 'staffing/employees.webp',
    role: 'campusAdmin',
    route: '/staffing/employee',
    expectText: {
      'zh-CN': ['员工', '陈园长', '林班主任'],
      'en-US': ['Employee', 'Employees', 'Staff'],
    },
    settleMs: 900,
  },
  {
    id: 'staffing-roles',
    output: 'staffing/roles.webp',
    role: 'admin',
    route: '/permission/roles',
    expectText: {
      'zh-CN': ['角色', '租户管理员', '总部操作员'],
      'en-US': ['Role', 'Roles', 'Permissions'],
    },
    settleMs: 900,
  },
  {
    id: 'academic-terms',
    output: 'academic/terms.webp',
    role: 'hq',
    route: '/clazz/term',
    expectText: {
      'zh-CN': ['学期', '2026秋季学期'],
      'en-US': ['Term', 'Terms', '2026'],
    },
    settleMs: 900,
  },
  {
    id: 'academic-classes',
    output: 'academic/classes.webp',
    role: 'campusAdmin',
    route: '/clazz/list',
    expectText: {
      'zh-CN': ['班级', '大一班'],
      'en-US': ['Class', 'Classes'],
    },
    settleMs: 900,
  },

  // Batch 3: 招生与学生档案
  {
    id: 'enrollment-admissions',
    output: 'enrollment/admissions.webp',
    role: 'campusAdmin',
    route: '/enrollment/admissions',
    expectText: {
      'zh-CN': ['招生登记', '新增登记'],
      'en-US': ['Admissions', 'Registration'],
    },
    settleMs: 900,
  },
  {
    id: 'enrollment-students',
    output: 'enrollment/students.webp',
    role: 'campusAdmin',
    route: '/enrollment/student',
    expectText: {
      'zh-CN': ['学生档案', '林小禾'],
      'en-US': ['Student', 'Students'],
    },
    settleMs: 900,
  },
  {
    id: 'enrollment-guardians',
    output: 'enrollment/guardians.webp',
    role: 'campusAdmin',
    route: '/enrollment/guardian',
    expectText: {
      'zh-CN': ['家长联系查询', '查询'],
      'en-US': ['Guardian', 'Search'],
    },
    settleMs: 900,
  },

  // Batch 4: 财务与收费管理（赵财务 校区财务视角）
  {
    id: 'billing-settings',
    output: 'billing/settings.webp',
    role: 'finance',
    route: '/billing/settings',
    expectText: {
      'zh-CN': ['收费设置', '启智示范园'],
      'en-US': ['Billing Settings', 'Settings'],
    },
    settleMs: 900,
  },
  {
    id: 'billing-charge',
    output: 'billing/charge.webp',
    role: 'finance',
    route: '/billing/charge',
    expectText: {
      'zh-CN': ['收费办理', '启智示范园'],
      'en-US': ['Collect Payment', 'Payment'],
    },
    settleMs: 900,
  },
  {
    id: 'billing-batch',
    output: 'billing/batch.webp',
    role: 'finance',
    route: '/billing/batch',
    expectText: {
      'zh-CN': ['批量收费', '启智示范园'],
      'en-US': ['Batch Collection', 'Batch'],
    },
    settleMs: 900,
  },
  {
    id: 'billing-students',
    output: 'billing/students.webp',
    role: 'finance',
    route: '/billing/students',
    expectText: {
      'zh-CN': ['学生收费档案', '启智示范园'],
      'en-US': ['Student Billing Profiles', 'Student'],
    },
    settleMs: 900,
  },
  {
    id: 'billing-deposits',
    output: 'billing/deposits.webp',
    role: 'finance',
    route: '/billing/deposits',
    expectText: {
      'zh-CN': ['预收款', '启智示范园'],
      'en-US': ['Deposits', 'Deposit'],
    },
    settleMs: 900,
  },
  {
    id: 'billing-monthly',
    output: 'billing/monthly.webp',
    role: 'finance',
    route: '/billing/monthly',
    expectText: {
      'zh-CN': ['月度费用处理', '启智示范园'],
      'en-US': ['Monthly Fees', 'Monthly'],
    },
    settleMs: 900,
  },
  {
    id: 'billing-records',
    output: 'billing/records.webp',
    role: 'finance',
    route: '/billing/records',
    expectText: {
      'zh-CN': ['收费记录', '启智示范园'],
      'en-US': ['Billing Records', 'Records'],
    },
    settleMs: 900,
  },
];
