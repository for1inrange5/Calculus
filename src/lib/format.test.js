import { describe, expect, it } from 'vitest';
import {
  fmt1,
  fmt2,
  fmt3,
  fmtCompact,
  fmtSigned1,
  fmtSigned2,
  fmtTex1,
  fmtTex2,
  fmtTex3,
} from './format.js';

describe('format angka Indonesia', () => {
  it('fmt1/fmt2/fmt3 memakai koma desimal dan minus tipografis', () => {
    expect(fmt1(64.06)).toBe('64,1');
    expect(fmt1(-2.44)).toBe('−2,4');
    expect(fmt1(0)).toBe('0,0');
    expect(fmt1(-0.01)).toBe('0,0');
    expect(fmt2(3.14159)).toBe('3,14');
    expect(fmt2(-17.3205)).toBe('−17,32');
    expect(fmt2(50)).toBe('50,00');
    expect(fmt3(0.12345)).toBe('0,123');
    expect(fmt3(-0.0004)).toBe('0,000');
    expect(fmt2(Number.NaN)).toBe('—');
    expect(fmt1(Number.POSITIVE_INFINITY)).toBe('—');
  });

  it('fmtSigned1/fmtSigned2 memberi tanda plus hanya untuk nilai positif', () => {
    expect(fmtSigned1(2.3)).toBe('+2,3');
    expect(fmtSigned1(-1.2)).toBe('−1,2');
    expect(fmtSigned1(0)).toBe('0,0');
    expect(fmtSigned1(-0.01)).toBe('0,0');
    expect(fmtSigned2(2.679)).toBe('+2,68');
    expect(fmtSigned2(-17.3205)).toBe('−17,32');
    expect(fmtSigned2(0.001)).toBe('0,00');
  });

  it('fmtTex memakai {,} agar spasi setelah koma di TeX tidak melebar', () => {
    expect(fmtTex1(64.06)).toBe('64{,}1');
    expect(fmtTex1(-2.44)).toBe('-2{,}4');
    expect(fmtTex2(67.32)).toBe('67{,}32');
    expect(fmtTex2(-17.3205)).toBe('-17{,}32');
    expect(fmtTex2(-0.004)).toBe('0{,}00');
    expect(fmtTex3(0.1184)).toBe('0{,}118');
    expect(fmtTex1(-0.04)).toBe('0{,}0');
  });

  it('fmtCompact menghapus nol ekor dan menangani minus nol', () => {
    expect(fmtCompact(0)).toBe('0');
    expect(fmtCompact(-1e-12)).toBe('0');
    expect(fmtCompact(100)).toBe('100');
    expect(fmtCompact(12.5)).toBe('12,5');
    expect(fmtCompact(2.5)).toBe('2,5');
    expect(fmtCompact(-2.5)).toBe('−2,5');
    expect(fmtCompact(0.25)).toBe('0,25');
    expect(fmtCompact(-0.05)).toBe('−0,05');
    expect(fmtCompact(10)).toBe('10');
    expect(fmtCompact(-0.001)).toBe('0');
  });
});
