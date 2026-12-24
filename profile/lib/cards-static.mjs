// Cards that only depend on config: header, about, stack, links, footer.
import { createHash } from 'node:crypto';
import { Card, ramp, mix, rng, textWidth, wrapText, iconMarkup, iconBrand, contrast, r1 } from './core.mjs';
import { faceShades, FACE_N, FACE_SHADES } from './face.mjs';
import { layoutText } from './font5x7.mjs';

const sha7 = (s) => createHash('sha1').update(s).digest('hex').slice(0, 7);

// ---------------------------------------------------------------- header
export async function header({ config }, theme) {
  const subtitle = `${config.role}, ${config.location}`;
  const c = new Card({ w: 1280, h: 248, theme, T: 12, label: `${config.name}: ${subtitle}` });

  // Subtle GitHub contribution-style accent squares in corners
  [1, 2, 3, 4].forEach((lv, i) => c.add(c.square(40 + i * 18, 28, 12, `l${lv}`, { delay: 0.1 + i * 0.06, rx: 3 })));
  c.text(120, 39, `@${config.username}`, { size: 15, cls: 'mu', delay: 0.25, kind: 'slide' });
  [4, 3, 2, 1].forEach((lv, i) => c.add(c.square(1240 - 66 + i * 18, 28, 12, `l${lv}`, { delay: 0.1 + i * 0.06, rx: 3 })));

  // Name + Role & Location
  c.text(640, 102, config.name, { size: 46, weight: 700, anchor: 'middle', delay: 0.2, kind: 'slide' });
  c.text(640, 142, subtitle, { size: 20, cls: 'mu', anchor: 'middle', delay: 0.35, kind: 'slide' });

  // Social / Contact pills: LinkedIn, Email, Portfolio, Instagram
  const links = config.links.slice(0, 4);
  const pillH = 40, gap = 16, padX = 16, iconSz = 18;
  const widths = links.map((l) => padX * 2 + iconSz + 10 + textWidth(l.label, 15));
  const totalW = widths.reduce((a, b) => a + b, 0) + gap * (links.length - 1);
  let px = (1280 - totalW) / 2;
  const py = 174;
  links.forEach((l, i) => {
    const pw = widths[i];
    const brand = iconBrand(l.icon);
    const color = brand && contrast(brand, theme.levels[0]) >= 2.4 ? brand : theme.levels[4];
    c.add(
      `<g class="${c.a('pop', 0.5 + i * 0.08)}">` +
        `<rect class="l0 bd" x="${r1(px)}" y="${py}" width="${r1(pw)}" height="${pillH}" rx="10" stroke-width="1"/>` +
        iconMarkup(l.icon, px + padX, py + (pillH - iconSz) / 2, iconSz, { color }) +
        c.text(px + padX + iconSz + 10, py + 25, l.label, { size: 15, weight: 700, push: false }) +
        `</g>`
    );
    px += pw + gap;
  });
  return c.toString();
}

// ---------------------------------------------------------------- about
export async function about({ config }, theme) {
  const rows = config.about;
  const c = new Card({ w: 1280, h: 118 + (rows.length - 1) * 50 + 46, theme, T: 12, label: 'About me as a git log graph' });
  c.title('$ git log --graph --oneline');
  const x0 = 67, y0 = 118, pitch = 50, step = 0.48, t0 = 0.5;
  const hashCol = theme.levels[4], refCol = theme.levels[3];
  rows.forEach((row, i) => {
    const y = y0 + i * pitch;
    const t = t0 + i * step;
    const cy = y - 7;
    if (i > 0) {
      const prev = cy - pitch;
      const n = 6;
      for (let k = 0; k < n; k++) {
        const yy = prev + 14 + k * ((pitch - 28) / (n - 1));
        c.add(c.square(x0 - 2.5, yy - 2.5, 5, 'l2', { delay: t - step + 0.08 + (k / n) * (step - 0.1), rx: 1.2 }));
      }
    }
    const head = i === 0;
    c.add(c.square(x0 - 8, cy - 8, 16, head ? 'l3' : 'l4', { delay: t, rx: 3.5 }));
    let x = 104;
    c.text(x, y, sha7(row.message + '|' + row.date), { size: 20, weight: 700, fill: hashCol, delay: t + 0.05, kind: 'slide' });
    x += 7 * 12 + 14;
    if (head) {
      const ref = '(HEAD -> main)';
      c.text(x, y, ref, { size: 20, weight: 700, fill: refCol, delay: t + 0.1, kind: 'slide' });
      x += textWidth(ref, 20) + 14;
    }
    c.text(x, y, row.message, { size: 20, delay: t + 0.12, kind: 'slide' });
    c.text(1240, y, row.date, { size: 18, cls: 'mu', anchor: 'end', delay: t + 0.15, kind: 'slide' });
  });
  return c.toString();
}

