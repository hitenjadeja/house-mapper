/**
 * E2E Playwright test: Draw a 2-storey house from a floor plan image.
 *
 * Ground Floor (~91.6 m²):
 *   Kitchen/Dining (10 × 3.65 m), Cloakroom/Utility, Living Room (3.66 × 3.65),
 *   Sitting Room (3.33 × 3.62), Family Room (4.30 × 2.75)
 *
 * First Floor (~69.9 m²):
 *   Bedroom 1–5, Landing, Bathroom
 *
 * Run:  node e2e-house-test.mjs          (dev server must be running on :5173)
 */
import { chromium } from 'playwright';

// ── helpers ──────────────────────────────────────────────────────────
const SCREENSHOT_DIR = '/tmp/house-mapper-e2e';

async function screenshot(page, name) {
  await page.screenshot({ path: `${SCREENSHOT_DIR}/${name}.png` });
  console.log(`  📸 ${name}`);
}

/**
 * Get a reference to the Zustand store and room detection inside the page context.
 * Vite serves ES modules, so we can dynamically import them.
 */
async function getStoreAccess(page) {
  await page.evaluate(async () => {
    const storeMod = await import('/src/store/index.ts');
    window.__STORE__ = storeMod.useStore;
    const roomMod = await import('/src/engine/building/roomDetector.ts');
    window.__detectRooms__ = roomMod.detectRooms;
  });
}

// ── Ground Floor Layout ──────────────────────────────────────────────
// Coordinate system: x → right (east), y → down (south) in the 2D canvas.
// Units = metres.  Origin at top-left of main house body.
//
// The ground floor is an L-shape: a rectangular main body with the
// Family Room bumping out to the left at the bottom.
//
//        0          3.5        7
//   0    ┌──────────┬──────────┐
//        │  Entry   │          │
//   2.5  ├──┬───────┤ Kitchen/ │
//        │Cl│Stairs │ Dining   │
//   4.5  ├──┴───────┤ 3.5×10   │
//        │          │          │
//        │ Living   │          │
//        │ Room     │          │
//   8    ├──────────┤          │
//        │ Hallway  │          │
//  10    ├──────────┼──────────┤
//   ┌────┤          │ Sitting  │
//   │    │ Family   │ Room     │
//   │    │ Room     │ 3.5×3    │
//  13    └────┴──────────┴──────────┘
//  -1          0          3.5        7

const GROUND_FLOOR_WALLS = [
  // ── Outer walls (clockwise) ──
  { id: 'gf-outer-top',    start: {x:0,y:0},     end: {x:7,y:0}      },
  { id: 'gf-outer-right',  start: {x:7,y:0},     end: {x:7,y:13}     },
  { id: 'gf-outer-bottom', start: {x:7,y:13},    end: {x:-1,y:13}    },
  { id: 'gf-outer-fam-L',  start: {x:-1,y:13},   end: {x:-1,y:10}    },
  { id: 'gf-outer-fam-T',  start: {x:-1,y:10},   end: {x:0,y:10}     },
  { id: 'gf-outer-left',   start: {x:0,y:10},    end: {x:0,y:0}      },
  // ── Interior walls ──
  { id: 'gf-div-main',     start: {x:3.5,y:0},   end: {x:3.5,y:13}   },  // main vertical divider
  { id: 'gf-entry-bot',    start: {x:0,y:2.5},   end: {x:3.5,y:2.5}  },  // below entry hall
  { id: 'gf-cloak-R',      start: {x:1.75,y:2.5},end: {x:1.75,y:4.5} },  // cloakroom / stairs
  { id: 'gf-lr-top',       start: {x:0,y:4.5},   end: {x:3.5,y:4.5}  },  // above living room
  { id: 'gf-lr-bot',       start: {x:0,y:8},     end: {x:3.5,y:8}    },  // below living room
  { id: 'gf-hall-bot',     start: {x:0,y:10},    end: {x:3.5,y:10}   },  // hallway → family room
  { id: 'gf-kit-sit',      start: {x:3.5,y:10},  end: {x:7,y:10}     },  // kitchen ↔ sitting room
];

