import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { chromium, type Page } from 'playwright';

import {
  SCREENSHOT_SCENES,
  SUPPORTED_LOCALES,
  type DocLocale,
  type DocRole,
  type ScreenshotScene,
} from './screenshots.manifest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_BASE = path.join(ROOT_DIR, 'docs/public/screenshots');

function loadEnvFile(filePath: string) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined || process.env[key] === '') {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.join(ROOT_DIR, '.env'));

const BASE_URL = (process.env.KMP_DOCS_BASE_URL || 'http://localhost:5999').replace(
  /\/+$/,
  '',
);
const TENANT_NAME = process.env.KMP_DOCS_TENANT_NAME || '星辰教育集团';

interface Credentials {
  phone: string;
  password: string;
}

function getCredentials(role: DocRole): Credentials | null {
  const map: Record<Exclude<DocRole, 'public'>, [string, string]> = {
    admin: ['KMP_DOCS_ADMIN_PHONE', 'KMP_DOCS_ADMIN_PASSWORD'],
    hq: ['KMP_DOCS_HQ_PHONE', 'KMP_DOCS_HQ_PASSWORD'],
    campusAdmin: ['KMP_DOCS_CAMPUS_ADMIN_PHONE', 'KMP_DOCS_CAMPUS_ADMIN_PASSWORD'],
    headTeacher: ['KMP_DOCS_HEAD_TEACHER_PHONE', 'KMP_DOCS_HEAD_TEACHER_PASSWORD'],
    teacher: ['KMP_DOCS_TEACHER_PHONE', 'KMP_DOCS_TEACHER_PASSWORD'],
    finance: ['KMP_DOCS_FINANCE_PHONE', 'KMP_DOCS_FINANCE_PASSWORD'],
  };
  if (role === 'public') return null;
  const [phoneKey, passKey] = map[role];
  const phone = process.env[phoneKey] || process.env.KMP_DOCS_PHONE || '';
  const password = process.env[passKey] || process.env.KMP_DOCS_PASSWORD || '';
  if (!phone || !password) return null;
  return { phone, password };
}

const requestedLocales = (process.env.KMP_DOCS_LOCALES || SUPPORTED_LOCALES.join(','))
  .split(',')
  .map((s) => s.trim())
  .filter((s): s is DocLocale => SUPPORTED_LOCALES.includes(s as DocLocale));

