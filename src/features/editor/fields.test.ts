import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { THEME_COLORS } from './color';
import { ColorField, ColorPicker } from './ColorField';
import {
  committedValue,
  formatNumber,
  liveValue,
  NumberField,
  parseNumber,
  roundTo,
  stepValue,
} from './NumberField';

const size = { min: 4, max: 200, decimals: 2 };

describe('number drafts', () => {
  it('parses complete numbers only', () => {
    expect(parseNumber('10.5')).toBe(10.5);
    expect(parseNumber(' 10,5 ')).toBe(10.5);
    expect(parseNumber('11.')).toBe(11);
    expect(parseNumber('.5')).toBe(0.5);
    for (const partial of ['', ' ', '-', '.', '1e', 'abc']) expect(parseNumber(partial)).toBeNull();
  });

  it("applies typed sizes live only when they are in range ('1', '11', '11.', '11.5')", () => {
    expect(['1', '11', '11.', '11.5'].map((t) => liveValue(t, size))).toEqual([null, 11, 11, 11.5]);
    expect(liveValue('', size)).toBeNull();
    expect(liveValue('300', size)).toBeNull();
    expect(liveValue('-', { decimals: 1 })).toBeNull();
    expect(liveValue('-2', { min: -2, max: 30, decimals: 3 })).toBe(-2);
  });

  it('clamps and rounds on commit, and discards empty drafts', () => {
    expect(committedValue('1', size)).toBe(4);
    expect(committedValue('300', size)).toBe(200);
    expect(committedValue('', size)).toBeNull();
    expect(committedValue('10.5', size)).toBe(10.5);
    expect(committedValue('10.556', size)).toBe(10.56);
    expect(committedValue('10.25', size)).toBe(10.25);
  });

  it('formats without rounding sizes to whole points', () => {
    expect(formatNumber(10.5, 2)).toBe('10.5');
    expect(formatNumber(11.955, 2)).toBe('11.96');
    expect(formatNumber(12, 2)).toBe('12');
    expect(formatNumber(1.25, 3)).toBe('1.25');
    expect(formatNumber(-0.0001, 1)).toBe('0');
    expect(formatNumber(NaN, 1)).toBe('');
    expect(roundTo(0.1 + 0.2, 3)).toBe(0.3);
  });

  it('steps to the next multiple of the step', () => {
    expect(stepValue(10.5, 1, 0.5)).toBe(11);
    expect(stepValue(10.5, -1, 0.5)).toBe(10);
    expect(stepValue(11.955, 1, 0.5)).toBe(12);
    expect(stepValue(11.955, -1, 0.5)).toBe(11.5);
    expect(stepValue(12, 1, 5)).toBe(15);
    expect(roundTo(stepValue(0.3, 1, 0.1), 3)).toBe(0.4);
    expect(roundTo(stepValue(0.3, -1, 0.1), 3)).toBe(0.2);
    expect(stepValue(-1, -1, 1)).toBe(-2);
  });
});

const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);
const noop = () => {};

describe('NumberField markup', () => {
  it('accepts any decimal and shows the size with up to 2 decimals between [−] and [+]', () => {
    const out = html(
      createElement(NumberField, {
        label: 'Size',
        value: 10.5,
        onChange: noop,
        min: 4,
        max: 200,
        step: 0.5,
        decimals: 2,
        stepper: true,
      }),
    );
    expect(out).toContain('step="any"');
    expect(out).toContain('value="10.5"');
    expect(out).toMatch(
      /aria-label="Decrease size"[\s\S]*value="10.5"[\s\S]*>pt<[\s\S]*aria-label="Increase size"/,
    );
  });

  it('has no step buttons by default', () => {
    const out = html(createElement(NumberField, { label: 'X', value: 72.34, onChange: noop }));
    expect(out).toContain('value="72.3"');
    expect(out).not.toContain('Increase');
  });
});

describe('ColorPicker markup', () => {
  const g = globalThis as { window?: unknown };
  afterEach(() => {
    delete g.window;
  });
  const picker = (props: Partial<Parameters<typeof ColorPicker>[0]> = {}) =>
    html(createElement(ColorPicker, { value: '#3366CC', onChange: noop, ...props }));

  it('shows the eyedropper only when the browser has one', () => {
    expect(picker()).not.toContain('Pick a color from the screen');
    g.window = { EyeDropper: class {} };
    expect(picker()).toContain('Pick a color from the screen');
  });

  it('shows HSV, hue, HEX and RGB for the current colour', () => {
    const out = picker();
    expect(out).toContain('aria-label="Saturation and brightness"');
    expect(out).toContain('aria-valuetext="Saturation 75%, brightness 80%"');
    expect(out).toMatch(/aria-label="Hue"[^>]*value="220"/);
    expect(out).toContain('value="#3366cc"');
    expect(out).toMatch(
      /Red<\/label>[\s\S]*value="51"[\s\S]*Green<\/label>[\s\S]*value="102"[\s\S]*Blue<\/label>[\s\S]*value="204"/,
    );
    expect(out).not.toContain('Color opacity');
  });

  it('adds an opacity slider when the object has opacity', () => {
    const out = picker({ opacity: 0.7, onOpacity: noop });
    expect(out).toMatch(/aria-label="Color opacity"[^>]*value="70"/);
    expect(out).toContain('70%');
  });

  it('lists Recent and Document colours only when there are some, and always the theme', () => {
    const empty = picker();
    expect(empty).not.toContain('aria-label="Recent"');
    expect(empty).not.toContain('aria-label="Document colors"');
    expect(empty).toContain('aria-label="Theme"');
    for (const c of THEME_COLORS) expect(empty).toContain(`aria-label="${c.name} ${c.hex}"`);

    const out = picker({ recent: ['#ff0000'], documentColors: ['#3366CC', 'nope', '#1a1a1a'] });
    expect(out).toContain('aria-label="Recent"');
    expect(out).toMatch(
      /aria-label="Document colors"[\s\S]*aria-label="#3366cc" title="#3366cc" aria-pressed="true"/,
    );
    expect(out).toContain('aria-label="#1a1a1a"');
    expect(out).not.toContain('nope');
  });
});

describe('ColorField markup', () => {
  it('labels the HEX field with the row label and disables it for None', () => {
    const on = html(
      createElement(ColorField, { label: 'Fill', value: '#3366cc', onChange: noop, allowNone: true }),
    );
    expect(on).toMatch(/<label for="([^"]+)"[^>]*>Fill<\/label>[\s\S]*<input id="\1"[^>]*value="#3366cc"/);
    expect(on).toContain('>None</button>');
    const none = html(
      createElement(ColorField, { label: 'Fill', value: null, onChange: noop, allowNone: true }),
    );
    expect(none).toMatch(/<input[^>]*placeholder="None"[^>]*disabled=""/);
  });
});