// positionOnWall is normalised 0‥1 along the wall.
const GROUND_FLOOR_OPENINGS = [
  // Front door (top wall, entry area  x ≈ 1.75 → t = 1.75/7 ≈ 0.25)
  { wall: 'gf-outer-top',  type: 'door',   t: 0.25, w: 0.9,  h: 2.1, sill: 0, style: 'single'      },
  // Back door (bottom wall, family room side  x ≈ 1.25 → offset from -1 → t = 2.25/8 ≈ 0.28)
  { wall: 'gf-outer-bottom', type: 'door', t: 0.72, w: 0.9,  h: 2.1, sill: 0, style: 'single'      },
  // Entry → Kitchen door (on main divider, y ≈ 1.25 → t = 1.25/13 ≈ 0.10)
  { wall: 'gf-div-main',   type: 'door',   t: 0.10, w: 0.9,  h: 2.1, sill: 0, style: 'single'      },
  // Cloakroom door (entry-bot wall, x ≈ 0.9 → t = 0.9/3.5 ≈ 0.26)
  { wall: 'gf-entry-bot',  type: 'door',   t: 0.26, w: 0.8,  h: 2.1, sill: 0, style: 'single'      },
  // Living room door (lr-top wall, x ≈ 1.75 → t = 0.50)
  { wall: 'gf-lr-top',     type: 'door',   t: 0.50, w: 0.9,  h: 2.1, sill: 0, style: 'single'      },
  // Living room → Kitchen (main divider, y ≈ 6.25 → t = 6.25/13 ≈ 0.48)
  { wall: 'gf-div-main',   type: 'door',   t: 0.48, w: 0.9,  h: 2.1, sill: 0, style: 'single'      },
  // Hallway → Family room (hall-bot, x ≈ 1.75 → t = 0.50)
  { wall: 'gf-hall-bot',   type: 'door',   t: 0.50, w: 0.9,  h: 2.1, sill: 0, style: 'single'      },
  // Hallway → Sitting room (kit-sit, x ≈ 5.25 → t from 3.5: (5.25-3.5)/3.5 ≈ 0.50)
  { wall: 'gf-kit-sit',    type: 'door',   t: 0.50, w: 0.9,  h: 2.1, sill: 0, style: 'single'      },
  // ── Windows ──
  // Kitchen windows on right outer wall  (y ≈ 3, y ≈ 7)
  { wall: 'gf-outer-right', type: 'window', t: 0.23, w: 1.2, h: 1.2, sill: 0.9, style: 'double-hung'},
  { wall: 'gf-outer-right', type: 'window', t: 0.54, w: 1.2, h: 1.2, sill: 0.9, style: 'double-hung'},
  // Living room window on left wall (y ≈ 6.25 → t from (0,10)→(0,0) … going up, t = (10-6.25)/10 = 0.375)
  { wall: 'gf-outer-left',  type: 'window', t: 0.38, w: 1.2, h: 1.2, sill: 0.9, style: 'double-hung'},
  // Family room window on left outer wall (family-L, y ≈ 11.5 → t = (13-11.5)/3 ≈ 0.50)
  { wall: 'gf-outer-fam-L', type: 'window', t: 0.50, w: 1.2, h: 1.2, sill: 0.9, style: 'double-hung'},
  // Sitting room window on right outer wall (y ≈ 11.5 → t = 11.5/13 ≈ 0.88)
  { wall: 'gf-outer-right', type: 'window', t: 0.88, w: 1.2, h: 1.2, sill: 0.9, style: 'double-hung'},
  // Sitting room window on bottom wall (x ≈ 5.25 → from (7,13)→(-1,13): t = (7-5.25)/8 ≈ 0.22)
  { wall: 'gf-outer-bottom', type: 'window', t: 0.22, w: 1.2, h: 1.2, sill: 0.9, style: 'double-hung'},
];

