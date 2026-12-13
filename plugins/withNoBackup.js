const fs = require('fs');
const path = require('path');
const { AndroidConfig, withAndroidManifest, withDangerousMod } = require('expo/config-plugins');

/**
 * Keeps the app's data on the phone it belongs to (owner, 13/12/2026): the install's X-Device-Id lives there, and a copy
 * restored on another phone would make two phones count as one. `android.allowBackup: false` stops the cloud backup;
 * from Android 12 some makers still move app data between phones, which only these extraction rules switch off.
 */
const DOMAINS = ['root', 'file', 'database', 'sharedpref', 'external', 'device_root', 'device_file', 'device_database', 'device_sharedpref'];
const excludes = DOMAINS.map((domain) => `    <exclude domain="${domain}" path="." />`).join('\n');
const RULES = `<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
  <cloud-backup>
${excludes}
  </cloud-backup>
  <device-transfer>
${excludes}
  </device-transfer>
</data-extraction-rules>
`;

module.exports = function withNoBackup(config) {
  const withRules = withDangerousMod(config, [
    'android',
    (mod) => {
      const dir = path.join(mod.modRequest.platformProjectRoot, 'app/src/main/res/xml');
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'data_extraction_rules.xml'), RULES);
      return mod;
    },
  ]);
  return withAndroidManifest(withRules, (mod) => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(mod.modResults);
    app.$['android:dataExtractionRules'] = '@xml/data_extraction_rules';
    return mod;
  });
};