// ---------------------------------------------------------------- stack
export async function stack({ config }, theme) {
  const tools = config.stack;
  const per = tools.length === 18 ? 9 : 8;
  const gap = per === 9 ? 15 : 16;
  const tile = Math.floor((1200 - (per - 1) * gap) / per);
  const x0 = 40, y0 = 78;
  const iconSz = per === 9 ? 44 : 50;
  const rowsN = Math.ceil(tools.length / per);
  const c = new Card({ w: 1280, h: y0 + rowsN * tile + (rowsN - 1) * gap + 40, theme, T: 12, label: `Tech stack: ${tools.map((t) => t.name).join(', ')}` });
  c.title(`~/stack  (${tools.length} tools)`);
  tools.forEach((tool, i) => {
    const x = x0 + (i % per) * (tile + gap), y = y0 + Math.floor(i / per) * (tile + gap);
    const brand = iconBrand(tool.icon);
    const color = brand && contrast(brand, theme.levels[0]) >= 2.4 ? brand : theme.text;
    const g =
      `<g class="${c.a('flip', 0.35 + i * 0.13)}">` +
      `<rect class="l0 bd" x="${x}" y="${y}" width="${tile}" height="${tile}" rx="12" stroke-width="1"/>` +
      iconMarkup(tool.icon, x + tile / 2 - iconSz / 2, y + 20, iconSz, { color }) +
      c.text(x + tile / 2, y + tile - 24, tool.name, { size: per === 9 ? 14 : 16, weight: 700, anchor: 'middle', push: false }) +
      `</g>`;
    c.add(g);
  });
  return c.toString();
}

// ---------------------------------------------------------------- link buttons
export async function linkCard({ config }, theme, i) {
  const link = config.links[i];
  const c = new Card({ w: 280, h: 96, theme, T: 10, label: `${link.label}: ${link.handle}` });
  const brand = iconBrand(link.icon);
  const color = brand && contrast(brand, theme.levels[0]) >= 2.4 ? brand : theme.text;
  c.add(`<g class="${c.a('pop', 0.1)}"><rect class="l0 bd" x="20" y="20" width="56" height="56" rx="10"/>${iconMarkup(link.icon, 32, 32, 32, { color })}</g>`);
  c.text(96, 47, link.label, { size: 22, weight: 700, delay: 0.35, kind: 'slide' });
  c.text(96, 72, link.handle, { size: 14, cls: 'mu', delay: 0.5, kind: 'slide' });
  [2, 3, 4].forEach((lv, k) => c.add(c.square(224 + k * 15, 16, 10, `l${lv}`, { delay: 0.6 + k * 0.1, rx: 2.5 })));
  return c.toString();
}