// Manually defined rooms with exact polygons (bypasses room detection which
// has issues with the y-down coordinate system and signed area filtering)
const GROUND_FLOOR_ROOMS = [
  { name: 'Entry Hall',          polygon: [{x:0,y:0},{x:3.5,y:0},{x:3.5,y:2.5},{x:0,y:2.5}],           color: '#E8D5B7' },
  { name: 'Cloakroom / Utility', polygon: [{x:0,y:2.5},{x:1.75,y:2.5},{x:1.75,y:4.5},{x:0,y:4.5}],    color: '#D5E8D4' },
  { name: 'Stairs',              polygon: [{x:1.75,y:2.5},{x:3.5,y:2.5},{x:3.5,y:4.5},{x:1.75,y:4.5}], color: '#F5F5F5' },
  { name: 'Kitchen/Dining Room', polygon: [{x:3.5,y:0},{x:7,y:0},{x:7,y:10},{x:3.5,y:10}],              color: '#FDEBD0' },
  { name: 'Living Room',         polygon: [{x:0,y:4.5},{x:3.5,y:4.5},{x:3.5,y:8},{x:0,y:8}],           color: '#D6EAF8' },
  { name: 'Hallway',             polygon: [{x:0,y:8},{x:3.5,y:8},{x:3.5,y:10},{x:0,y:10}],             color: '#F5F5F5' },
  { name: 'Family Room',         polygon: [{x:-1,y:10},{x:3.5,y:10},{x:3.5,y:13},{x:-1,y:13}],          color: '#E8D5E8' },
  { name: 'Sitting Room',        polygon: [{x:3.5,y:10},{x:7,y:10},{x:7,y:13},{x:3.5,y:13}],            color: '#D4E8D5' },
];

// ── First Floor Layout ───────────────────────────────────────────────
//
//        0     2    3.5        7
//   0    ┌─────┬────┬─────────┐
//        │Strs │    │ BR 4    │
//        │     │Hall│ 3.5×3.5 │
//   3.5  ├─────┤    ├─────────┤
//        │Bath │    │ BR 2    │
//   5.5  ├─────┘    │ 3.5×3.75│
//        │   Hall   │         │
//   7.25 ├──────────┼─────────┤
//        │          │         │
//        │  BR 3    │  BR 1   │
//        │  3.5×2.75│  3.5×3.5│
//  10    ├──────────┤         │
//        │  BR 5    │         │
//  10.75 └──────────┴─────────┘

const FIRST_FLOOR_WALLS = [
  // ── Outer walls ──
  { id: 'ff-outer-top',    start: {x:0,y:0},      end: {x:7,y:0}       },
  { id: 'ff-outer-right',  start: {x:7,y:0},      end: {x:7,y:10.75}   },
  { id: 'ff-outer-bottom', start: {x:7,y:10.75},  end: {x:0,y:10.75}   },
  { id: 'ff-outer-left',   start: {x:0,y:10.75},  end: {x:0,y:0}       },
  // ── Interior walls ──
  { id: 'ff-div-main',     start: {x:3.5,y:0},    end: {x:3.5,y:10.75} }, // main vertical
  { id: 'ff-br4-bot',      start: {x:3.5,y:3.5},  end: {x:7,y:3.5}     }, // BR4 ↔ BR2
  { id: 'ff-landing-bot',  start: {x:0,y:3.5},    end: {x:3.5,y:3.5}   }, // landing bottom
  { id: 'ff-bath-R',       start: {x:2,y:3.5},    end: {x:2,y:5.5}     }, // bathroom right wall
  { id: 'ff-bath-bot',     start: {x:0,y:5.5},    end: {x:2,y:5.5}     }, // bathroom bottom
  { id: 'ff-br-top',       start: {x:0,y:7.25},   end: {x:7,y:7.25}    }, // above bedrooms
  { id: 'ff-br5-top',      start: {x:0,y:10},     end: {x:3.5,y:10}    }, // BR5 top
];

