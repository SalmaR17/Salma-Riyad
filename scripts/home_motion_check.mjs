import { chromium } from 'playwright';

const url = process.env.HOME_URL || 'https://salmar17.github.io/Salma-Riyad/';
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
try {
  const response = await page.goto(url + '?motionCheck=' + Date.now(), { waitUntil: 'domcontentloaded', timeout: 45000 });
  if (!response?.ok()) throw Error('Homepage returned ' + response?.status());
  const rotating = page.locator('.framer-headline-desktop h1 > span:nth-child(2) > span');
  await rotating.waitFor({ timeout: 15000 });
  const canvas = page.locator('.hero canvas').first();
  await canvas.waitFor({ timeout: 15000 });
  // Repeated samples prevent a momentary slide transition from counting as a permanently blank phrase.
  const seen = new Set();
  let blankStreak = 0;
  let maxBlankStreak = 0;
  for (let i = 0; i < 17; i++) {
    await page.waitForTimeout(500);
    const sample = await rotating.evaluate(el => ({
      text: el.textContent?.trim() || '',
      opacity: Number(getComputedStyle(el).opacity),
      visible: el.getBoundingClientRect().height > 0
    }));
    if (!sample.text || !sample.visible || sample.opacity < .05) {
      blankStreak++;
      maxBlankStreak = Math.max(maxBlankStreak, blankStreak);
    } else {
      blankStreak = 0;
      seen.add(sample.text);
    }
  }
  if (seen.size < 3) throw Error('Rotating headline did not cycle through three visible phrases: ' + JSON.stringify([...seen]));
  if (maxBlankStreak >= 3) throw Error('Rotating headline was invisible for 1.5+ seconds.');
  const rect = await canvas.boundingBox();
  if (!rect || rect.width < 100) throw Error('Hero dot canvas is missing or incorrectly sized');
  await page.mouse.move(rect.x + rect.width * .42, rect.y + rect.height * .45);
  await page.waitForTimeout(500);
  await page.mouse.move(rect.x + rect.width * .67, rect.y + rect.height * .55, { steps: 12 });
  const canvasResult = await canvas.evaluate(el => {
    const ctx = el.getContext('2d');
    if (!ctx || !el.width || !el.height) return null;
    const px = ctx.getImageData(0, 0, el.width, el.height).data;
    let nonblack = 0;
    for (let i = 0; i < px.length; i += 512) if (px[i] > 45 || px[i + 1] > 45 || px[i + 2] > 45) nonblack++;
    return { width: el.width, height: el.height, nonblack };
  });
  if (!canvasResult || canvasResult.nonblack < 10) throw Error('Hero dot canvas appears blank: ' + JSON.stringify(canvasResult));
  console.log('MOTION PASS', JSON.stringify({ visiblePhrases: [...seen], maxBlankStreak, canvas: canvasResult }));
} finally {
  await browser.close();
}