const requestedSceneIds = (process.env.KMP_DOCS_SCENES || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const LOCALE_MENU_LABEL: Record<DocLocale, string> = {
  'zh-CN': '简体中文',
  'en-US': 'English',
};

function findCwebp(): string {
  const candidates = ['/opt/local/bin/cwebp', '/opt/homebrew/bin/cwebp', '/usr/local/bin/cwebp', 'cwebp'];
  for (const bin of candidates) {
    try {
      execFileSync(bin, ['-version'], { stdio: 'ignore' });
      return bin;
    } catch {
      // try next
    }
  }
  throw new Error('未找到 cwebp 命令，请安装 libwebp 以输出压缩 WebP 截图。');
}

const CWEBP_BIN = findCwebp();

function buildUrl(route: string): string {
  if (route.startsWith('http://') || route.startsWith('https://')) {
    return route;
  }
  const normalized = route.startsWith('/') ? route : `/${route}`;
  return `${BASE_URL}${normalized}`;
}

async function waitForPageStable(page: Page, settleMs = 600) {
  await page.waitForLoadState('domcontentloaded');
  await page
    .waitForFunction(
      () => {
        const splash = document.querySelector('#__app-loading__');
        const splashGone =
          !splash ||
          splash.classList.contains('hidden') ||
          getComputedStyle(splash).display === 'none' ||
          getComputedStyle(splash).opacity === '0';
        const app = document.querySelector('#app');
        const hasContent = Boolean(app && app.textContent?.trim().length);
        return splashGone && hasContent;
      },
      undefined,
      { timeout: 30000 },
    )
    .catch(() => {});
  await page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
  await page
    .waitForFunction(
      () => {
        const spinners = document.querySelectorAll(
          '.ant-spin-spinning, [aria-busy="true"]',
        );
        return spinners.length === 0;
      },
      undefined,
      { timeout: 10000 },
    )
    .catch(() => {});
  await page.waitForTimeout(settleMs);
}

async function detectRenderedLocale(page: Page): Promise<DocLocale | 'unknown'> {
  return page.evaluate(() => {
    const text = document.body.innerText || '';
    if (
      text.includes('工作台') ||
      text.includes('欢迎回来') ||
      text.includes('请输入手机号')
    ) {
      return 'zh-CN';
    }
    if (
      text.includes('Workspace') ||
      text.includes('Welcome Back') ||
      text.includes('Please enter mobile number')
    ) {
      return 'en-US';
    }
    return 'unknown';
  });
}

async function switchAppLocale(page: Page, locale: DocLocale) {
  const current = await detectRenderedLocale(page);
  if (current === locale) {
    return;
  }

  const menuLabel = LOCALE_MENU_LABEL[locale];

  // 方式 1：点击顶部栏或登录页右上角 LanguageToggle 按钮（lucide-languages 图标）
  const langButton = page
    .locator(
      'button:has(svg.lucide-languages), button:has(svg[class*="languages"]), button:has(path[d*="m5 8 6 6"])',
    )
    .first();

  if (await langButton.isVisible({ timeout: 3000 }).catch(() => false)) {
    await langButton.click();
    const menuItem = page
      .locator(`[role="menuitemradio"]:has-text("${menuLabel}"), [role="menuitem"]:has-text("${menuLabel}")`)
      .first();
    if (await menuItem.isVisible({ timeout: 3000 }).catch(() => false)) {
      await menuItem.click();
      await page
        .waitForFunction(
          (target: string) => {
            const text = document.body.innerText || '';
            return target === 'zh-CN'
              ? text.includes('工作台') || text.includes('欢迎回来')
              : text.includes('Workspace') || text.includes('Welcome Back');
          },
          locale,
          { timeout: 6000 },
        )
        .catch(() => {});
      await waitForPageStable(page, 500);
      if ((await detectRenderedLocale(page)) === locale) {
        return;
      }
    }
  }

  // 方式 2：兜底写入 Vben StorageManager 格式并刷新
  await page.evaluate((targetLocale) => {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      if (key.endsWith('preferences-locale')) {
        try {
          const parsed = JSON.parse(localStorage.getItem(key) || '{}');
          if (parsed && typeof parsed === 'object' && 'value' in parsed) {
            parsed.value = targetLocale;
            localStorage.setItem(key, JSON.stringify(parsed));
          } else {
            localStorage.setItem(key, JSON.stringify({ value: targetLocale }));
          }
        } catch {
          localStorage.setItem(key, JSON.stringify({ value: targetLocale }));
        }
      } else if (key.endsWith('preferences')) {
        try {
          const parsed = JSON.parse(localStorage.getItem(key) || '{}');
          if (parsed && typeof parsed === 'object') {
            if (parsed.value?.app) {
              parsed.value.app.locale = targetLocale;
            } else if (parsed.app) {
              parsed.app.locale = targetLocale;
            }
            localStorage.setItem(key, JSON.stringify(parsed));
          }
        } catch {
          // ignore
        }
      }
    }
  }, locale);

  await page.reload({ waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => {});
  await waitForPageStable(page, 600);
}

async function performLogin(page: Page, creds: Credentials) {
  console.log(`  [login] ${creds.phone} -> /auth/login`);
  await page.goto(buildUrl('/auth/login'), { waitUntil: 'domcontentloaded' });
  await waitForPageStable(page, 600);

  const phoneInput = page
    .locator('input[name="phone"], input[id="phone"], input[type="text"], input:not([type])')
    .first();
  const passwordInput = page
    .locator('input[name="password"], input[id="password"], input[type="password"]')
    .first();

  await phoneInput.waitFor({ state: 'visible', timeout: 15000 });
  await phoneInput.fill(creds.phone);
  await passwordInput.fill(creds.password);

  const submitButton = page
    .locator('button[type="submit"], button[aria-label="login"], button:has-text("登录"), button:has-text("Login")')
    .first();
  if (await submitButton.isVisible({ timeout: 3000 }).catch(() => false)) {
    await submitButton.click();
  } else {
    await passwordInput.press('Enter');
  }

  await page.waitForURL((url) => !url.pathname.includes('/auth/login'), {
    timeout: 20000,
  });
  await waitForPageStable(page, 800);
  console.log(`  [login] landed on ${page.url()}`);

  if (page.url().includes('/auth/select-tenant')) {
    if (TENANT_NAME) {
      const target = page.getByText(TENANT_NAME).first();
      await target.click({ timeout: 10000 });
    } else {
      const firstCard = page
        .locator('main button, [role="button"], .cursor-pointer')
        .first();
      await firstCard.click({ timeout: 10000 });
    }
    await page.waitForURL((url) => !url.pathname.includes('/auth/select-tenant'), {
      timeout: 15000,
    });
    await waitForPageStable(page, 800);
  }
}

async function verifyExpectedText(
  page: Page,
  scene: ScreenshotScene,
  locale: DocLocale,
) {
  const candidates = scene.expectText?.[locale];
  if (!candidates || candidates.length === 0) return;

  const matched = await page
    .waitForFunction(
      (texts: string[]) => {
        const content = document.body.innerText || '';
        return texts.some((t) => content.includes(t));
      },
      candidates,
      { timeout: 10000 },
    )
    .then(() => true)
    .catch(() => false);

  if (!matched) {
    console.warn(
      `[warn] 场景 ${scene.id} (${locale}) 未检测到预期关键字 [${candidates.join(' / ')}]，请人工核对截图内容。`,
    );
  }
}

async function captureWebp(page: Page, targetPath: string, fullPage: boolean) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const tmpPng = path.join(
    os.tmpdir(),
    `kmp-doc-${Date.now()}-${Math.random().toString(36).slice(2)}.png`,
  );
  try {
    await page.screenshot({
      path: tmpPng,
      fullPage,
      animations: 'disabled',
    });
    execFileSync(
      CWEBP_BIN,
      ['-q', '82', '-m', '6', '-quiet', tmpPng, '-o', targetPath],
      { stdio: 'inherit' },
    );
  } finally {
    if (fs.existsSync(tmpPng)) {
      fs.unlinkSync(tmpPng);
    }
  }
}

