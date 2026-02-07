import { chromium } from 'playwright';

const browser = await chromium.launch({
  headless: false,
  args: ['--use-angle=default', '--enable-webgl']
});
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });

// Navigate to the app
console.log('Navigating to app...');
await page.goto('http://localhost:5173');
await page.waitForTimeout(3000); // Wait for R3F canvas to initialize

// Screenshot 1: Initial state
await page.screenshot({ path: '/tmp/house-mapper-01-initial.png' });
console.log('1. INITIAL STATE - Screenshot saved');

// Check for console errors
const errors = [];
page.on('console', msg => {
  if (msg.type() === 'error') errors.push(msg.text());
});

// Check if canvas exists and its size
const canvas = await page.$('canvas');
if (!canvas) {
  console.log('ERROR: No canvas element found!');
  await browser.close();
  process.exit(1);
}
const canvasBox = await canvas.boundingBox();
console.log('2. Canvas size:', canvasBox.width, 'x', canvasBox.height, 'at', canvasBox.x, canvasBox.y);

// Click the Wall button in toolbar
await page.click('button:has-text("Wall")');
await page.waitForTimeout(500);
await page.screenshot({ path: '/tmp/house-mapper-02-wall-tool.png' });
console.log('3. WALL TOOL SELECTED');

// Draw walls on the canvas - create a rectangle
// Use canvas center as reference
const cx = canvasBox.x + canvasBox.width / 2;
const cy = canvasBox.y + canvasBox.height / 2;

// Define rectangle corners in screen space
// Make a decent sized rectangle
const halfW = 120;
const halfH = 90;
const corners = [
  { x: cx - halfW, y: cy + halfH },  // bottom-left
  { x: cx + halfW, y: cy + halfH },  // bottom-right
  { x: cx + halfW, y: cy - halfH },  // top-right
  { x: cx - halfW, y: cy - halfH },  // top-left
];

console.log('4. Drawing rectangle walls...');

// Click first corner
await page.mouse.click(corners[0].x, corners[0].y);
await page.waitForTimeout(400);

// Click second corner (first wall complete)
await page.mouse.click(corners[1].x, corners[1].y);
await page.waitForTimeout(400);
await page.screenshot({ path: '/tmp/house-mapper-03-wall1.png' });
console.log('5. Wall 1 drawn (bottom)');

// Click third corner (second wall)
await page.mouse.click(corners[2].x, corners[2].y);
await page.waitForTimeout(400);
await page.screenshot({ path: '/tmp/house-mapper-04-wall2.png' });
console.log('6. Wall 2 drawn (right)');

// Click fourth corner (third wall)
await page.mouse.click(corners[3].x, corners[3].y);
await page.waitForTimeout(400);
await page.screenshot({ path: '/tmp/house-mapper-05-wall3.png' });
console.log('7. Wall 3 drawn (top)');

// Close rectangle - click back near first corner
await page.mouse.click(corners[0].x, corners[0].y);
await page.waitForTimeout(400);
await page.screenshot({ path: '/tmp/house-mapper-06-wall4.png' });
console.log('8. Wall 4 drawn (left) - Rectangle closed');

// Press Escape to stop drawing
await page.keyboard.press('Escape');
await page.waitForTimeout(1000);
await page.screenshot({ path: '/tmp/house-mapper-07-walls-complete.png' });
console.log('9. Walls complete, drawing stopped');

// Place a door on the bottom wall
await page.click('button:has-text("Door")');
await page.waitForTimeout(500);
// Move to middle of bottom wall
const doorX = cx;
const doorY = cy + halfH;
await page.mouse.move(doorX, doorY);
await page.waitForTimeout(300);
await page.mouse.click(doorX, doorY);
await page.waitForTimeout(500);
await page.screenshot({ path: '/tmp/house-mapper-08-door.png' });
console.log('10. Door placed on bottom wall');

// Place a window on the right wall
await page.click('button:has-text("Window")');
await page.waitForTimeout(500);
const winX = cx + halfW;
const winY = cy;
await page.mouse.move(winX, winY);
await page.waitForTimeout(300);
await page.mouse.click(winX, winY);
await page.waitForTimeout(500);
await page.screenshot({ path: '/tmp/house-mapper-09-window.png' });
console.log('11. Window placed on right wall');

// Go to select mode
await page.keyboard.press('Escape');
await page.waitForTimeout(200);
await page.click('button:has-text("Select")');
await page.waitForTimeout(500);
await page.screenshot({ path: '/tmp/house-mapper-10-2d-final.png' });
console.log('12. 2D FINAL STATE');

// Switch to 3D view
await page.click('button:has-text("3D")');
await page.waitForTimeout(2000);
await page.screenshot({ path: '/tmp/house-mapper-11-3d-view.png' });
console.log('13. 3D VIEW');

// Report errors
if (errors.length > 0) {
  console.log('\nCONSOLE ERRORS:');
  errors.forEach(e => console.log('  -', e));
} else {
  console.log('\n14. No console errors!');
}

console.log('\nDone! Screenshots saved to /tmp/house-mapper-*.png');
await page.waitForTimeout(2000);
await browser.close();
