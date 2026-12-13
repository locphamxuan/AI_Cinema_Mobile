import app from '../../app.json';

/** The X-Device-Id lives in the app's data: a backup restored on another phone would make two phones count as one. */
it('keeps the app data out of Android backups and phone-to-phone transfers (13/12/2026)', () => {
  expect(app.expo.android.allowBackup).toBe(false);
  expect(app.expo.plugins).toContain('./plugins/withNoBackup');
});