async function captureSingleScene(
  page: Page,
  scene: ScreenshotScene,
  locale: DocLocale,
) {
  await page.goto(buildUrl(scene.route), { waitUntil: 'domcontentloaded', timeout: 30000 });
  await waitForPageStable(page, scene.settleMs ?? 800);
  await switchAppLocale(page, locale);

  const renderedLocale = await detectRenderedLocale(page);
  if (renderedLocale !== 'unknown' && renderedLocale !== locale) {
    throw new Error(
      `语言切换校验失败：场景 ${scene.id} 期望 ${locale}，但界面仍为 ${renderedLocale}`,
    );
  }

  if (scene.beforeCapture) {
    await scene.beforeCapture(page, locale);
    await waitForPageStable(page, 400);
  }
  await verifyExpectedText(page, scene, locale);

  const targetPath = path.join(OUTPUT_BASE, locale, scene.output);
  await captureWebp(page, targetPath, scene.fullPage ?? false);
  const sizeKb = (fs.statSync(targetPath).size / 1024).toFixed(1);

  console.log(
    `[ok] ${locale} | ${scene.role} | ${scene.id} -> ${path.relative(ROOT_DIR, targetPath)} (${sizeKb} KB)`,
  );
}

async function launchBrowser() {
  const customExecutable = process.env.KMP_DOCS_CHROME_EXECUTABLE;
  if (customExecutable) {
    return chromium.launch({ headless: true, executablePath: customExecutable });
  }
  try {
    return await chromium.launch({ headless: true });
  } catch {
    try {
      return await chromium.launch({ headless: true, channel: 'chrome' });
    } catch {
      const cacheRoot = path.join(
        process.env.HOME || '',
        'Library/Caches/ms-playwright',
      );
      if (fs.existsSync(cacheRoot)) {
        const dirs = fs
          .readdirSync(cacheRoot)
          .filter((d) => d.startsWith('chromium-'))
          .sort()
          .reverse();
        for (const dir of dirs) {
          const candidates = [
            path.join(
              cacheRoot,
              dir,
              'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
            ),
            path.join(
              cacheRoot,
              dir,
              'chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
            ),
            path.join(
              cacheRoot,
              dir,
              'chrome-mac/Chromium.app/Contents/MacOS/Chromium',
            ),
          ];
          for (const candidate of candidates) {
            if (fs.existsSync(candidate)) {
              return chromium.launch({
                headless: true,
                executablePath: candidate,
              });
            }
          }
        }
      }
      throw new Error(
        '未找到可用的 Chromium/Chrome，请运行 `pnpm exec playwright install chromium` 或设置 KMP_DOCS_CHROME_EXECUTABLE。',
      );
    }
  }
}

