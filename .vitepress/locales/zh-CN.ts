import type { DefaultTheme, LocaleSpecificConfig } from 'vitepress';

export const zhCN: LocaleSpecificConfig<DefaultTheme.Config> & {
  label: string;
  link?: string;
} = {
  label: '简体中文',
  lang: 'zh-CN',
  title: 'KMP 用户帮助中心',
  description: 'KMP 教务与机构管理平台在线操作手册',
  themeConfig: {
    nav: [
      { text: '快速开始', link: '/guide/getting-started' },
      { text: '机构与教务', link: '/org/campus' },
      { text: '招生与学籍', link: '/enrollment/admissions' },
      { text: '学生考勤', link: '/attendance/daily' },
      { text: '财务收费', link: '/billing/charge' },
      { text: '常见问题', link: '/faq/' },
    ],
    sidebar: [
      {
        text: '快速开始',
        items: [
          { text: '登录与工作台', link: '/guide/getting-started' },
        ],
      },
      {
        text: '机构与基础配置',
        items: [
          { text: '校区管理与配置', link: '/org/campus' },
          { text: '校区工作日历', link: '/org/calendar' },
          { text: '数据字典配置', link: '/org/dictionaries' },
        ],
      },
      {
        text: '人员与权限管理',
        items: [
          { text: '员工管理与入职', link: '/staffing/employees' },
          { text: '角色与权限管理', link: '/staffing/roles' },
        ],
      },
      {
        text: '教务与班级管理',
        items: [
          { text: '学期管理', link: '/academic/terms' },
          { text: '班级管理与名册', link: '/academic/classes' },
        ],
      },
      {
        text: '招生与学生档案',
        items: [
          { text: '招生登记', link: '/enrollment/admissions' },
          { text: '学生档案与分班', link: '/enrollment/students' },
          { text: '家长联系查询', link: '/enrollment/guardians' },
        ],
      },
      {
        text: '学生考勤',
        items: [
          { text: '班级日考勤', link: '/attendance/daily' },
          { text: '请假管理', link: '/attendance/leave' },
        ],
      },
      {
        text: '财务与收费管理',
        items: [
          { text: '收费设置', link: '/billing/settings' },
          { text: '收费办理', link: '/billing/charge' },
          { text: '批量收费', link: '/billing/batch' },
          { text: '学生收费档案', link: '/billing/students' },
          { text: '预收款管理', link: '/billing/deposits' },
          { text: '月度费用处理', link: '/billing/monthly' },
          { text: '收费记录', link: '/billing/records' },
        ],
      },
      {
        text: '常见问题',
        items: [
          { text: '常见问题与排查', link: '/faq/' },
        ],
      },
    ],
    outline: {
      level: [2, 3],
      label: '本页目录',
    },
    docFooter: {
      prev: '上一页',
      next: '下一页',
    },
    lastUpdated: {
      text: '最后更新于',
    },
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '菜单',
    returnToTopLabel: '回到顶部',
    langMenuLabel: '切换语言',
  },
};