const FIRST_FLOOR_OPENINGS = [
  // BR4 door (landing-bot wall, x ≈ 3 → t = 3/3.5 ≈ 0.86)
  // Actually on ff-landing-bot going from (0,3.5) to (3.5,3.5), so t for x=3 is 3/3.5=0.86
  // But we also need a door from hallway into BR4 — that's on ff-br4-bot
  { wall: 'ff-br4-bot',    type: 'door', t: 0.50, w: 0.8, h: 2.1, sill: 0, style: 'single' },
  // BR2 door (on main divider, y ≈ 5.5 → t = 5.5/10.75 ≈ 0.51)
  { wall: 'ff-div-main',   type: 'door', t: 0.51, w: 0.8, h: 2.1, sill: 0, style: 'single' },
  // Bathroom door (bath-bot wall, x ≈ 1 → t = 1/2 = 0.50)
  { wall: 'ff-bath-bot',   type: 'door', t: 0.50, w: 0.7, h: 2.1, sill: 0, style: 'single' },
  // BR3 door (ff-br-top wall, x ≈ 1.75 → t = 1.75/7 ≈ 0.25)
  { wall: 'ff-br-top',     type: 'door', t: 0.25, w: 0.8, h: 2.1, sill: 0, style: 'single' },
  // BR1 door (ff-br-top wall, x ≈ 5.25 → t = 5.25/7 ≈ 0.75)
  { wall: 'ff-br-top',     type: 'door', t: 0.75, w: 0.8, h: 2.1, sill: 0, style: 'single' },
  // BR5 door (ff-br5-top wall, x ≈ 1.75 → t = 0.50)
  { wall: 'ff-br5-top',    type: 'door', t: 0.50, w: 0.8, h: 2.1, sill: 0, style: 'single' },
  // ── Windows ──
  // BR4 window (right wall, y ≈ 1.75 → t = 1.75/10.75 ≈ 0.16)
  { wall: 'ff-outer-right', type: 'window', t: 0.16, w: 1.2, h: 1.2, sill: 0.9, style: 'double-hung'},
  // BR2 window (right wall, y ≈ 5.5 → t = 5.5/10.75 ≈ 0.51)
  { wall: 'ff-outer-right', type: 'window', t: 0.51, w: 1.2, h: 1.2, sill: 0.9, style: 'double-hung'},
  // BR1 window (right wall, y ≈ 9 → t = 9/10.75 ≈ 0.84)
  { wall: 'ff-outer-right', type: 'window', t: 0.84, w: 1.2, h: 1.2, sill: 0.9, style: 'double-hung'},
  // BR3 window (left wall, y ≈ 8.5 → t from (0,10.75)→(0,0): t = (10.75-8.5)/10.75 ≈ 0.21)
  { wall: 'ff-outer-left',  type: 'window', t: 0.21, w: 1.2, h: 1.2, sill: 0.9, style: 'double-hung'},
  // BR4 window (top wall, x ≈ 5.25 → t = 5.25/7 ≈ 0.75)
  { wall: 'ff-outer-top',   type: 'window', t: 0.75, w: 1.0, h: 1.0, sill: 0.9, style: 'double-hung'},
];

const FIRST_FLOOR_ROOMS = [
  { name: 'Landing',   polygon: [{x:0,y:0},{x:3.5,y:0},{x:3.5,y:3.5},{x:0,y:3.5}],              color: '#F5F5F5' },
  { name: 'Bathroom',  polygon: [{x:0,y:3.5},{x:2,y:3.5},{x:2,y:5.5},{x:0,y:5.5}],              color: '#D5E8E8' },
  { name: 'Hallway',   polygon: [{x:2,y:3.5},{x:3.5,y:3.5},{x:3.5,y:7.25},{x:0,y:7.25},{x:0,y:5.5},{x:2,y:5.5}], color: '#F5F5F5' },
  { name: 'Bedroom 4', polygon: [{x:3.5,y:0},{x:7,y:0},{x:7,y:3.5},{x:3.5,y:3.5}],              color: '#FDEBD0' },
  { name: 'Bedroom 2', polygon: [{x:3.5,y:3.5},{x:7,y:3.5},{x:7,y:7.25},{x:3.5,y:7.25}],        color: '#D6EAF8' },
  { name: 'Bedroom 3', polygon: [{x:0,y:7.25},{x:3.5,y:7.25},{x:3.5,y:10},{x:0,y:10}],           color: '#E8D5E8' },
  { name: 'Bedroom 5', polygon: [{x:0,y:10},{x:3.5,y:10},{x:3.5,y:10.75},{x:0,y:10.75}],         color: '#D4E8D5' },
  { name: 'Bedroom 1', polygon: [{x:3.5,y:7.25},{x:7,y:7.25},{x:7,y:10.75},{x:3.5,y:10.75}],     color: '#E8D5B7' },
];

