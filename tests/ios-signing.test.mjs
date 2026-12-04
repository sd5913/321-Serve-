import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

test('signing compares the full provisioning Team ID and preserves it in export options', t => {
  const dir = mkdtempSync(join(tmpdir(), 'serve-signing-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const profile = join(dir, 'profile.plist');
  const options = join(dir, 'export.plist');
  const bundle = 'org.sd5913.321serve';
  const uuid = '12345678-1234-4321-9876-123456789012';
  const script = '.github/scripts/ios-signing.py';
  for (const team of ['ABCD123456', 'ABCD123456XY']) {
    execFileSync('python3', ['-c', `
import datetime, plistlib, sys
path, team, bundle, uuid = sys.argv[1:]
with open(path, 'wb') as f:
    plistlib.dump(dict(TeamIdentifier=[team], ApplicationIdentifierPrefix=['PREFIX'],
        Entitlements={'application-identifier': 'PREFIX.' + bundle},
        ExpirationDate=datetime.datetime(2099, 1, 1), UUID=uuid), f)
`, profile, team, bundle, uuid]);
    // Execute the real shell entry through profile validation, before any keychain writes.
    // The fixture supplies decoded metadata and deliberately stops at a matching profile.
    writeFileSync(join(dir, 'security'), '#!/bin/sh\nif [ "$1" = cms ]; then cat "$FIXTURE_PROFILE"; fi\n', { mode: 0o700 });
    writeFileSync(join(dir, 'base64'), '#!/bin/sh\ncat >/dev/null\n', { mode: 0o700 });
    writeFileSync(join(dir, 'python3'), `#!/bin/sh
if [ "$2" != validate-profile ] || [ "$4" != "$EXPECTED_TEAM" ]; then exit 1; fi
"$REAL_PYTHON" "$@" >/dev/null && exit 77
exit 1
`, { mode: 0o700 });
    const preflight = spawnSync('bash', ['.github/scripts/sign-ios.sh'], { env: {
      PATH: dir + ':' + process.env.PATH, RUNNER_TEMP: dir, APPLE_TEAM_ID: team, EXPECTED_TEAM: team,
      FIXTURE_PROFILE: profile, REAL_PYTHON: execFileSync('python3', ['-c', 'import sys; print(sys.executable)'], { encoding: 'utf8' }).trim(),
      DISTRIBUTION_P12: 'fixture', DISTRIBUTION_PASSWORD: 'fixture', PROVISIONING_PROFILE: 'fixture',
      BUILD_NUMBER: '1.10.1', MARKETING_VERSION: '1.0.0', IPA_DIR: join(dir, 'ipa'),
    } });
    assert.equal(preflight.status, 77, 'signing must pass the complete Team ID into profile validation');
    assert.equal(execFileSync('python3', [script, 'validate-profile', profile, team, bundle], { encoding: 'utf8' }).trim(), uuid);
    const wrongTeam = team.length === 12 ? team.slice(0, 10) : team + 'XY';
    const mismatch = spawnSync('python3', [script, 'validate-profile', profile, wrongTeam, bundle]);
    assert.notEqual(mismatch.status, 0);
    assert.match(mismatch.stderr.toString(), /Wrong provisioning team/);
    execFileSync('python3', [script, 'export-options', options, team, bundle, uuid, 'synthetic-identity']);
    const exported = execFileSync('python3', ['-c',
      'import json, plistlib, sys; print(json.dumps(plistlib.load(open(sys.argv[1], "rb"))))', options]);
    assert.equal(JSON.parse(exported).teamID, team);
  }
});
