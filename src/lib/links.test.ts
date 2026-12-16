/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isWebLink } from './links.ts';

test('only web links open from content', () => {
  assert.equal(isWebLink('https://en.wikipedia.org/wiki/Madhubani_art'), true);
  assert.equal(isWebLink('http://ipindia.gov.in/'), true);
  assert.equal(isWebLink('javascript:alert(1)'), false);
  assert.equal(isWebLink(' JAVASCRIPT:alert(1)'), false);
  assert.equal(isWebLink('intent://scan/#Intent;scheme=zxing;end'), false);
  assert.equal(isWebLink('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isWebLink('/relative/path'), false);
  assert.equal(isWebLink(undefined), false);
});