async function main() {
  const scenes =
    requestedSceneIds.length > 0
      ? SCREENSHOT_SCENES.filter((s) => requestedSceneIds.includes(s.id))
      : SCREENSHOT_SCENES;

  if (scenes.length === 0) {
    console.error('没有匹配到任何截图场景，请检查 KMP_DOCS_SCENES 配置。');
    process.exit(1);
  }

  console.log(`目标地址: ${BASE_URL}`);
  console.log(`目标语言: ${requestedLocales.join(', ')}`);
  console.log(`待截场景: ${scenes.map((s) => `${s.id}(${s.role})`).join(', ')}`);

  // 按角色分组，减少重复登录
  const rolesInOrder: DocRole[] = [];
  for (const scene of scenes) {
    if (!rolesInOrder.includes(scene.role)) rolesInOrder.push(scene.role);
  }

  const browser = await launchBrowser();
  const serverErrors: string[] = [];

  try {
    for (const role of rolesInOrder) {
      const roleScenes = scenes.filter((s) => s.role === role);
      const creds = getCredentials(role);
      if (role !== 'public' && !creds) {
        console.warn(
          `[skip] 角色 ${role} 未配置账号密码，跳过场景: ${roleScenes.map((s) => s.id).join(', ')}`,
        );
        continue;
      }

      const context = await browser.newContext({
        viewport: { width: 1280, height: 800 },
        deviceScaleFactor: 1,
        colorScheme: 'light',
        locale: requestedLocales[0] || 'zh-CN',
      });
      const page = await context.newPage();

      page.on('response', (res) => {
        if (res.status() >= 500) {
          serverErrors.push(`[${role}] ${res.status()} ${res.url()}`);
        }
      });

      if (role !== 'public' && creds) {
        await performLogin(page, creds);
      }

      // 按语言成批截取：先完成该角色的全部 zh-CN，再统一切一次语言完成 en-US，避免频繁来回切换导致串语
      for (const locale of requestedLocales) {
        for (const scene of roleScenes) {
          await captureSingleScene(page, scene, locale);
        }
      }

      await context.close();
    }
  } finally {
    await browser.close();
  }

  if (serverErrors.length > 0) {
    console.error('\n[error] 业务接口出现 5xx 错误（同时暴露业务异常）：');
    for (const err of serverErrors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log('\nWebP 截图捕获完成！');
}

main().catch((error) => {
  console.error('[fatal] 截图脚本执行失败:', error);
  process.exit(1);
});