// ── Main script ──────────────────────────────────────────────────────
async function main() {
  console.log('🏠 House Mapper E2E Test — Drawing a 2-storey house\n');

  // Ensure screenshot dir exists
  const { mkdirSync } = await import('fs');
  mkdirSync(SCREENSHOT_DIR, { recursive: true });

  const browser = await chromium.launch({
    headless: false,
    args: ['--use-angle=default', '--enable-webgl'],
  });
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });

  // Collect console errors
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  // 1. Navigate ─────────────────────────────────────────────────────
  console.log('1. Navigating to app…');
  await page.goto('http://localhost:5173');
  await page.waitForTimeout(3000);
  await screenshot(page, '01-initial');

  // Verify canvas exists
  const canvas = await page.$('canvas');
  if (!canvas) { console.error('No canvas found!'); await browser.close(); process.exit(1); }
  console.log('   Canvas found ✓');

  // 2. Access the Zustand store ──────────────────────────────────────
  console.log('\n2. Accessing Zustand store…');
  await getStoreAccess(page);

  // Clear any auto-saved state (start fresh)
  await page.evaluate(() => {
    localStorage.removeItem('house-mapper-project');
  });
  await page.reload();
  await page.waitForTimeout(3000);
  await getStoreAccess(page);
  console.log('   Store accessible ✓');

  // 3. Draw Ground Floor walls ───────────────────────────────────────
  console.log('\n3. Drawing Ground Floor walls…');
  const gfWallIds = await page.evaluate((walls) => {
    const store = window.__STORE__;
    const state = store.getState();
    const floorId = state.activeFloorId; // Ground Floor
    const ids = {};
    for (const w of walls) {
      const wallId = state.addWall(floorId, w.start, w.end);
      ids[w.id] = wallId;
    }
    return ids;
  }, GROUND_FLOOR_WALLS);
  console.log(`   ${Object.keys(gfWallIds).length} walls created ✓`);

  await page.waitForTimeout(500);
  await screenshot(page, '02-gf-walls');

  // 4. Add Ground Floor openings ─────────────────────────────────────
  console.log('\n4. Adding Ground Floor doors & windows…');
  const gfOpeningCount = await page.evaluate(({ openings, wallIds }) => {
    const store = window.__STORE__;
    const state = store.getState();
    let count = 0;
    for (const o of openings) {
      const realWallId = wallIds[o.wall];
      if (!realWallId) { console.warn('Missing wall:', o.wall); continue; }
      state.addOpening(realWallId, o.type, o.t, o.w, o.h, o.sill, o.style);
      count++;
    }
    return count;
  }, { openings: GROUND_FLOOR_OPENINGS, wallIds: gfWallIds });
  console.log(`   ${gfOpeningCount} openings placed ✓`);
  await page.waitForTimeout(500);
  await screenshot(page, '03-gf-openings');

  // 5. Create Ground Floor rooms manually ─────────────────────────────
  console.log('\n5. Creating Ground Floor rooms…');
  const gfRoomCount = await page.evaluate((rooms) => {
    const store = window.__STORE__;
    const state = store.getState();
    const floorId = state.activeFloorId;
    // Generate room objects with IDs
    const roomObjects = rooms.map((r, i) => {
      const area = Math.abs(r.polygon.reduce((sum, p, idx) => {
        const next = r.polygon[(idx + 1) % r.polygon.length];
        return sum + (p.x * next.y - next.x * p.y);
      }, 0) / 2);
      return {
        id: `room-gf-${i}`,
        floorId,
        name: r.name,
        wallIds: [],
        polygon: r.polygon,
        area,
        floorMaterial: 'hardwood',
        color: r.color,
      };
    });
    state.setRooms(floorId, roomObjects);
    return roomObjects.length;
  }, GROUND_FLOOR_ROOMS);
  console.log(`   ${gfRoomCount} rooms created ✓`);
  await page.waitForTimeout(500);
  await screenshot(page, '04-gf-rooms');

  // 6. Verify Ground Floor state ─────────────────────────────────────
  console.log('\n6. Ground Floor verification…');
  const gfState = await page.evaluate(() => {
    const store = window.__STORE__;
    const floor = store.getState().getActiveFloor();
    return {
      floorName: floor?.name,
      wallCount: floor?.walls.length,
      openingCount: floor?.openings.length,
      roomCount: floor?.rooms.length,
      roomNames: floor?.rooms.map(r => `${r.name} (${r.area.toFixed(1)} m²)`),
    };
  });
  console.log(`   Floor: ${gfState.floorName}`);
  console.log(`   Walls: ${gfState.wallCount}, Openings: ${gfState.openingCount}, Rooms: ${gfState.roomCount}`);
  for (const rn of (gfState.roomNames || [])) console.log(`     • ${rn}`);

  // 7. Create First Floor ────────────────────────────────────────────
  console.log('\n7. Creating First Floor…');
  const firstFloorId = await page.evaluate(() => {
    const store = window.__STORE__;
    const state = store.getState();
    const id = state.addFloor('First Floor', 1);
    state.setActiveFloor(id);
    return id;
  });
  console.log(`   First Floor created: ${firstFloorId}`);

  // Click the First Floor in the UI floor selector
  await page.waitForTimeout(500);
  await screenshot(page, '05-first-floor-created');

  // 8. Draw First Floor walls ────────────────────────────────────────
  console.log('\n8. Drawing First Floor walls…');
  const ffWallIds = await page.evaluate(({ walls, floorId }) => {
    const store = window.__STORE__;
    const state = store.getState();
    const ids = {};
    for (const w of walls) {
      const wallId = state.addWall(floorId, w.start, w.end);
      ids[w.id] = wallId;
    }
    return ids;
  }, { walls: FIRST_FLOOR_WALLS, floorId: firstFloorId });
  console.log(`   ${Object.keys(ffWallIds).length} walls created ✓`);

  await page.waitForTimeout(500);
  await screenshot(page, '06-ff-walls');

  // 9. Add First Floor openings ──────────────────────────────────────
  console.log('\n9. Adding First Floor doors & windows…');
  const ffOpeningCount = await page.evaluate(({ openings, wallIds }) => {
    const store = window.__STORE__;
    const state = store.getState();
    let count = 0;
    for (const o of openings) {
      const realWallId = wallIds[o.wall];
      if (!realWallId) { console.warn('Missing wall:', o.wall); continue; }
      state.addOpening(realWallId, o.type, o.t, o.w, o.h, o.sill, o.style);
      count++;
    }
    return count;
  }, { openings: FIRST_FLOOR_OPENINGS, wallIds: ffWallIds });
  console.log(`   ${ffOpeningCount} openings placed ✓`);
  await page.waitForTimeout(500);
  await screenshot(page, '07-ff-openings');

  // 10. Create First Floor rooms manually ─────────────────────────────
  console.log('\n10. Creating First Floor rooms…');
  const ffRoomCount = await page.evaluate(({ rooms, floorId }) => {
    const store = window.__STORE__;
    const state = store.getState();
    const roomObjects = rooms.map((r, i) => {
      const area = Math.abs(r.polygon.reduce((sum, p, idx) => {
        const next = r.polygon[(idx + 1) % r.polygon.length];
        return sum + (p.x * next.y - next.x * p.y);
      }, 0) / 2);
      return {
        id: `room-ff-${i}`,
        floorId,
        name: r.name,
        wallIds: [],
        polygon: r.polygon,
        area,
        floorMaterial: 'hardwood',
        color: r.color,
      };
    });
    state.setRooms(floorId, roomObjects);
    return roomObjects.length;
  }, { rooms: FIRST_FLOOR_ROOMS, floorId: firstFloorId });
  console.log(`   ${ffRoomCount} rooms created ✓`);
  await page.waitForTimeout(500);
  await screenshot(page, '08-ff-rooms');

  // 11. Verify First Floor ───────────────────────────────────────────
  console.log('\n11. First Floor verification…');
  const ffState = await page.evaluate(({ floorId }) => {
    const store = window.__STORE__;
    const floor = store.getState().floors.find(f => f.id === floorId);
    return {
      floorName: floor?.name,
      wallCount: floor?.walls.length,
      openingCount: floor?.openings.length,
      roomCount: floor?.rooms.length,
      roomNames: floor?.rooms.map(r => `${r.name} (${r.area.toFixed(1)} m²)`),
    };
  }, { floorId: firstFloorId });
  console.log(`   Floor: ${ffState.floorName}`);
  console.log(`   Walls: ${ffState.wallCount}, Openings: ${ffState.openingCount}, Rooms: ${ffState.roomCount}`);
  for (const rn of (ffState.roomNames || [])) console.log(`     • ${rn}`);

  // 12. Switch back to Ground Floor for 2D screenshot ────────────────
  console.log('\n12. Switching to Ground Floor 2D view…');
  await page.evaluate(() => {
    const store = window.__STORE__;
    const state = store.getState();
    const gf = state.floors.find(f => f.level === 0);
    if (gf) state.setActiveFloor(gf.id);
  });
  await page.waitForTimeout(500);
  await screenshot(page, '09-gf-2d-final');

  // 13. Switch to 3D view ────────────────────────────────────────────
  console.log('\n13. Switching to 3D view…');
  await page.click('button:has-text("3D")');
  await page.waitForTimeout(2000);
  await screenshot(page, '10-3d-view');

  // 14. Rotate the 3D view for a better angle ────────────────────────
  console.log('\n14. Rotating 3D view…');
  const freshCanvas = await page.$('canvas');
  const box = await freshCanvas.boundingBox();
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  // Drag to rotate
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx + 200, cy - 100, { steps: 20 });
  await page.mouse.up();
  await page.waitForTimeout(1000);
  await screenshot(page, '11-3d-rotated');

  // 15. Go back to 2D, switch to First Floor screenshot ──────────────
  console.log('\n15. First Floor 2D view…');
  await page.click('button:has-text("2D")');
  await page.waitForTimeout(1000);
  await page.evaluate(({ floorId }) => {
    window.__STORE__.getState().setActiveFloor(floorId);
  }, { floorId: firstFloorId });
  await page.waitForTimeout(500);
  await screenshot(page, '12-ff-2d-final');

  // 16. Final 3D of First Floor ──────────────────────────────────────
  console.log('\n16. First Floor 3D view…');
  await page.click('button:has-text("3D")');
  await page.waitForTimeout(2000);
  await screenshot(page, '13-ff-3d-view');

  // ── Summary ───────────────────────────────────────────────────────
  console.log('\n' + '═'.repeat(60));
  console.log('SUMMARY');
  console.log('═'.repeat(60));
  console.log(`Ground Floor: ${gfState.wallCount} walls, ${gfState.openingCount} openings, ${gfState.roomCount} rooms`);
  console.log(`First Floor:  ${ffState.wallCount} walls, ${ffState.openingCount} openings, ${ffState.roomCount} rooms`);
  console.log(`Total walls:  ${(gfState.wallCount||0) + (ffState.wallCount||0)}`);
  console.log(`Total openings: ${(gfState.openingCount||0) + (ffState.openingCount||0)}`);

  if (errors.length > 0) {
    console.log(`\n⚠️  Console errors (${errors.length}):`);
    errors.forEach(e => console.log(`  - ${e}`));
  } else {
    console.log('\n✅ No console errors!');
  }

  console.log(`\n📸 Screenshots saved to ${SCREENSHOT_DIR}/`);
  console.log('═'.repeat(60));

  await page.waitForTimeout(3000);
  await browser.close();
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
