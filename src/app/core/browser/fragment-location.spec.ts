import { BrowserPlatformLocation, PlatformLocation } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { FragmentLocation } from './fragment-location';

/** TestBed は偽物のURLを配るので、本物のアドレスを読ませる */
beforeEach(() =>
  TestBed.configureTestingModule({
    providers: [{ provide: PlatformLocation, useExisting: BrowserPlatformLocation }],
  }),
);

const visit = (hash: string): string => {
  window.location.hash = hash;
  return TestBed.inject(FragmentLocation).path();
};

it.each([
  ['', ''],
  ['#stage1', '/stage1'],
  ['#/stage1', '/stage1'],
])('URLの %s は、ルート %s として読む', (hash, path) => {
  expect(visit(hash)).toBe(path);
});

it.each([
  ['/stage1', '#stage1'],
  ['stage1', '#stage1'],
  ['/', '#'],
])('ルート %s は、URLでは %s になる', (route, url) => {
  expect(TestBed.inject(FragmentLocation).prepareExternalUrl(route)).toBe(url);
});
