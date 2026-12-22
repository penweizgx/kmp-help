import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { SUPPORTED_LOCALES } from './screenshots.manifest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(ROOT_DIR, 'docs');
const SCREENSHOTS_DIR = path.join(DOCS_DIR, 'public/screenshots');

function walkMarkdownFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'public' || entry.name === 'node_modules') continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkMarkdownFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      results.push(fullPath);
    }
  }
  return results;
}

const LOCALE_IMAGE_RE = /<LocaleImage\b[^>]*\bsrc=["']([^"']+)["'][^>]*\/?>/g;

function main() {
  const mdFiles = walkMarkdownFiles(DOCS_DIR);
  const referenced = new Set<string>();

  for (const file of mdFiles) {
    const content = fs.readFileSync(file, 'utf8');
    let match: RegExpExecArray | null;
    while ((match = LOCALE_IMAGE_RE.exec(content)) !== null) {
      const normalized = match[1].replace(/^\/+/, '');
      referenced.add(normalized);
    }
  }

  if (referenced.size === 0) {
    console.log('未在文档中发现 <LocaleImage> 引用。');
    return;
  }

  const missing: string[] = [];
  for (const locale of SUPPORTED_LOCALES) {
    for (const img of referenced) {
      const fullPath = path.join(SCREENSHOTS_DIR, locale, img);
      if (!fs.existsSync(fullPath)) {
        missing.push(`${locale}/${img}`);
      }
    }
  }

  if (missing.length > 0) {
    console.error(`发现 ${missing.length} 张缺失的多语言截图：`);
    for (const item of missing) {
      console.error(`  - docs/public/screenshots/${item}`);
    }
    console.error(
      '\n请配置 user-docs/.env 后运行 `pnpm run screenshots:capture` 自动生成。',
    );
    process.exit(1);
  }

  console.log(
    `校验通过：共 ${referenced.size} 组截图在 [${SUPPORTED_LOCALES.join(', ')}] 下全部齐全。`,
  );
}

main();
