import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

test('the app targets iOS 16.4 and the generated package supports iOS 16', () => {
  const ios = new URL('../ios/App/', import.meta.url);
  const project = readFileSync(new URL('App.xcodeproj/project.pbxproj', ios), 'utf8');
  const manifest = readFileSync(new URL('CapApp-SPM/Package.swift', ios), 'utf8');
  const targets = [...project.matchAll(/IPHONEOS_DEPLOYMENT_TARGET\s*=\s*([^;]+);/g)];
  assert.ok(targets.length >= 4, 'expected project and app Debug/Release settings');
  assert.ok(targets.every(([, target]) => target.trim() === '16.4'));
  // Capacitor 8 generates a major-only SwiftPM platform; the
  // app target above controls the exact minimum on the installed build.
  assert.match(manifest, /platforms:\s*\[\.iOS\(\.v16\)\]/);
});