// ---------------------------------------------------------------- footer
export async function footer({ config }, theme) {
  const c = new Card({ w: 1280, h: 210, theme, T: 12, label: 'Thanks for stopping by. Let\'s build something great together.' });
  const cmd = '$ cat thanks.txt';
  const fs = 18, cw = fs * 0.6;
  [...cmd].forEach((ch, i) => {
    if (ch === ' ') return;
    c.text(40 + i * cw, 46, ch, { size: fs, weight: 700, cls: i === 0 ? 'mu' : 'tx', delay: 0.3 + i * 0.05, kind: 'fade' });
  });
  // Pixel heart on the left, message on the right.
  const heart = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
  const ps = 17, msgW = 37 * 12, gap = 40, hx = Math.round((1280 - (7 * ps + gap + msgW)) / 2), hy = 80;
  heart.forEach((row, r) =>
    [...row].forEach((v, k) => {
      if (v !== '#') return;
      const lv = 2 + Math.min(2, Math.floor((r + k) / 5));
      c.add(c.square(hx + k * ps, hy + r * ps, ps - 3.5, `l${lv}`, { rx: 3, delay: 0.9 + (r * 7 + k) * 0.04 }));
    })
  );
  const tx = hx + 7 * ps + gap;
  c.text(tx, 112, 'Thanks for stopping by.', { size: 28, weight: 700, delay: 1.6, kind: 'slide' });
  c.text(tx, 148, "Let's build something great together.", { size: 20, cls: 'mu', delay: 1.9, kind: 'slide' });
  c.add(c.square(tx, 166, 10, 'l3', { delay: 2.3, rx: 2.5 }));
  c.text(tx + 20, 176, 'Open to new opportunities', { size: 15, cls: 'mu', delay: 2.4, kind: 'slide' });
  return c.toString();
}

// ---------------------------------------------------------------- tagline (typing loop)
// Each character gets its own keyframes: visible between its typed time and its erased time.
export async function tagline({ config }, theme) {
  const T = 16, fs = 32, cw = fs * 0.6;
  const c = new Card({ w: 1280, h: 130, theme, T, label: 'Tagline: ' + config.taglines.join(' / ') });
  const pc = (s) => +((s / T) * 100).toFixed(3);
  const E = 0.0005; // seconds: step width for on/off edges
  const kf = (name, windows) => {
    let s = `@keyframes ${name}{0%{opacity:0}`;
    for (const [a, b] of windows) s += `${pc(a)}%{opacity:0}${pc(a + E)}%{opacity:1}${pc(b)}%{opacity:1}${pc(b + E)}%{opacity:0}`;
    return s + '100%{opacity:0}}';
  };
  let css = `.ty{animation-duration:${T}s;animation-iteration-count:infinite;animation-timing-function:linear}`;
  const slot = T / config.taglines.length;
  config.taglines.forEach((phrase, pi) => {
    const chars = [...phrase].filter((ch) => ch !== '\uFE0F'), n = chars.length;
    const start = pi * slot + 0.5, step = 0.07, typeEnd = start + n * step;
    const eraseStart = (pi + 1) * slot - 1.5, estep = 0.035, end = (pi + 1) * slot - 0.1;
    const t = chars.map((_, i) => start + i * step);
    const e = chars.map((_, i) => eraseStart + (n - 1 - i) * estep);
    const x0 = (1280 - n * cw) / 2, y = 78;
    const boltFill = theme.name === 'light' ? '#84CC16' : '#A3E635';
    const boltStroke = theme.name === 'light' ? '#15803D' : '#22C55E';
    chars.forEach((ch, i) => {
      if (ch === ' ') return;
      const name = `c${pi}_${i}`;
      css += kf(name, [[t[i], e[i]]]) + `.${name}{animation-name:${name}}`;
      const base = pi === 0 ? '' : ' style="opacity:0"';
      if (ch === '⚡') {
        c.add(
          `<g class="ty ${name}"${base} transform="translate(${r1(x0 + i * cw - 4)} ${r1(y - fs + 3)}) scale(1.22)">` +
            `<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" fill="${boltFill}" stroke="${boltStroke}" stroke-width="1" stroke-linejoin="round"/>` +
            `</g>`
        );
      } else {
        c.add(c.text(x0 + i * cw, y, ch, { size: fs, weight: 700, push: false, cls: `tx ty ${name}` }).replace('<text ', `<text${base} `.replace('<text', '<text')));
      }
    });
    // block cursor: visible at the position where the next character will land
    for (let p = 0; p <= n; p++) {
      const w = [];
      if (p === 0) { w.push([start - 0.4, t[0]], [e[0], end]); }
      else if (p === n) w.push([t[n - 1], e[n - 1]]);
      else w.push([t[p - 1], t[p]], [e[p], e[p - 1]]);
      const name = `k${pi}_${p}`;
      css += kf(name, w) + `.${name}{animation-name:${name}}`;
      const base = ' style="opacity:0"';
      c.add(`<rect class="l3 ty ${name}"${base} x="${r1(x0 + p * cw + 1)}" y="${y - fs + 4}" width="${r1(cw - 3)}" height="${fs - 2}" rx="2"/>`);
    }
  });
  c.css = css + `@media (prefers-reduced-motion:reduce){.ty{animation:none!important}}`;
  c.kinds.add('fade'); // keeps shared base rules (reduced-motion) consistent
  return c.toString();
}

