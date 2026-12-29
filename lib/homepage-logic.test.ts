import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  SERVICE_CATEGORIES,
  CLIENT_REVIEWS,
  TEAM_MEMBERS,
  CLIENT_LOGOS,
  GALLERY_PHOTOS,
  WHAT_WE_DO_CARDS,
  WHY_DELFYLE_POINTS,
  STAGE_CARDS,
  COMPANY_INFO,
  DASHBOARD_ROWS,
} from '../components/data';
import {
  filterServiceCategories,
  filterDashboardRows,
  getReviewPreview,
  getInitials,
  validateContactForm,
  getLogoForSlot,
  computeCenteredTrackPosition,
} from './homepage-logic';

function publicExists(encodedUrl: string): boolean {
  const decoded = encodedUrl
    .split('/')
    .map((s) => decodeURIComponent(s))
    .join('/');
  return fs.existsSync(path.join(process.cwd(), 'public', decoded));
}

test('data file contains all 95 services across 7 categories with real icons', () => {
  assert.equal(SERVICE_CATEGORIES.length, 7);
  const counts = SERVICE_CATEGORIES.map((c) => c.services.length);
  assert.deepEqual(counts, [9, 16, 22, 8, 20, 9, 11]);
  assert.equal(
    counts.reduce((a, b) => a + b, 0),
    95
  );

  for (const cat of SERVICE_CATEGORIES) {
    assert.ok(publicExists(cat.heroIcon), `Missing heroIcon: ${cat.heroIcon}`);
    for (const s of cat.services) {
      assert.ok(publicExists(s.icon), `Missing service icon for ${s.name}: ${s.icon}`);
    }
  }

  const incomeTax = SERVICE_CATEGORIES.find((c) => c.id === 'income-tax')!;
  const itr6 = incomeTax.services.find((s) => s.name === 'ITR-6 Return Filing')!;
  assert.equal(itr6.icon, '/main-icons/itr/ITR%205.png');
});

test('data file preserves exact review, team, logo, gallery, and new section counts', () => {
  assert.equal(CLIENT_REVIEWS.length, 8);
  assert.equal(TEAM_MEMBERS.length, 5);
  assert.equal(CLIENT_LOGOS.length, 30);
  assert.equal(GALLERY_PHOTOS.length, 11);
  assert.equal(WHAT_WE_DO_CARDS.length, 3);
  assert.equal(WHY_DELFYLE_POINTS.length, 5);
  assert.equal(STAGE_CARDS.length, 5);
  assert.equal(COMPANY_INFO.email, 'delfylesales@gmail.com');

  for (const m of TEAM_MEMBERS) {
    assert.ok(publicExists(m.photo), `Missing team photo: ${m.photo}`);
  }
  for (const g of GALLERY_PHOTOS) {
    assert.ok(publicExists(g.src), `Missing gallery photo: ${g.src}`);
  }
  for (const r of CLIENT_REVIEWS) {
    assert.ok(publicExists(r.photo), `Missing review photo: ${r.photo}`);
  }
  for (const l of CLIENT_LOGOS) {
    assert.ok(publicExists(l.src), `Missing logo: ${l.src}`);
  }
  for (const w of WHY_DELFYLE_POINTS) {
    assert.ok(publicExists(w.icon), `Missing why icon: ${w.icon}`);
  }
});

test('filterServiceCategories returns everything for empty query', () => {
  const result = filterServiceCategories(SERVICE_CATEGORIES, '   ');
  assert.equal(result.categories.length, 7);
  assert.equal(result.totalMatches, 95);
});

test('filterServiceCategories filters services across categories case-insensitively', () => {
  const result = filterServiceCategories(SERVICE_CATEGORIES, 'fssai');
  assert.equal(result.totalMatches, 4);
  assert.deepEqual(
    result.categories.map((c) => c.id),
    ['registration', 'compliance']
  );
});

test('filterServiceCategories matches category title directly', () => {
  const result = filterServiceCategories(SERVICE_CATEGORIES, 'trademark');
  assert.equal(result.categories.length, 1);
  assert.equal(result.categories[0].id, 'trademark');
  assert.equal(result.totalMatches, 16);
});

test('getReviewPreview and getInitials behave predictably', () => {
  const shortText = 'Great service provided by the team.';
  assert.equal(getReviewPreview(shortText).isLong, false);

  const longText = 'word '.repeat(60).trim();
  const res = getReviewPreview(longText, 120);
  assert.equal(res.isLong, true);
  assert.ok(res.preview.endsWith('…'));

  assert.equal(getInitials('Debangshu Auddy'), 'DA');
  assert.equal(getInitials('Delfyle'), 'DE');
});

test('validateContactForm catches missing or invalid fields', () => {
  const emptyErrors = validateContactForm({
    firstName: '',
    lastName: ' ',
    phone: '123',
    email: 'not-an-email',
    service: 'Business registration',
    message: '',
  });
  assert.ok(emptyErrors.firstName);
  assert.ok(emptyErrors.lastName);
  assert.ok(emptyErrors.phone);
  assert.ok(emptyErrors.email);

  const validErrors = validateContactForm({
    firstName: 'Asha',
    lastName: 'Sen',
    phone: '74395 87419',
    email: 'asha@example.com',
    service: 'Trademark',
    message: 'Need registration help',
  });
  assert.deepEqual(validErrors, {});
});

test('getLogoForSlot cycles through 30 logos', () => {
  assert.equal(getLogoForSlot(0, 0, 10, 30), 0);
  assert.equal(getLogoForSlot(0, 1, 10, 30), 10);
  assert.equal(getLogoForSlot(0, 3, 10, 30), 0);
});

test('computeCenteredTrackPosition centers first and last cards and tracks middle card', () => {
  const centers = [190, 598, 1006, 1414, 1822];
  const vp = 1200;

  const start = computeCenteredTrackPosition(vp, centers, 0);
  assert.equal(centers[0] + start.x, vp / 2);
  assert.equal(start.activeIndex, 0);

  const mid = computeCenteredTrackPosition(vp, centers, 0.5);
  assert.equal(centers[2] + mid.x, vp / 2);
  assert.equal(mid.activeIndex, 2);

  const end = computeCenteredTrackPosition(vp, centers, 1);
  assert.equal(centers[4] + end.x, vp / 2);
  assert.equal(end.activeIndex, 4);
});

test('dashboard rows cover all 7 categories and 4 statuses and filter accurately', () => {
  assert.ok(DASHBOARD_ROWS.length >= 8);
  const categories = new Set(DASHBOARD_ROWS.map((r) => r.category));
  assert.deepEqual(
    categories,
    new Set(['Startup', 'Trademark', 'Registration', 'GST', 'MCA', 'Compliance', 'Income Tax'])
  );
  const statuses = new Set(DASHBOARD_ROWS.map((r) => r.status));
  assert.deepEqual(
    statuses,
    new Set(['Certificate issued', 'Filed', 'Documents needed', 'Scheduled'])
  );
  for (const row of DASHBOARD_ROWS) {
    assert.ok(publicExists(row.icon), `Missing dashboard icon: ${row.icon}`);
  }

  assert.equal(filterDashboardRows(DASHBOARD_ROWS, 'All filings', 'All').length, DASHBOARD_ROWS.length);
  assert.equal(filterDashboardRows(DASHBOARD_ROWS, 'GST', 'All').length, 2);
  assert.equal(filterDashboardRows(DASHBOARD_ROWS, 'GST', 'Certificate issued').length, 1);
  assert.equal(filterDashboardRows(DASHBOARD_ROWS, 'Startup', 'Scheduled').length, 0);
});
