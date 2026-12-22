# KMP 帮助文档编写兼真实业务与权限走查报告（租户 `1000003` 星辰教育集团）

> 本文档记录在基于 `1000003`（星辰教育集团）撰写中英文在线用户帮助手册与自动化 WebP 抓图过程中，同步执行的真实接口流转测试、多角色 RBAC 权限核对、已发现并修复的缺陷，以及后续可优化项。

---

## 一、测试与文档演示角色配置（面向机构终端用户）

全部非平台管理岗位均通过真实后端 API（`POST /api/identity/roles/adopt-template`、`POST /api/auth/register`、`POST /api/staffing/employees`、`/account-link`、`/teachings`）在 `1000003` 上创建与验证：

| 岗位角色 | 角色码 / 来源 | 演示姓名 | 所属单位 / 任教班级 | 权限边界验证结果 |
| :--- | :--- | :--- | :--- | :--- |
| **租户管理员** | `tenant-admin`（内置全集） | 系统管理员 | 星辰教育集团（总部） | ✅ 可管理角色模板采用与权限微调，持有全租户 75 项权限 |
| **总部操作员** | `hq-operator`（`tpl.hq-operator`） | 周总办 | 星辰教育集团（总部） | ✅ 持有 42 项权限：可建校区、配置校区管理员与集团基线，只读监管各校区业务；`POST /roles/adopt-template` 返回 `403` |
| **校区管理员** | `campus-admin`（`tpl.campus-admin`） | 陈园长 | 启智示范园 | ✅ 持有 47 项权限：可办理招生/建档/分班/员工入职/考勤请假/校区校历，工作台不再展示「收费办理」；`POST /roles/adopt-template` 返回 `403` |
| **班主任老师** | `teacher-head`（任教自动派生） | 林班主任 | 启智示范园 · 大一班（班主任） | ✅ 持有 15 项权限：仅见工作台/学生/教务/考勤；对本班学生签到与直接登记请假 `200`；对非本班学生操作返回 `403`；访问员工列表返回 `403` |
| **班级老师** | `teacher`（任教自动派生） | 王老师 | 启智示范园 · 大一班（普通老师） | ✅ 持有 10 项权限：可查看本班名册与考勤；尝试直接登记请假返回 `403`；访问员工列表返回 `403` |
| **校区财务** | `campus-finance`（`tpl.campus-finance`） | 赵财务 | 启智示范园 | ✅ 持有 19 项权限：覆盖 7 个收费业务页面与必要学籍/班级只读；访问员工列表返回 `403` |

---

## 二、走查中发现并已修复的问题

| 编号 | 模块 | 严重度 | 现象与根因 | 处理与验证 |
| :--- | :--- | :--- | :--- | :--- |
| **QA-01** | 后端 `identity-access` | 🔴 阻塞 | 平台出厂模板仅有 `tenant-admin` 与 3 个教师模板，缺少总部操作员、校区管理员、校区财务等标准岗位模板，导致新租户无法按最小权限分配岗位 | 已在 `BuiltinRoleTemplates.kt` 补齐 `tpl.hq-operator`、`tpl.campus-admin`、`tpl.campus-finance` 并通过 `RoleTemplateRegistrarIT` / `RoleApiIT`（18/18）及线上 `1000003` 采用验证 |
| **QA-02** | 后端 `identity-access` | 🔴 高危 | 3 个教师派生模板（`tpl.teacher-head` / `tpl.teacher` / `tpl.teacher-life`）仅绑定了 `staff:employee:list`，缺少考勤/请假/班级/名册权限且多出员工列表查看权限 | 已移除 `staff:employee:list`，按岗位补齐 15 / 10 / 7 项教学考勤权限并实测验证（教师访问 `/api/staffing/employees` 返回 `403`，班主任签到与请假均 `200`） |
| **QA-03** | 存量库迁移 `kmp_tenant_1000003` | 🔴 阻塞 | `GET /api/identity/campuses` 返回 HTTP `500`（`t_employee_campus_grant` 表缺失），且 `t_student.campus_id` 缺失，连锁导致考勤页拿不到授权校区 | 已对 `kmp_tenant_1000003` 补跑幂等迁移 `V006__student_campus.sql` 与 `V007__campus_grant.sql`，复测 `/api/identity/campuses` 恢复 `200` |
| **QA-04** | 前端 `billing/access.ts` | 🟡 中 | `BillingCharge` 页面权限误判为 `billing:campus:read`，导致无直接收费权限的校区管理员/总部操作员在工作台仍看到「收费办理」主按钮 | 已修正为 `BILLING_ACCESS.charge`（`billing:charge:write`），前端单测 `7/7` 通过 |
| **QA-05** | 前端 `preferences.ts` | 🟢 低 | 登录后顶部工具栏 `languageToggle: false`，多语言用户仅能在登录页切换语言 | 已改为 `languageToggle: true`，登录后可随时在顶部栏切换中英文 |
| **QA-06** | 后端启动参数 | 🟡 中 | 本地启动 `kmp3` 未开启 `--kmp.calendar.v2.enabled=true`，导致工作台「近期安排 · 校区日历」卡片报错显示「重试」 | 已携带 `--kmp.calendar.v2.enabled=true` 重启，日历卡片与校区日历页均正常加载 |

---

## 三、真实业务闭环验证记录

1. **招生/学籍 → 分班 → 考勤 → 请假闭环**：
   - 以 `陈园长` 在启智示范园注册 3 名专用演示学生（林小禾 `100000303912`、周明远 `100000303913`、陈思语 `100000303914`）并入班「大一班」（`validFrom: 2026-09-01`），全部 `200`。
   - 以 `林班主任` 为林小禾执行今日签到（`SIGN_IN`）、为周明远直接登记病假（`SICK_LEAVE`），全部 `200`；大一班日考勤统计实时更新为 `应考勤 38 / 到校 1 / 请假 1 / 待签 36`。
2. **全站页面零 5xx 巡检**：
   - 自动化抓图脚本遍历全部 21 个终端用户场景（中英文共 42 张 WebP 截图），全程监听服务端响应，确认无任何 `5xx` 异常。

---

## 四、后续建议关注项（非阻塞）

1. **总部操作员授角色防提权护栏**：总部操作员持有 `staff:employee:grant-role` 用于配置校区管理员，建议后端补充显式守卫：非 `tenant-admin` 不得授出或撤销 `tenant-admin` 角色。
2. **英文界面文案覆盖核对**：抓图过程中发现少数页面（如角色管理、校区列表、部分工作台卡片）在切换 `en-US` 时仍有少量中文硬编码或待补齐英文翻译键，后续可结合生成的 `en-US/*.webp` 截图逐页补全前端英文国际化。
3. **老租户上线升级检查清单**：正式环境升级时，请确保所有存量 `kmp_tenant_*` 库均已执行 `V006` 与 `V007` 迁移，并核对是否启用 `kmp.calendar.v2.enabled=true`。