// ---------------------------------------------------------------- explore (slim full-width row)
export async function explore({ config }, theme) {
  const label = 'Explore other repos';
  const c = new Card({ w: 1280, h: 76, theme, T: 10, label: `${label} on GitHub (@${config.username})` });
  [2, 3, 4].forEach((lv, i) => c.add(c.square(40 + i * 18, 31, 14, `l${lv}`, { delay: i * 0.08, rx: 3.5 })));
  c.text(106, 46, label, { size: 22, weight: 700, delay: 0.25, kind: 'slide' });
  const handle = `github.com/${config.username}`;
  c.text(1240 - 60, 45, handle, { size: 16, cls: 'mu', anchor: 'end', delay: 0.4, kind: 'slide' });
  const arrow = ['..#..', '...#.', '#####', '...#.', '..#..'];
  arrow.forEach((row, r) => [...row].forEach((v, k) => v === '#' && c.add(c.square(1240 - 36 + k * 6, 24 + r * 6, 5, 'l3', { rx: 1.2, delay: 0.6 + (r + k) * 0.03 }))));
  return c.toString();
}

// ---------------------------------------------------------------- work (live freelance showcase)
export async function work({ config }, theme) {
  const w = config.work[0];
  const c = new Card({ w: 1280, h: 274, theme, T: 10, label: `${config.workTitle}: ${w.name} (${w.displayUrl})` });
  // Header row matching the projects card.
  [2, 3, 4].forEach((lv, i) => c.add(c.square(40 + i * 18, 40, 14, `l${lv}`, { delay: i * 0.08, rx: 3.5 })));
  c.text(106, 54, config.workTitle, { size: 28, weight: 700, delay: 0.25, kind: 'slide' });
  const rand = rng(19), n = 26, weights = [0.3, 0.25, 0.2, 0.15, 0.1];
  for (let i = 0; i < n; i++) {
    let t = rand(), l = 0;
    while (l < 4 && t > weights[l]) { t -= weights[l]; l++; }
    c.add(c.square(1240 - n * 20 + 6 + i * 20, 38, 16, `l${l}`, { rx: 3.5, delay: 0.3 + i * 0.05 }));
  }

  // Inner panel.
  c.add(`<g class="${c.a('pop', 0.35)}"><rect class="l0 bd" x="40" y="90" width="1200" height="152" rx="12"/></g>`);

  // Left pixel-globe icon tile.
  c.add(`<g class="${c.a('pop', 0.45)}"><rect x="68" y="126" width="80" height="80" rx="12" fill="${theme.card}" stroke="${theme.border}" stroke-width="1"/></g>`);
  const globe = ['..###..', '.#.#.#.', '#######', '#..#..#', '#######', '.#.#.#.', '..###..'];
  const ps = 7, gx0 = 84.25, gy0 = 142.25;
  globe.forEach((row, r) =>
    [...row].forEach((v, k) => {
      if (v !== '#') return;
      const lv = 2 + Math.min(2, Math.floor((r + k) / 4));
      c.add(c.square(gx0 + k * ps, gy0 + r * ps, 5.5, `l${lv}`, { rx: 1.4, delay: 0.55 + (r + k) * 0.04 }));
    })
  );

  // Center info column.
  const tx = 176;
  c.text(tx, 134, w.name, { size: 24, weight: 700, delay: 0.5, kind: 'slide' });
  const px0 = tx + textWidth(w.name, 24) + 18;
  const pillW = textWidth(w.badge, 12) + 34;
  c.add(`<g class="${c.a('pop', 0.6)}"><rect x="${r1(px0)}" y="115" width="${r1(pillW)}" height="24" rx="7" fill="#22C55E" fill-opacity="${theme.name === 'light' ? 0.12 : 0.15}" stroke="#22C55E" stroke-opacity=".55" stroke-width="1"/></g>`);
  c.add(`<rect class="${c.a('pop', 0.65)}" x="${r1(px0 + 10)}" y="123" width="8" height="8" rx="2.5" fill="#22C55E"/>`);
  c.text(px0 + 24, 131, w.badge, { size: 12, weight: 700, delay: 0.65, kind: 'slide', fill: theme.name === 'light' ? '#15803D' : '#4ADE80' });

  wrapText(w.description, 68, 2).forEach((line, k) =>
    c.text(tx, 166 + k * 23, line, { size: 15, cls: 'mu', delay: 0.6 + k * 0.1, kind: 'slide' })
  );

  let hx = tx;
  w.highlights.forEach((tag, k) => {
    const hw = textWidth(tag, 13) + 22;
    c.add(`<g class="${c.a('pop', 0.75 + k * 0.08)}"><rect x="${r1(hx)}" y="200" width="${r1(hw)}" height="26" rx="7" fill="${theme.card}" stroke="${theme.border}" stroke-width="1"/></g>`);
    c.text(hx + hw / 2, 217, tag, { size: 13, cls: 'mu', anchor: 'middle', delay: 0.8 + k * 0.08 });
    hx += hw + 10;
  });

  // Right CTA column.
  [2, 3, 4].forEach((lv, k) => c.add(c.square(1240 - 90 + k * 22, 112, 16, `l${lv}`, { rx: 4, delay: 0.55 + k * 0.1 })));
  const label = 'Visit live site', fz = 14, bwid = textWidth(label, fz) + 62, bhei = 36, bx = 1212 - bwid, byy = 152;
  const ac = theme.levels[3], tc = theme.levels[4];
  c.add(`<g class="${c.a('pop', 0.85)}"><rect x="${r1(bx)}" y="${byy}" width="${r1(bwid)}" height="${bhei}" rx="9" fill="${ac}" fill-opacity="${theme.name === 'light' ? 0.12 : 0.16}" stroke="${ac}" stroke-opacity=".75" stroke-width="1.3"/></g>`);
  c.text(bx + 16, byy + 23, label, { size: fz, weight: 700, delay: 0.9, kind: 'slide', fill: tc });
  ['..#..', '...#.', '#####', '...#.', '..#..'].forEach((row, r) =>
    [...row].forEach((v, k) => v === '#' && c.add(c.square(bx + bwid - 32 + k * 3.6, byy + 10 + r * 3.6, 3, 'l3', { rx: 0.8, delay: 0.95 + (r + k) * 0.03, extra: ` fill="${ac}"` }).replace('class="l3 ', 'class="')))
  );
  c.text(1212, 216, w.displayUrl, { size: 13, cls: 'mu', anchor: 'end', delay: 0.95, kind: 'slide' });

  return c.toString();
}

// ---------------------------------------------------------------- "Go to repo" button (one per project)
export async function repoButton({ config }, theme, i) {
  const p = config.projects[i];
  const label = 'Go to repo';
  const c = new Card({ w: 250, h: 60, theme, T: 10, label: `Go to repo: ${p.name}` });
  const x0 = 34;
  c.text(x0, 38, label, { size: 20, weight: 700, delay: 0.1, kind: 'slide' });
  const arrow = ['..#..', '...#.', '#####', '...#.', '..#..'];
  arrow.forEach((row, r) => [...row].forEach((v, k) => v === '#' && c.add(c.square(x0 + label.length * 12 + 18 + k * 6, 15 + r * 6, 5, 'l3', { rx: 1.2, delay: 0.3 + (r + k) * 0.03 }))));
  return c.toString();
}
