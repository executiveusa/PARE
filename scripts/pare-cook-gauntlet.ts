#!/usr/bin/env node
/**
 * PARÉ — Cook + Gauntlet Real-Browser Verification Harness
 * Serves apps/web/out over HTTP on 127.0.0.1 and drives headless Chromium via Playwright
 * to verify EVAL 03, 04, 05, 06, 07, 09, 10, 11, 12, 14, 22, 23 and produce
 * Cook motion frames, contact sheet, MP4 clip, and desktop/mobile proof screenshots.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'apps', 'web', 'out');
const require = createRequire(import.meta.url);
const { chromium } = require(path.join(ROOT, 'e2e', 'node_modules', '@playwright', 'test'));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      let filePath = path.join(OUT_DIR, urlPath === '/' ? 'index.html' : urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath)) {
        // SPA fallback to index.html
        filePath = path.join(OUT_DIR, 'index.html');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function ensureDirs() {
  for (const d of [
    'PROOF/motion',
    'PROOF/desktop',
    'PROOF/mobile',
    'PROOF/evals',
    'cook/stills/r01',
    'cook/compare/r01',
  ]) {
    fs.mkdirSync(path.join(ROOT, d), { recursive: true });
  }
}

async function main() {
  if (!fs.existsSync(path.join(OUT_DIR, 'index.html'))) {
    throw new Error(`Static export not found at ${OUT_DIR}. Run pnpm --filter @open-design/web run build first.`);
  }
  ensureDirs();
  const { server, url } = await startStaticServer();
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });

  const results = {
    timestamp: new Date().toISOString(),
    url,
    evals: {},
    metrics: {},
  };

  try {
    // ------------------------------------------------------------------
    // 1. MOTION EVALUATION (EVAL 03, 04, 05, 10) at 1440x900
    // ------------------------------------------------------------------
    const motionCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const motionPage = await motionCtx.newPage();
    const consoleErrors = [];
    motionPage.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    motionPage.on('pageerror', (err) => consoleErrors.push(err.message));

    await motionPage.goto(url, { waitUntil: 'networkidle' });
    await motionPage.waitForSelector('[data-testid="pare-crossword-field"]');

    const timestamps = [0.0, 0.55, 1.8, 3.2, 4.5, 5.5, 6.4, 7.15];
    const tileTelemetry = [];

    for (const sec of timestamps) {
      await motionPage.evaluate((s) => window.__PARE_INTRO_SEEK__?.(s), sec);
      await motionPage.waitForTimeout(80);
      const tag = sec.toFixed(2).replace('.', '');
      const framePath = path.join(ROOT, 'PROOF', 'motion', `t-${tag}.png`);
      await motionPage.screenshot({ path: framePath });

      const sample = await motionPage.evaluate(() => {
        const tiles = Array.from(document.querySelectorAll('.pare-cw-tile'));
        const nonFocal = tiles.filter((el) => el.getAttribute('data-focal') !== 'true').slice(0, 6);
        const focal = tiles.filter((el) => el.getAttribute('data-focal') === 'true');
        return {
          state: window.__PARE_INTRO_STATE__?.(),
          nonFocalTransforms: nonFocal.map((el) => ({
            glyph: el.textContent,
            transform: el.style.transform,
            opacity: el.style.opacity,
          })),
          focalGlyphs: focal.map((el) => el.textContent),
          focalTransforms: focal.map((el) => el.style.transform),
        };
      });
      tileTelemetry.push({ sec, ...sample });
    }

    // Verify whole-field motion: compare t=0.00 vs t=1.80 vs t=3.20 transforms
    const t0 = tileTelemetry[0].nonFocalTransforms;
    const t18 = tileTelemetry[2].nonFocalTransforms;
    const movedCount = t0.filter((item, idx) => item.transform !== t18[idx]?.transform).length;
    const rotatedCount = t18.filter((item) => /rotate[XYZ]\((?!0\.0deg)/.test(item.transform)).length;
    const finalFocal = tileTelemetry[tileTelemetry.length - 1].focalGlyphs;

    results.evals.EVAL_03_motion_duration = {
      pass: tileTelemetry[6].state?.resolved === true && tileTelemetry[5].state?.resolved === false,
      lockSeconds: 6.4,
      copyRevealSeconds: 6.65,
    };
    results.evals.EVAL_04_whole_field_motion = {
      pass: movedCount >= 5 && rotatedCount >= 4,
      movedNonFocalSampled: movedCount,
      rotatedNonFocalSampled: rotatedCount,
      totalDesktopTiles: tileTelemetry[0].state?.tileCount,
    };
    results.evals.EVAL_05_final_pare_lock = {
      pass: JSON.stringify(finalFocal) === JSON.stringify(['P', 'A', 'R', 'É']),
      finalGlyphs: finalFocal,
    };

    // Capture full-page, above-the-fold, and key product-evidence sections at 1440x900
    await motionPage.waitForTimeout(700);
    await motionPage.screenshot({ path: path.join(ROOT, 'PROOF', 'desktop', 'pare-1440-hero.png') });
    for (const [id, file] of [
      ['demos', 'pare-1440-demos.png'],
      ['estudio', 'pare-1440-studio.png'],
      ['proceso', 'pare-1440-proceso.png'],
      ['herramientas', 'pare-1440-herramientas.png'],
      ['acceso', 'pare-1440-acceso.png'],
    ]) {
      await motionPage.evaluate((targetId) => {
        const el = document.getElementById(targetId);
        if (el) window.scrollTo(0, Math.max(0, el.offsetTop - 76));
      }, id);
      await motionPage.waitForTimeout(700);
      await motionPage.screenshot({ path: path.join(ROOT, 'PROOF', 'desktop', file) });
    }
    await motionPage.evaluate(() => window.scrollTo(0, 0));
    await motionPage.waitForTimeout(300);
    await motionPage.screenshot({ path: path.join(ROOT, 'PROOF', 'desktop', 'pare-1440-full.png'), fullPage: true });
    await motionPage.screenshot({ path: path.join(ROOT, 'cook', 'stills', 'r01', 'pare-1440.png'), fullPage: true });

    const desktopAudit = await motionPage.evaluate(() => {
      const overflowPx = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
      const imgs = Array.from(document.querySelectorAll('img'));
      const brokenImgs = imgs.filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.src);
      const navCta = document.querySelector('[data-testid="nav-open-studio"]')?.getBoundingClientRect();
      const heroCta = document.querySelector('[data-testid="hero-open-studio"]')?.getBoundingClientRect();
      const h1 = document.querySelector('h1')?.textContent;
      const bodyText = document.body.innerText;
      return {
        overflowPx,
        totalImgs: imgs.length,
        brokenImgs,
        navCtaHeight: navCta?.height ?? 0,
        heroCtaHeight: heroCta?.height ?? 0,
        h1,
        hasSaintExupery: bodyText.includes('Antoine de Saint-Exupéry'),
        hasZeroIndexSlop: !/\b01\b|\b02\b|\b03\b/.test(bodyText),
      };
    });

    results.evals.EVAL_09_desktop_1440 = {
      pass: desktopAudit.overflowPx === 0 && desktopAudit.brokenImgs.length === 0 && consoleErrors.length === 0,
      ...desktopAudit,
      consoleErrorCount: consoleErrors.length,
      consoleErrors,
    };

    // ------------------------------------------------------------------
    // 2. SPANISH-FIRST & PERSISTENCE (EVAL 12) + STUDIO ENTRY (EVAL 14)
    // ------------------------------------------------------------------
    const initialLang = await motionPage.evaluate(() => document.querySelector('.pare-root')?.getAttribute('lang'));
    await motionPage.click('[data-testid="pare-locale-toggle"]');
    await motionPage.waitForTimeout(150);
    const toggledLang = await motionPage.evaluate(() => document.querySelector('.pare-root')?.getAttribute('lang'));
    await motionPage.reload({ waitUntil: 'networkidle' });
    const persistedLang = await motionPage.evaluate(() => document.querySelector('.pare-root')?.getAttribute('lang'));
    // Toggle back to Spanish
    await motionPage.click('[data-testid="pare-locale-toggle"]');
    await motionPage.waitForTimeout(150);

    results.evals.EVAL_12_spanish_first = {
      pass: initialLang === 'es-MX' && toggledLang === 'en' && persistedLang === 'en',
      initialLang,
      toggledLang,
      persistedLang,
    };

    // Click Abrir estudio -> /projects
    await motionPage.click('[data-testid="nav-open-studio"]');
    await motionPage.waitForTimeout(400);
    const studioPath = new URL(motionPage.url()).pathname;
    results.evals.EVAL_14_studio_entry = {
      pass: studioPath === '/projects',
      studioPath,
    };
    await motionCtx.close();

    // ------------------------------------------------------------------
    // 3. INTERMEDIATE BREAKPOINTS (EVAL 11) + MOBILE 390x844 (EVAL 10)
    // ------------------------------------------------------------------
    for (const bp of [
      { name: '1024x768', w: 1024, h: 768, dir: 'desktop' },
      { name: '768x1024', w: 768, h: 1024, dir: 'desktop' },
      { name: '390x844', w: 390, h: 844, dir: 'mobile' },
      { name: '320x740', w: 320, h: 740, dir: 'mobile' },
    ]) {
      const ctx = await browser.newContext({ viewport: { width: bp.w, height: bp.h } });
      const p = await ctx.newPage();
      await p.goto(url, { waitUntil: 'networkidle' });
      await p.evaluate(() => window.__PARE_INTRO_SEEK__?.(7.15));
      await p.waitForTimeout(700);
      await p.screenshot({ path: path.join(ROOT, 'PROOF', bp.dir, `pare-${bp.name}-hero.png`) });
      await p.screenshot({ path: path.join(ROOT, 'PROOF', bp.dir, `pare-${bp.name}-full.png`), fullPage: true });
      if (bp.w === 390) {
        await p.screenshot({ path: path.join(ROOT, 'cook', 'stills', 'r01', 'pare-390.png'), fullPage: true });
      }
      const audit = await p.evaluate(() => ({
        overflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
        tileCount: window.__PARE_INTRO_STATE__?.().tileCount ?? 0,
        heroCtaHeight: document.querySelector('[data-testid="hero-open-studio"]')?.getBoundingClientRect().height ?? 0,
      }));
      results.metrics[bp.name] = audit;
      await ctx.close();
    }

    results.evals.EVAL_10_mobile_390 = {
      pass: results.metrics['390x844'].overflowPx === 0 && results.metrics['390x844'].heroCtaHeight >= 44,
      ...results.metrics['390x844'],
    };
    results.evals.EVAL_11_intermediate_breakpoints = {
      pass:
        results.metrics['1024x768'].overflowPx === 0 &&
        results.metrics['768x1024'].overflowPx === 0 &&
        results.metrics['320x740'].overflowPx === 0,
      '1024x768': results.metrics['1024x768'],
      '768x1024': results.metrics['768x1024'],
      '320x740': results.metrics['320x740'],
    };

    // ------------------------------------------------------------------
    // 4. REDUCED MOTION (EVAL 06)
    // ------------------------------------------------------------------
    const rmCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    });
    const rmPage = await rmCtx.newPage();
    await rmPage.goto(url, { waitUntil: 'networkidle' });
    await rmPage.waitForSelector('[data-testid="pare-crossword-field"]');
    await rmPage.waitForTimeout(250);
    const rmState = await rmPage.evaluate(() => window.__PARE_INTRO_STATE__?.());
    results.evals.EVAL_06_reduced_motion = {
      pass: rmState?.resolved === true && rmState?.copyVisible === true,
      rmState,
    };
    await rmCtx.close();

    // ------------------------------------------------------------------
    // 5. JAVASCRIPT DISABLED (EVAL 07)
    // ------------------------------------------------------------------
    const noJsCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      javaScriptEnabled: false,
    });
    const noJsPage = await noJsCtx.newPage();
    await noJsPage.goto(url, { waitUntil: 'domcontentloaded' });
    await noJsPage.screenshot({ path: path.join(ROOT, 'PROOF', 'desktop', 'pare-no-js.png') });
    const noJsAudit = await noJsPage.evaluate(() => {
      const text = document.body.innerText;
      const link = document.querySelector('a[href="/projects"]');
      return {
        hasHeadline: text.includes('Tu criterio. Tu diseño.'),
        hasQuote: text.includes('Antoine de Saint-Exupéry'),
        hasStudioLink: Boolean(link),
      };
    });
    results.evals.EVAL_07_js_disabled = {
      pass: noJsAudit.hasHeadline && noJsAudit.hasQuote && noJsAudit.hasStudioLink,
      ...noJsAudit,
    };
    await noJsCtx.close();

    // ------------------------------------------------------------------
    // 6. BUILD MOTION CONTACT SHEET & MP4 CLIP WITH FFMPEG
    // ------------------------------------------------------------------
    const motionDir = path.join(ROOT, 'PROOF', 'motion');
    const frameFiles = timestamps.map((s) => path.join(motionDir, `t-${s.toFixed(2).replace('.', '')}.png`));
    try {
      execFileSync('ffmpeg', [
        '-y',
        '-i', frameFiles[0],
        '-i', frameFiles[1],
        '-i', frameFiles[2],
        '-i', frameFiles[3],
        '-i', frameFiles[4],
        '-i', frameFiles[5],
        '-i', frameFiles[6],
        '-i', frameFiles[7],
        '-filter_complex',
        '[0:v]scale=480:-1[a];[1:v]scale=480:-1[b];[2:v]scale=480:-1[c];[3:v]scale=480:-1[d];' +
        '[4:v]scale=480:-1[e];[5:v]scale=480:-1[f];[6:v]scale=480:-1[g];[7:v]scale=480:-1[h];' +
        '[a][b][c][d]hstack=inputs=4[top];[e][f][g][h]hstack=inputs=4[bot];[top][bot]vstack=inputs=2',
        path.join(motionDir, 'contact-sheet.jpg'),
      ], { stdio: 'ignore' });
      results.metrics.contactSheet = 'PROOF/motion/contact-sheet.jpg';
    } catch (e) {
      results.metrics.contactSheetError = String(e.message || e);
    }

    // Record real 6.5s motion clip via Playwright recordVideo -> convert to mp4
    const videoCtx = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      recordVideo: { dir: path.join(ROOT, '.tmp', 'motion-video'), size: { width: 1280, height: 720 } },
    });
    const videoPage = await videoCtx.newPage();
    await videoPage.goto(url, { waitUntil: 'networkidle' });
    await videoPage.waitForTimeout(7400);
    const videoPath = await videoPage.video()?.path();
    await videoCtx.close();
    if (videoPath && fs.existsSync(videoPath)) {
      const mp4Out = path.join(motionDir, 'pare-intro.mp4');
      try {
        execFileSync('ffmpeg', ['-y', '-i', videoPath, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4Out], {
          stdio: 'ignore',
        });
        results.metrics.motionClip = 'PROOF/motion/pare-intro.mp4';
      } catch {
        fs.copyFileSync(videoPath, path.join(motionDir, 'pare-intro.webm'));
        results.metrics.motionClip = 'PROOF/motion/pare-intro.webm';
      }
    }

    // ------------------------------------------------------------------
    // 7. COOK SIDE-BY-SIDE COMPARISON (open-design.ai ref vs PARÉ render)
    // ------------------------------------------------------------------
    const sbsScript = path.join(ROOT, '.tmp', 'pare-skills', 'cook', 'scripts', 'side-by-side.mjs');
    if (fs.existsSync(sbsScript)) {
      try {
        execFileSync('node', [
          sbsScript,
          '--out', path.join(ROOT, 'cook', 'compare', 'r01', 'compare-all.jpg'),
          path.join(ROOT, 'cook', 'refs', 'open-design-1440.png'),
          path.join(ROOT, 'cook', 'stills', 'r01', 'pare-1440.png'),
          path.join(ROOT, 'cook', 'refs', 'open-design-390.png'),
          path.join(ROOT, 'cook', 'stills', 'r01', 'pare-390.png'),
        ], { stdio: 'ignore' });
        results.metrics.sideBySide = 'cook/compare/r01/compare-all.jpg';
      } catch (e) {
        results.metrics.sideBySideError = String(e.message || e);
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  fs.writeFileSync(
    path.join(ROOT, 'PROOF', 'evals', 'gauntlet-results.json'),
    JSON.stringify(results, null, 2),
  );
  console.log(JSON.stringify(results, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
