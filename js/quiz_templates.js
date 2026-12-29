'use strict';

// ==================== EYFS / CAMBRIDGE ENRICHED QUIZ TEMPLATES (15 NEW MODES) ====================
      const EXTRA_QUIZ_SVGS = {
        mouse: '<svg viewBox="0 0 36 36"><circle cx="10" cy="11" r="6" fill="#9E9E9E" stroke="#5A5A5A" stroke-width="1.4"/><circle cx="10" cy="11" r="3.4" fill="#F4B6C2"/><circle cx="26" cy="11" r="6" fill="#9E9E9E" stroke="#5A5A5A" stroke-width="1.4"/><circle cx="26" cy="11" r="3.4" fill="#F4B6C2"/><ellipse cx="18" cy="21" rx="10" ry="9" fill="#B0B0B0" stroke="#5A5A5A" stroke-width="1.4"/><circle cx="14.5" cy="19" r="1.5" fill="#2B2118"/><circle cx="21.5" cy="19" r="1.5" fill="#2B2118"/><circle cx="18" cy="24" r="2.2" fill="#E87A90"/><path d="M9 22 L14 23 M9 25 L14 24.5 M27 22 L22 23 M27 25 L22 24.5" stroke="#5A5A5A" stroke-width="1.2" stroke-linecap="round"/></svg>',
        cat: '<svg viewBox="0 0 36 36"><polygon points="8,16 10,5 16,12" fill="#F4A261" stroke="#9C5720" stroke-width="1.4" stroke-linejoin="round"/><polygon points="28,16 26,5 20,12" fill="#F4A261" stroke="#9C5720" stroke-width="1.4" stroke-linejoin="round"/><polygon points="10.5,14 11.4,8.5 14.8,12.2" fill="#FFD6E0"/><polygon points="25.5,14 24.6,8.5 21.2,12.2" fill="#FFD6E0"/><ellipse cx="18" cy="21" rx="11" ry="9.5" fill="#F4A261" stroke="#9C5720" stroke-width="1.4"/><circle cx="14" cy="19.5" r="1.6" fill="#2B2118"/><circle cx="22" cy="19.5" r="1.6" fill="#2B2118"/><polygon points="16.4,22.2 19.6,22.2 18,24.2" fill="#E76F51"/><path d="M18 24.2 Q16 26.5 14.5 25 M18 24.2 Q20 26.5 21.5 25" fill="none" stroke="#6B3A1E" stroke-width="1.2" stroke-linecap="round"/><path d="M6 21 L12 22 M6 24 L12 23.5 M30 21 L24 22 M30 24 L24 23.5" stroke="#6B3A1E" stroke-width="1.1" stroke-linecap="round"/></svg>',
        balloon: '<svg viewBox="0 0 36 36"><path d="M18 24 C16 28 20 30 18 34" fill="none" stroke="#6B5340" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="18" cy="14" rx="9" ry="10.5" fill="#FF595E" stroke="#A61D24" stroke-width="1.5"/><polygon points="15.8,24.8 20.2,24.8 18,22.4" fill="#A61D24"/><ellipse cx="14.5" cy="10.5" rx="2.3" ry="4" transform="rotate(20 14.5 10.5)" fill="#FFB3B5" opacity="0.8"/></svg>',
        carrot: '<svg viewBox="0 0 36 36"><path d="M18 10 C15 5 11 4 12 8 M18 10 C18 4 21 3 21 8 M18 10 C22 5 26 6 24 10" fill="none" stroke="#2CA34B" stroke-width="2.4" stroke-linecap="round"/><path d="M12 11 C15 9 21 9 24 11 L19.5 31 C18.8 33 17.2 33 16.5 31 Z" fill="#F77F00" stroke="#A64B00" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 16 H18 M18.5 21 H21.5 M15.5 25 H18.5" stroke="#FFD199" stroke-width="1.4" stroke-linecap="round"/></svg>',
        mini_candle: '<svg viewBox="0 0 36 36"><path d="M18 3 C21.5 7 21.8 10.5 18 12.6 C14.2 10.5 14.5 7 18 3 Z" fill="#FFB703" stroke="#C77D00" stroke-width="1"/><path d="M18 6.4 C19.4 8.2 19.6 10 18 11.2 C16.4 10 16.6 8.2 18 6.4 Z" fill="#FFF8D6"/><rect x="17" y="12.2" width="2" height="3.2" fill="#2B2118"/><rect x="12.5" y="15" width="11" height="17" rx="3" fill="#FF595E" stroke="#A61D24" stroke-width="1.4"/><line x1="12.5" y1="20.5" x2="23.5" y2="17.8" stroke="#FFFFFF" stroke-width="2.2"/><line x1="12.5" y1="26.5" x2="23.5" y2="23.8" stroke="#FFFFFF" stroke-width="2.2"/></svg>',
        cake_mini: '<svg viewBox="0 0 36 36"><ellipse cx="18" cy="27" rx="12" ry="4" fill="#E83878" stroke="#9B1849" stroke-width="1.4"/><rect x="6" y="17" width="24" height="10" fill="#E83878"/><ellipse cx="18" cy="17" rx="12" ry="4" fill="#FFF6E5" stroke="#C8B08E" stroke-width="1.3"/><path d="M6 17 Q9 22 12 18 T18 19 T24 18 T30 17" fill="#FFF6E5"/><circle cx="18" cy="13" r="3.4" fill="#C41230" stroke="#7A0B1D" stroke-width="1.2"/></svg>',
        crate: '<svg viewBox="0 0 36 36"><rect x="4" y="9" width="28" height="22" rx="4" fill="#D9A773" stroke="#8C5824" stroke-width="1.8"/><rect x="7" y="12" width="22" height="16" rx="2" fill="#C99259" stroke="#9B6730" stroke-width="1.1"/><path d="M4 17 H32 M4 23 H32" stroke="#8C5824" stroke-width="1.4"/><path d="M8 9 L12 5 H24 L28 9" fill="#E8C296" stroke="#8C5824" stroke-width="1.4" stroke-linejoin="round"/></svg>',
        egg_plain: '<svg viewBox="0 0 36 36"><path d="M18 5 C11 5 7 15 7 22 C7 29 12 32 18 32 C24 32 29 29 29 22 C29 15 25 5 18 5 Z" fill="#FFF8EB" stroke="#C8B08E" stroke-width="1.5"/></svg>'
      };

      const QUIZ_CATALOG = [
        // Numerik (9)
        { id: 'count', category: 'Numerik', usesRange: true },
        { id: 'compare', category: 'Numerik', usesRange: true },
        { id: 'tenframe', category: 'Numerik', usesRange: true },
        { id: 'order', category: 'Numerik', usesRange: true },
        { id: 'eaten', category: 'Numerik', usesRange: true },
        { id: 'candles', category: 'Numerik', usesRange: true },
        { id: 'cakebox', category: 'Numerik', usesRange: true },
        { id: 'skipseq', category: 'Numerik', usesRange: true },
        { id: 'treasure', category: 'Numerik', usesRange: true },
        // Geometri (4)
        { id: 'mold', category: 'Geometri', usesRange: false },
        { id: 'faircut', category: 'Geometri', usesRange: false },
        { id: 'mirror', category: 'Geometri', usesRange: false },
        { id: 'topview', category: 'Geometri', usesRange: false },
        // Logika (5)
        { id: 'pattern', category: 'Logika', usesRange: false },
        { id: 'odd1out', category: 'Logika', usesRange: false },
        { id: 'sorttier', category: 'Logika', usesRange: false },
        { id: 'mystery', category: 'Logika', usesRange: false },
        { id: 'balance', category: 'Logika', usesRange: true }
      ];

      function qtRandInt(lo, hi) {
        const a = Math.ceil(lo);
        const b = Math.floor(hi);
        if (b <= a) return a;
        return a + Math.floor(Math.random() * (b - a + 1));
      }

      function qtShuffle(arr) {
        const out = [...arr];
        for (let i = out.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = out[i];
          out[i] = out[j];
          out[j] = tmp;
        }
        return out;
      }

      function qtMakeNumericChoices(answer, minVal, maxVal) {
        const lo = Math.max(1, minVal);
        const hi = Math.max(lo + 2, maxVal);
        const set = new Set([Math.max(1, answer)]);
        let guard = 0;
        while (set.size < 3 && guard < 40) {
          guard++;
          const delta = qtRandInt(-3, 3) || 1;
          const cand = answer + delta;
          if (cand >= lo && cand <= hi) set.add(cand);
        }
        guard = 0;
        while (set.size < 3 && guard < 40) {
          guard++;
          const delta = qtRandInt(-4, 4) || 1;
          const cand = Math.max(1, answer + delta);
          set.add(cand);
        }
        let extra = 1;
        while (set.size < 3) {
          set.add(Math.max(1, answer + extra));
          extra++;
        }
        return [...set].sort((a, b) => a - b);
      }

      const MOLD_SHAPES = {
        round: { id: 'round', complex: false, label: { id: 'Bulat', en: 'Circle' }, svg: '<circle cx="32" cy="32" r="20" fill="#F2B880" stroke="#8C5824" stroke-width="3"/>' },
        square: { id: 'square', complex: false, label: { id: 'Kotak', en: 'Square' }, svg: '<rect x="13" y="13" width="38" height="38" rx="4" fill="#F2B880" stroke="#8C5824" stroke-width="3"/>' },
        diamond: { id: 'diamond', complex: false, label: { id: 'Wajik', en: 'Diamond' }, svg: '<polygon points="32,8 54,32 32,56 10,32" fill="#F2B880" stroke="#8C5824" stroke-width="3" stroke-linejoin="round"/>' },
        hex: { id: 'hex', complex: false, label: { id: 'Segi Enam', en: 'Hexagon' }, svg: '<polygon points="32,10 51,21 51,43 32,54 13,43 13,21" fill="#F2B880" stroke="#8C5824" stroke-width="3" stroke-linejoin="round"/>' },
        triangle: { id: 'triangle', complex: true, label: { id: 'Segitiga', en: 'Triangle' }, svg: '<polygon points="32,10 55,52 9,52" fill="#F2B880" stroke="#8C5824" stroke-width="3" stroke-linejoin="round"/>' },
        heart: { id: 'heart', complex: true, label: { id: 'Hati', en: 'Heart' }, svg: '<path d="M32 54 C14 42 8 31 10 21 C12 13 20 11 26 14 C29 15.5 31 18 32 20 C33 18 35 15.5 38 14 C44 11 52 13 54 21 C56 31 50 42 32 54 Z" fill="#F2B880" stroke="#8C5824" stroke-width="3" stroke-linejoin="round"/>' },
        crescent: { id: 'crescent', complex: true, label: { id: 'Bulan Sabit', en: 'Crescent' }, svg: '<path d="M40 10 A22 22 0 1 0 40 54 A16 18 0 1 1 40 10 Z" fill="#F2B880" stroke="#8C5824" stroke-width="3" stroke-linejoin="round"/>' },
        crown: { id: 'crown', complex: true, label: { id: 'Mahkota', en: 'Crown' }, svg: '<polygon points="10,48 54,48 56,22 42,32 32,12 22,32 8,22" fill="#F2B880" stroke="#8C5824" stroke-width="3" stroke-linejoin="round"/>' },
        arrow: { id: 'arrow', complex: true, label: { id: 'Panah', en: 'Arrow' }, svg: '<polygon points="32,8 54,28 41,28 41,54 23,54 23,28 10,28" fill="#F2B880" stroke="#8C5824" stroke-width="3" stroke-linejoin="round"/>' },
        trapezoid: { id: 'trapezoid', complex: true, label: { id: 'Trapesium', en: 'Trapezoid' }, svg: '<polygon points="20,16 44,16 55,48 9,48" fill="#F2B880" stroke="#8C5824" stroke-width="3" stroke-linejoin="round"/>' },
        lshape: { id: 'lshape', complex: true, label: { id: 'Huruf L', en: 'L-Shape' }, svg: '<polygon points="16,10 31,10 31,37 52,37 52,52 16,52" fill="#F2B880" stroke="#8C5824" stroke-width="3" stroke-linejoin="round"/>' },
        pentagon: { id: 'pentagon', complex: true, label: { id: 'Segi Lima', en: 'Pentagon' }, svg: '<polygon points="32,10 54,26 46,52 18,52 10,26" fill="#F2B880" stroke="#8C5824" stroke-width="3" stroke-linejoin="round"/>' }
      };

      function makeMoldSvg(shapeObj, rotDeg = 0, isHole = false) {
        const inner = isHole
          ? shapeObj.svg.replace(/fill="#F2B880"/g, 'fill="#3D2B1F"').replace(/stroke="#8C5824"/g, 'stroke="#261810"')
          : shapeObj.svg;
        const tf = rotDeg ? ` transform="rotate(${rotDeg} 32 32)"` : '';
        return `<svg viewBox="0 0 64 64" width="60" height="60">${isHole ? '<rect x="3" y="3" width="58" height="58" rx="12" fill="#F3E6D3" stroke="#CBB59C" stroke-width="2"/>' : ''}<g${tf}>${inner}</g></svg>`;
      }

      function makeCutCakeSvg(linesHtml) {
        return `<svg viewBox="0 0 64 64" width="64" height="64"><circle cx="32" cy="32" r="24" fill="#FFD9A0" stroke="#9C5B22" stroke-width="2.6"/><circle cx="32" cy="32" r="19" fill="#FFF3DD" stroke="#E0BE8D" stroke-width="1.4"/>${linesHtml}</svg>`;
      }

      function mirrorGridCells(cells, size) {
        return cells.map(([r, c]) => [r, size - 1 - c]);
      }

      function gridSig(cells, size) {
        const uniq = [...new Set(cells.map(([r, c]) => `${Math.max(0, Math.min(size - 1, r))},${Math.max(0, Math.min(size - 1, c))}`))].sort();
        return uniq.join('|');
      }

      function makeGridSvg(cells, size, cellColor = '#E83878', px = 64) {
        const pad = 4;
        const cellSz = (px - pad * 2) / size;
        const set = new Set(cells.map(([r, c]) => `${r},${c}`));
        let rects = '';
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            const x = pad + c * cellSz;
            const y = pad + r * cellSz;
            const active = set.has(`${r},${c}`);
            rects += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cellSz.toFixed(1)}" height="${cellSz.toFixed(1)}" rx="3" fill="${active ? '#FFF3F7' : '#FFFFFF'}" stroke="#D8C7B2" stroke-width="1.4"/>`;
            if (active) {
              rects += `<circle cx="${(x + cellSz / 2).toFixed(1)}" cy="${(y + cellSz / 2).toFixed(1)}" r="${(cellSz * 0.30).toFixed(1)}" fill="${cellColor}"/>`;
            }
          }
        }
        return `<svg viewBox="0 0 ${px} ${px}" width="${px}" height="${px}">${rects}</svg>`;
      }

      const TOPVIEW_COLORS = [
        { hex: '#E83878', stroke: '#9B1849', id: 'Pink', en: 'Pink' },
        { hex: '#F5B700', stroke: '#A67800', id: 'Kuning', en: 'Yellow' },
        { hex: '#1982C4', stroke: '#0D517D', id: 'Biru', en: 'Blue' },
        { hex: '#2CA34B', stroke: '#186E2F', id: 'Hijau', en: 'Green' }
      ];

      function makeSideCakeSvg(colorsBottomToTop) {
        const n = colorsBottomToTop.length;
        const widths = n === 2 ? [54, 34] : [58, 42, 26];
        const tierH = n === 2 ? 20 : 15;
        let y = 56;
        let rects = '<ellipse cx="36" cy="57" rx="31" ry="4" fill="#E5D5BE"/>';
        colorsBottomToTop.forEach((col, i) => {
          const w = widths[i];
          const x = 36 - w / 2;
          y -= tierH;
          rects += `<rect x="${x}" y="${y}" width="${w}" height="${tierH}" rx="4" fill="${col.hex}" stroke="${col.stroke}" stroke-width="1.8"/>`;
          rects += `<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="4" rx="2" fill="rgba(255,255,255,0.32)"/>`;
        });
        return `<svg viewBox="0 0 72 64" width="84" height="74">${rects}</svg>`;
      }

      function makeTopCakeSvg(colorsOuterToInner) {
        const n = colorsOuterToInner.length;
        const radii = n === 2 ? [24, 13] : [25, 17, 9];
        let circles = '';
        colorsOuterToInner.forEach((col, i) => {
          circles += `<circle cx="32" cy="32" r="${radii[i]}" fill="${col.hex}" stroke="${col.stroke}" stroke-width="2"/>`;
        });
        return `<svg viewBox="0 0 64 64" width="60" height="60">${circles}</svg>`;
      }

      const MYSTERY_SHAPES = {
        round: { id: 'round', label: { id: 'bulat', en: 'round' }, path: '<circle cx="32" cy="32" r="21" fill="#F2CFA0" stroke="#8C5824" stroke-width="2.6"/>' },
        square: { id: 'square', label: { id: 'kotak', en: 'square' }, path: '<rect x="12" y="12" width="40" height="40" rx="5" fill="#F2CFA0" stroke="#8C5824" stroke-width="2.6"/>' },
        heart: { id: 'heart', label: { id: 'hati', en: 'heart' }, path: '<path d="M32 53 C14 41 8 30 10 21 C12 13 20 11 26 14 C29 15.5 31 18 32 20 C33 18 35 15.5 38 14 C44 11 52 13 54 21 C56 30 50 41 32 53 Z" fill="#F2CFA0" stroke="#8C5824" stroke-width="2.6" stroke-linejoin="round"/>' },
        triangle: { id: 'triangle', label: { id: 'segitiga', en: 'triangle' }, path: '<polygon points="32,10 55,51 9,51" fill="#F2CFA0" stroke="#8C5824" stroke-width="2.6" stroke-linejoin="round"/>' },
        star: { id: 'star', label: { id: 'bintang', en: 'star' }, path: '<path d="M32 8 L38.5 23 L55 24.5 L42.5 35.5 L46 52 L32 43.5 L18 52 L21.5 35.5 L9 24.5 L25.5 23 Z" fill="#F2CFA0" stroke="#8C5824" stroke-width="2.6" stroke-linejoin="round"/>' }
      };

      const MYSTERY_TOPPINGS = {
        strawberry: { id: 'strawberry', label: { id: 'stroberi', en: 'strawberry' } },
        cherry: { id: 'cherry', label: { id: 'ceri', en: 'cherry' } },
        blueberry: { id: 'blueberry', label: { id: 'bluberi', en: 'blueberry' } },
        oreo: { id: 'oreo', label: { id: 'oreo', en: 'oreo' } }
      };

      function makeMysteryCakeSvg(shapeId, toppingId) {
        const s = MYSTERY_SHAPES[shapeId] || MYSTERY_SHAPES.round;
        const tpSvg = ICON_SVGS[toppingId] || ICON_SVGS.strawberry;
        const innerTp = tpSvg.replace(/<svg[^>]*>/, '<svg x="20" y="21" width="24" height="24" viewBox="0 0 36 36">');
        return `<svg viewBox="0 0 64 64" width="60" height="60">${s.path}${innerTp}</svg>`;
      }

      const ODD_BANKS = {
        0: [
          {
            items: [
              { id: 'strawberry', svg: () => ICON_SVGS.strawberry, idLbl: 'Stroberi', enLbl: 'Strawberry', odd: false },
              { id: 'donut', svg: () => ICON_SVGS.donut, idLbl: 'Donat', enLbl: 'Donut', odd: false },
              { id: 'cupcake', svg: () => ICON_SVGS.cupcake, idLbl: 'Cupcake', enLbl: 'Cupcake', odd: false },
              { id: 'balloon', svg: () => EXTRA_QUIZ_SVGS.balloon, idLbl: 'Balon', enLbl: 'Balloon', odd: true }
            ],
            reasonID: 'Balon bukan makanan!', reasonEN: 'Balloon is not food!'
          },
          {
            items: [
              { id: 'oreo', svg: () => ICON_SVGS.oreo, idLbl: 'Oreo', enLbl: 'Oreo', odd: false },
              { id: 'macaron', svg: () => ICON_SVGS.macaron, idLbl: 'Makaron', enLbl: 'Macaron', odd: false },
              { id: 'choco_bar', svg: () => ICON_SVGS.choco_bar, idLbl: 'Cokelat', enLbl: 'Chocolate', odd: false },
              { id: 'cat', svg: () => EXTRA_QUIZ_SVGS.cat, idLbl: 'Kucing', enLbl: 'Cat', odd: true }
            ],
            reasonID: 'Kucing bukan makanan!', reasonEN: 'Cat is not food!'
          }
        ],
        1: [
          {
            items: [
              { id: 'strawberry', svg: () => ICON_SVGS.strawberry, idLbl: 'Stroberi', enLbl: 'Strawberry', odd: false },
              { id: 'banana', svg: () => ICON_SVGS.banana, idLbl: 'Pisang', enLbl: 'Banana', odd: false },
              { id: 'blueberry', svg: () => ICON_SVGS.blueberry, idLbl: 'Bluberi', enLbl: 'Blueberry', odd: false },
              { id: 'carrot', svg: () => EXTRA_QUIZ_SVGS.carrot, idLbl: 'Wortel', enLbl: 'Carrot', odd: true }
            ],
            reasonID: 'Wortel adalah sayur, bukan buah!', reasonEN: 'Carrot is a vegetable, not a fruit!'
          },
          {
            items: [
              { id: 'green_apple', svg: () => ICON_SVGS.green_apple, idLbl: 'Apel Hijau', enLbl: 'Green Apple', odd: false },
              { id: 'orange_fruit', svg: () => ICON_SVGS.orange_fruit, idLbl: 'Jeruk', enLbl: 'Orange', odd: false },
              { id: 'mango_fruit', svg: () => ICON_SVGS.mango_fruit, idLbl: 'Mangga', enLbl: 'Mango', odd: false },
              { id: 'carrot', svg: () => EXTRA_QUIZ_SVGS.carrot, idLbl: 'Wortel', enLbl: 'Carrot', odd: true }
            ],
            reasonID: 'Wortel adalah sayur, bukan buah!', reasonEN: 'Carrot is a vegetable, not a fruit!'
          }
        ],
        2: [
          {
            items: [
              { id: 'strawberry', svg: () => ICON_SVGS.strawberry, idLbl: 'Stroberi', enLbl: 'Strawberry', odd: false },
              { id: 'cherry', svg: () => ICON_SVGS.cherry, idLbl: 'Ceri', enLbl: 'Cherry', odd: false },
              { id: 'red_apple', svg: () => ICON_SVGS.red_apple, idLbl: 'Apel Merah', enLbl: 'Red Apple', odd: false },
              { id: 'banana', svg: () => ICON_SVGS.banana, idLbl: 'Pisang', enLbl: 'Banana', odd: true }
            ],
            reasonID: 'Tiga lainnya berwarna merah!', reasonEN: 'The other three are red!'
          },
          {
            items: [
              { id: 'green_leaf', svg: () => ICON_SVGS.green_leaf, idLbl: 'Daun', enLbl: 'Leaf', odd: false },
              { id: 'green_apple', svg: () => ICON_SVGS.green_apple, idLbl: 'Apel Hijau', enLbl: 'Green Apple', odd: false },
              { id: 'kiwi', svg: () => ICON_SVGS.kiwi, idLbl: 'Kiwi', enLbl: 'Kiwi', odd: false },
              { id: 'purple_grapes', svg: () => ICON_SVGS.purple_grapes, idLbl: 'Anggur', enLbl: 'Grapes', odd: true }
            ],
            reasonID: 'Tiga lainnya berwarna hijau!', reasonEN: 'The other three are green!'
          }
        ]
      };

      const SORT_TIER_COLORS = [
        { bg: '#FFD6E0', border: '#DF8FA4' },
        { bg: '#FFE0B8', border: '#D99E57' },
        { bg: '#D4F5E2', border: '#66BA8E' },
        { bg: '#CDEEFF', border: '#6DB3DB' },
        { bg: '#E7D8FF', border: '#A784DE' }
      ];

      const QUIZ_GENERATORS = {
        // #0 Pesanan pelanggan (concrete order builder)
        order({ N, D }) {
          const cap = Math.max(5, N);
          let targetA = 2;
          let targetB = 0;
          let isRelative = false;
          if (D === 0) {
            targetA = qtRandInt(2, cap);
          } else if (D === 1) {
            targetA = qtRandInt(1, Math.max(1, cap - 1));
            targetB = qtRandInt(1, Math.max(1, cap - targetA));
          } else {
            const maxA = Math.max(1, Math.floor((cap - 1) / 2));
            targetA = qtRandInt(1, maxA);
            targetB = targetA + 1;
            isRelative = true;
          }
          return {
            mode: 'order',
            category: 'Numerik',
            interaction: 'order',
            titleID: 'Siapkan pesanan pelanggan!',
            titleEN: 'Prepare the customer order!',
            talkPromptID: 'Hitung sambil disentuh satu per satu, sudah pas dengan pesanan belum?',
            talkPromptEN: 'Count aloud as you add each fruit — does the plate match the order?',
            targetA,
            targetB,
            isRelative,
            iconA: ICON_SVGS.cherry,
            iconB: ICON_SVGS.strawberry,
            answer: { a: targetA, b: targetB },
            maxPerFruit: cap
          };
        },

        // #1 Ada yang dimakan (subtraction)
        eaten({ N, D }) {
          const cap = Math.max(5, N);
          let a = 3, b = 1, c = 0, showGhost = true;
          if (D === 0) {
            a = qtRandInt(3, cap);
            b = 1;
          } else if (D === 1) {
            a = qtRandInt(3, cap);
            b = qtRandInt(2, Math.max(2, a - 1));
          } else {
            a = qtRandInt(Math.max(4, Math.min(5, cap)), cap);
            b = qtRandInt(1, Math.max(1, a - 2));
            c = qtRandInt(1, Math.max(1, a - b - 1));
            showGhost = false;
          }
          const answer = a - b - c;
          return {
            mode: 'eaten',
            category: 'Numerik',
            interaction: 'options',
            titleID: D === 2
              ? `Ada ${a} donat. Tikus makan ${b}, kucing makan ${c}. Sisa berapa?`
              : `Ada ${a} donat. Tikus makan ${b}. Sisa berapa?`,
            titleEN: D === 2
              ? `${a} donuts. Mouse ate ${b}, cat ate ${c}. How many left?`
              : `${a} donuts. Mouse ate ${b}. How many left?`,
            talkPromptID: 'Tutup donat yang sudah dimakan, sisanya tinggal berapa?',
            talkPromptEN: 'Cover the donuts that were eaten — how many are left?',
            a, b, c, showGhost, answer,
            choices: qtMakeNumericChoices(answer, 1, cap)
          };
        },

        // #2 Lengkapi lilin (complements to target)
        candles({ N, D }) {
          const cap = Math.max(5, N);
          const target = qtRandInt(Math.min(5, cap), cap);
          let missing;
          if (D === 0) {
            missing = qtRandInt(1, Math.min(2, target - 1));
          } else {
            const hi = Math.max(2, target - 2);
            missing = qtRandInt(2, Math.min(hi, target - 1));
          }
          const have = target - missing;
          const showSlots = D < 2;
          return {
            mode: 'candles',
            category: 'Numerik',
            interaction: 'options',
            titleID: `Mau pasang ${target} lilin. Sudah ada ${have}. Kurang berapa?`,
            titleEN: `We need ${target} candles and have ${have}. How many more?`,
            talkPromptID: 'Lanjutkan hitungan dari lilin yang ada sampai ke target.',
            talkPromptEN: 'Count on from the candles already there up to the target.',
            target, have, missing, showSlots,
            answer: missing,
            choices: qtMakeNumericChoices(missing, 1, cap)
          };
        },

        // #3 Kotak kue (counting on / part-whole addition)
        cakebox({ N, D }) {
          const cap = Math.max(5, N);
          let boxes = [];
          let loose = 1;
          if (D === 0) {
            const total = qtRandInt(3, cap);
            const inBox = qtRandInt(1, total - 1);
            loose = total - inBox;
            boxes = [{ count: inBox, labeled: false }];
          } else if (D === 1) {
            const total = qtRandInt(3, cap);
            const inBox = qtRandInt(1, total - 1);
            loose = total - inBox;
            boxes = [{ count: inBox, labeled: true }];
          } else {
            const total = qtRandInt(Math.min(4, cap), cap);
            const b1 = qtRandInt(1, Math.max(1, total - 2));
            const b2 = qtRandInt(1, Math.max(1, total - b1 - 1));
            loose = total - b1 - b2;
            boxes = [{ count: b1, labeled: true }, { count: b2, labeled: true }];
          }
          const answer = boxes.reduce((s, bx) => s + bx.count, 0) + loose;
          return {
            mode: 'cakebox',
            category: 'Numerik',
            interaction: 'options',
            titleID: 'Ada berapa kue semuanya?',
            titleEN: 'How many cakes are there in total?',
            talkPromptID: 'Mulai dari angka di dalam kotak, lalu teruskan menghitung.',
            talkPromptEN: 'Start from the number on the box, then keep counting on.',
            boxes, loose, answer,
            choices: qtMakeNumericChoices(answer, 1, cap)
          };
        },

        // #4 Loncat angka (number sequence & skip counting — upgraded)
        skipseq({ N, D }) {
          const cap = Math.max(5, N);
          let step = 1;
          let st = 1;
          let blankIdx = 3;
          if (D === 0) {
            step = 1;
            st = qtRandInt(1, Math.max(1, cap - 3));
            blankIdx = 3;
          } else if (D === 1) {
            step = 1;
            st = qtRandInt(1, Math.max(1, cap - 3));
            blankIdx = qtRandInt(1, 2);
          } else {
            if (cap <= 5) {
              step = -1;
              st = qtRandInt(4, 5);
            } else if (cap >= 7 && Math.random() > 0.45) {
              step = 2;
              st = qtRandInt(1, Math.max(1, cap - 6));
            } else {
              step = -1;
              st = qtRandInt(4, cap);
            }
            blankIdx = qtRandInt(0, 3);
          }
          const seq = [0, 1, 2, 3].map((i) => st + i * step);
          // Safety guard: ensure strictly >= 1
          const minInSeq = Math.min(...seq);
          if (minInSeq < 1) {
            const shift = 1 - minInSeq;
            for (let i = 0; i < seq.length; i++) seq[i] += shift;
          }
          const answer = seq[blankIdx];
          return {
            mode: 'skipseq',
            category: 'Numerik',
            interaction: 'options',
            titleID: 'Angka berapa yang hilang?',
            titleEN: 'Which number is missing?',
            talkPromptID: 'Sebutkan angkanya berurutan, selisih tiap kotak berapa?',
            talkPromptEN: 'Say the numbers in order — how big is each jump?',
            seq, blankIdx, step, answer,
            choices: qtMakeNumericChoices(answer, 1, Math.max(cap, Math.max(...seq)))
          };
        },

        // #5 Papan harta (ordinal number board)
        treasure({ N, D }) {
          const cap = Math.max(5, N);
          const cols = 5;
          let startPos = 1;
          let moves = [];
          let endPos = 1;
          let found = false;

          for (let attempt = 0; attempt < 40; attempt++) {
            const candStart = qtRandInt(1, cap);
            let cur = candStart;
            const candMoves = [];
            let ok = true;
            if (D === 0) {
              const delta = qtShuffle([1, 2, -1, -2])[0];
              if (cur + delta < 1 || cur + delta > cap) { ok = false; }
              else { cur += delta; candMoves.push(delta); }
            } else if (D === 1) {
              const firstDir = Math.random() > 0.5 ? 1 : -1;
              for (let s = 0; s < 2; s++) {
                const dir = s % 2 === 0 ? firstDir : -firstDir;
                const mag = qtRandInt(1, 2);
                const delta = dir * mag;
                if (cur + delta < 1 || cur + delta > cap) { ok = false; break; }
                cur += delta;
                candMoves.push(delta);
              }
            } else {
              const poolSteps = cap > 5 ? [1, 2, -1, -2, cols] : [1, 2, -1, -2];
              if (cap > 5) {
                const downIdx = qtRandInt(0, 2);
                for (let s = 0; s < 3; s++) {
                  const delta = s === downIdx ? cols : qtShuffle([1, 2, -1, -2])[0];
                  if (cur + delta < 1 || cur + delta > cap) { ok = false; break; }
                  cur += delta;
                  candMoves.push(delta);
                }
              } else {
                for (let s = 0; s < 3; s++) {
                  const delta = qtShuffle(poolSteps)[0];
                  if (cur + delta < 1 || cur + delta > cap) { ok = false; break; }
                  cur += delta;
                  candMoves.push(delta);
                }
              }
            }
            if (ok && candMoves.length > 0 && cur >= 1 && cur <= cap) {
              startPos = candStart;
              moves = candMoves;
              endPos = cur;
              found = true;
              break;
            }
          }
          if (!found) {
            startPos = 2;
            moves = [1];
            endPos = 3;
          }
          const formatMove = (m, isID) => {
            if (m === cols) return isID ? '↓ turun 1' : '↓ down 1';
            if (m > 0) return isID ? `→ maju ${m}` : `→ forward ${m}`;
            return isID ? `← mundur ${Math.abs(m)}` : `← back ${Math.abs(m)}`;
          };
          return {
            mode: 'treasure',
            category: 'Numerik',
            interaction: 'options',
            titleID: `Mulai di petak ${startPos}. Di mana hartanya?`,
            titleEN: `Start at tile ${startPos}. Where is the treasure?`,
            talkPromptID: 'Gerakkan jari satu petak per langkah sesuai arahnya.',
            talkPromptEN: 'Move your finger one tile per step following each arrow.',
            boardMax: cap, cols, startPos,
            moves: moves.map((m) => ({ delta: m, id: formatMove(m, true), en: formatMove(m, false) })),
            answer: endPos,
            choices: qtMakeNumericChoices(endPos, 1, cap)
          };
        },

        // #6 Cetakan kue (shape recognition & mental rotation)
        mold({ D }) {
          const allShapes = Object.values(MOLD_SHAPES);
          const complexShapes = allShapes.filter((s) => s.complex);
          const targetPool = D === 2 ? complexShapes : allShapes;
          const target = qtShuffle(targetPool)[0];
          const optCount = D === 0 ? 3 : 4;
          const others = qtShuffle(allShapes.filter((s) => s.id !== target.id)).slice(0, optCount - 1);
          const targetRot = D === 2 ? qtShuffle([90, 180, 270])[0] : 0;
          const options = qtShuffle([target, ...others]).map((s) => ({
            id: s.id,
            labelID: s.label.id,
            labelEN: s.label.en,
            svg: makeMoldSvg(s, s.id === target.id ? targetRot : 0, false)
          }));
          return {
            mode: 'mold',
            category: 'Geometri',
            interaction: 'visual_options',
            titleID: D === 2 ? 'Kue mana yang pas (boleh diputar)?' : 'Kue mana yang pas dengan cetakan?',
            titleEN: D === 2 ? 'Which cake fits the mold (may be rotated)?' : 'Which cake fits this mold?',
            talkPromptID: 'Lihat jumlah sisi dan sudutnya, bukan cuma posisinya.',
            talkPromptEN: 'Look at the number of sides and corners, not just the angle.',
            holeSvg: makeMoldSvg(target, 0, true),
            options,
            answer: target.id
          };
        },

        // #7 Potong adil (equal parts / early fractions)
        faircut({ D }) {
          let parts = 2;
          let sets;
          if (D === 0) {
            parts = 2;
            const eq = Math.random() > 0.5
              ? '<line x1="32" y1="8" x2="32" y2="56" stroke="#8C5824" stroke-width="3"/>'
              : '<line x1="8" y1="32" x2="56" y2="32" stroke="#8C5824" stroke-width="3"/>';
            sets = [
              { id: 'eq', svg: makeCutCakeSvg(eq), ok: true },
              { id: 'd1', svg: makeCutCakeSvg('<line x1="20" y1="11" x2="20" y2="53" stroke="#8C5824" stroke-width="3"/>'), ok: false },
              { id: 'd2', svg: makeCutCakeSvg('<line x1="11" y1="44" x2="53" y2="44" stroke="#8C5824" stroke-width="3"/>'), ok: false }
            ];
          } else if (D === 1) {
            parts = 4;
            sets = [
              { id: 'eq', svg: makeCutCakeSvg('<line x1="32" y1="8" x2="32" y2="56" stroke="#8C5824" stroke-width="2.6"/><line x1="8" y1="32" x2="56" y2="32" stroke="#8C5824" stroke-width="2.6"/>'), ok: true },
              { id: 'd1', svg: makeCutCakeSvg('<line x1="21" y1="11" x2="21" y2="53" stroke="#8C5824" stroke-width="2.6"/><line x1="8" y1="32" x2="56" y2="32" stroke="#8C5824" stroke-width="2.6"/>'), ok: false },
              { id: 'd2', svg: makeCutCakeSvg('<line x1="20" y1="11" x2="20" y2="53" stroke="#8C5824" stroke-width="2.6"/><line x1="32" y1="8" x2="32" y2="56" stroke="#8C5824" stroke-width="2.6"/><line x1="44" y1="11" x2="44" y2="53" stroke="#8C5824" stroke-width="2.6"/>'), ok: false }
            ];
          } else {
            parts = 3;
            const yCut = '<line x1="32" y1="32" x2="32" y2="8" stroke="#8C5824" stroke-width="2.8"/><line x1="32" y1="32" x2="52.8" y2="44" stroke="#8C5824" stroke-width="2.8"/><line x1="32" y1="32" x2="11.2" y2="44" stroke="#8C5824" stroke-width="2.8"/>';
            sets = [
              { id: 'eq', svg: makeCutCakeSvg(yCut), ok: true },
              { id: 'd1', svg: makeCutCakeSvg('<line x1="32" y1="32" x2="32" y2="8" stroke="#8C5824" stroke-width="2.8"/><line x1="32" y1="32" x2="54" y2="24" stroke="#8C5824" stroke-width="2.8"/><line x1="32" y1="32" x2="11" y2="44" stroke="#8C5824" stroke-width="2.8"/>'), ok: false },
              { id: 'd2', svg: makeCutCakeSvg('<line x1="22" y1="10" x2="22" y2="54" stroke="#8C5824" stroke-width="2.8"/><line x1="42" y1="10" x2="42" y2="54" stroke="#8C5824" stroke-width="2.8"/>'), ok: false }
            ];
          }
          const options = qtShuffle(sets).map((o) => ({ id: o.id, svg: o.svg }));
          return {
            mode: 'faircut',
            category: 'Geometri',
            interaction: 'visual_options',
            titleID: `Mana potongan adil untuk ${parts} anak?`,
            titleEN: `Which cut shares equally among ${parts} kids?`,
            talkPromptID: 'Apakah setiap anak mendapat bagian yang besarnya sama?',
            talkPromptEN: 'Does every child get the exact same size slice?',
            parts,
            options,
            answer: 'eq'
          };
        },

        // #8 Cermin topping (reflection symmetry)
        mirror({ D }) {
          const size = D === 0 ? 2 : (D === 1 ? 3 : 4);
          const count = D === 0 ? 1 : (D === 1 ? 3 : 6);
          const allCoords = [];
          for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) allCoords.push([r, c]);
          }
          let base = [];
          let mirrored = [];
          let opts = [];

          for (let attempt = 0; attempt < 50; attempt++) {
            base = qtShuffle(allCoords).slice(0, count);
            mirrored = mirrorGridCells(base, size);
            const mSig = gridSig(mirrored, size);
            const candidates = [
              base, // identity
              base.map(([r, c]) => [size - 1 - r, c]), // vertical flip
              mirrored.map(([r, c]) => [r, (c + 1) % size]), // shifted right
              mirrored.map(([r, c]) => [(r + 1) % size, c]), // shifted down
              base.map(([r, c]) => [size - 1 - r, size - 1 - c]) // rotated 180
            ];
            const uniqMap = new Map();
            uniqMap.set(mSig, { id: 'mirror', cells: mirrored });
            for (let i = 0; i < candidates.length; i++) {
              const s = gridSig(candidates[i], size);
              if (!uniqMap.has(s)) {
                uniqMap.set(s, { id: `d${i}`, cells: candidates[i] });
              }
            }
            if (uniqMap.size >= 3) {
              const dist = [...uniqMap.values()].filter((o) => o.id !== 'mirror').slice(0, 2);
              opts = qtShuffle([{ id: 'mirror', cells: mirrored }, ...dist]);
              break;
            }
          }
          const cellColor = '#E83878';
          return {
            mode: 'mirror',
            category: 'Geometri',
            interaction: 'visual_options',
            titleID: 'Mana pantulan cermin yang benar?',
            titleEN: 'Which grid is the true mirror reflection?',
            talkPromptID: 'Yang paling dekat dengan cermin harus tetap paling dekat di pantulan.',
            talkPromptEN: 'Toppings closest to the mirror must stay closest in the reflection.',
            gridSize: size,
            sourceSvg: makeGridSvg(base, size, cellColor, 76),
            options: opts.map((o) => ({ id: o.id, svg: makeGridSvg(o.cells, size, cellColor, 62) })),
            answer: 'mirror'
          };
        },

        // #9 Intip dari atas (perspective taking / nested shapes)
        topview({ D }) {
          const tiers = D === 0 ? 2 : 3;
          const optCount = D === 2 ? 4 : 3;
          const chosen = qtShuffle(TOPVIEW_COLORS).slice(0, tiers); // index 0 = bottom (outermost)
          const correctSig = chosen.map((c) => c.hex).join(',');
          const perms = [];
          const permute = (arr, acc = []) => {
            if (!arr.length) { perms.push(acc); return; }
            for (let i = 0; i < arr.length; i++) {
              permute(arr.slice(0, i).concat(arr.slice(i + 1)), acc.concat(arr[i]));
            }
          };
          permute(chosen);
          const distractors = [];
          const seen = new Set([correctSig]);
          qtShuffle(perms).forEach((p) => {
            const s = p.map((c) => c.hex).join(',');
            if (!seen.has(s) && distractors.length < optCount - 1) {
              seen.add(s);
              distractors.push(p);
            }
          });
          // For 2-tier cakes, only 2 permutations exist; add a 3rd distinct palette pair
          if (distractors.length < optCount - 1) {
            const unused = TOPVIEW_COLORS.find((c) => !chosen.some((x) => x.hex === c.hex)) || TOPVIEW_COLORS[0];
            distractors.push([chosen[0], unused]);
          }
          const options = qtShuffle([chosen, ...distractors]).map((arr) => {
            const id = arr.map((c) => c.hex).join(',');
            return { id, svg: makeTopCakeSvg(arr) };
          });
          return {
            mode: 'topview',
            category: 'Geometri',
            interaction: 'visual_options',
            titleID: 'Jika diintip dari atas, mana yang benar?',
            titleEN: 'Viewed from directly above, which matches?',
            talkPromptID: 'Lapisan paling bawah akan terlihat paling luar dari atas.',
            talkPromptEN: 'The bottom layer shows as the outermost ring from above.',
            sideSvg: makeSideCakeSvg(chosen),
            options,
            answer: correctSig
          };
        },

        // #10 Pola kue (repeating patterns)
        pattern({ D }) {
          const fruitPool = ['strawberry', 'blueberry', 'banana', 'kiwi', 'orange_fruit', 'cherry', 'donut', 'oreo', 'star'];
          const picked = qtShuffle(fruitPool).slice(0, 3);
          const [A, B, C] = picked;
          let unit = [A, B];
          let len = 6;
          let blankIdx = 5;
          if (D === 1) {
            if (Math.random() > 0.5) { unit = [A, A, B]; }
            else { unit = [A, B, C]; }
            len = 7;
            blankIdx = 6;
          } else if (D === 2) {
            unit = [A, B, B, C];
            len = 8;
            blankIdx = qtRandInt(3, 6);
          }
          const seq = Array.from({ length: len }, (_, i) => unit[i % unit.length]);
          const answer = seq[blankIdx];
          const optIds = D === 0 ? qtShuffle([A, B, C]) : qtShuffle([A, B, C]);
          return {
            mode: 'pattern',
            category: 'Logika',
            interaction: 'visual_options',
            titleID: 'Buah apa untuk mengisi bagian ? ini?',
            titleEN: 'Which item completes the pattern?',
            talkPromptID: 'Ucapkan urutan buahnya dari awal sampai ketemu unit yang berulang.',
            talkPromptEN: 'Say the pattern aloud from the start to find the repeating unit.',
            seq, blankIdx,
            options: optIds.map((id) => ({
              id,
              svg: `<div class="pat-opt-svg">${ICON_SVGS[id] || ICON_SVGS.star}</div>`
            })),
            answer
          };
        },

        // #11 Si beda (classification / odd one out)
        odd1out({ D }) {
          const bank = ODD_BANKS[D] || ODD_BANKS[0];
          const round = qtShuffle(bank)[0];
          const items = qtShuffle(round.items);
          const oddItem = items.find((x) => x.odd);
          return {
            mode: 'odd1out',
            category: 'Logika',
            interaction: 'visual_options',
            titleID: 'Mana yang berbeda?',
            titleEN: 'Which one does not belong?',
            talkPromptID: 'Apa kesamaan tiga gambar ini, lalu mana yang keluar dari kelompok?',
            talkPromptEN: 'What do three of these have in common, and which one is different?',
            reasonID: round.reasonID,
            reasonEN: round.reasonEN,
            options: items.map((it) => ({
              id: it.id,
              labelID: it.idLbl,
              labelEN: it.enLbl,
              svg: `<div class="pat-opt-svg">${it.svg()}</div>`
            })),
            answer: oddItem.id
          };
        },

        // #12 Urutkan tingkat (seriation — concrete stacking)
        sorttier({ D }) {
          const count = D + 3; // 3, 4, or 5
          const baseWidths = count === 3 ? [100, 72, 46] : (count === 4 ? [100, 80, 60, 40] : [100, 84, 68, 52, 36]);
          const colors = qtShuffle(SORT_TIER_COLORS);
          const tiers = baseWidths.map((w, i) => ({
            id: `t${i}`,
            widthPct: w,
            color: colors[i % colors.length].bg,
            border: colors[i % colors.length].border
          }));
          let scrambled = qtShuffle(tiers);
          // Avoid already-solved descending order
          if (scrambled.every((t, i) => i === 0 || t.widthPct < scrambled[i - 1].widthPct)) {
            scrambled = scrambled.reverse();
          }
          return {
            mode: 'sorttier',
            category: 'Logika',
            interaction: 'sort',
            titleID: 'Susun kue dari paling LEBAR ke paling KECIL!',
            titleEN: 'Stack the tiers from WIDEST to SMALLEST!',
            talkPromptID: 'Cari lapisan paling lebar dulu supaya menara kue tidak goyah.',
            talkPromptEN: 'Pick the widest layer first so the cake tower stays steady.',
            tiers: scrambled,
            tierMap: Object.fromEntries(tiers.map((t) => [t.id, t])),
            tierCount: count,
            answer: tiers.map((t) => t.id)
          };
        },

        // #13 Kue misterius (boolean elimination)
        mystery({ D }) {
          const shapeKeys = Object.keys(MYSTERY_SHAPES);
          const topKeys = Object.keys(MYSTERY_TOPPINGS);
          let cards = [];
          let targetIdx = 0;
          let cluesID = [];
          let cluesEN = [];

          for (let attempt = 0; attempt < 60; attempt++) {
            let matchFn;
            if (D === 0) {
              const targetShape = qtShuffle(['square', 'heart', 'triangle', 'star'])[0];
              cluesID = [`Bentuknya ${MYSTERY_SHAPES[targetShape].label.id}`];
              cluesEN = [`It is ${MYSTERY_SHAPES[targetShape].label.en}`];
              matchFn = (c) => c.shape === targetShape;
            } else if (D === 1) {
              const notShape = 'round';
              const hasTop = qtShuffle(topKeys)[0];
              cluesID = [
                `BUKAN ${MYSTERY_SHAPES[notShape].label.id}`,
                `Ada topping ${MYSTERY_TOPPINGS[hasTop].label.id}`
              ];
              cluesEN = [
                `NOT ${MYSTERY_SHAPES[notShape].label.en}`,
                `Has ${MYSTERY_TOPPINGS[hasTop].label.en}`
              ];
              matchFn = (c) => c.shape !== notShape && c.topping === hasTop;
            } else {
              const notShape = qtShuffle(['round', 'square'])[0];
              const notTop = qtShuffle(['cherry', 'strawberry'])[0];
              cluesID = [
                `BUKAN ${MYSTERY_SHAPES[notShape].label.id}`,
                `BUKAN ${MYSTERY_TOPPINGS[notTop].label.id}`
              ];
              cluesEN = [
                `NOT ${MYSTERY_SHAPES[notShape].label.en}`,
                `NO ${MYSTERY_TOPPINGS[notTop].label.en}`
              ];
              matchFn = (c) => c.shape !== notShape && c.topping !== notTop;
            }

            const allCombos = [];
            shapeKeys.forEach((sh) => topKeys.forEach((tp) => allCombos.push({ shape: sh, topping: tp })));
            const good = qtShuffle(allCombos.filter(matchFn));
            const bad = qtShuffle(allCombos.filter((c) => !matchFn(c)));
            if (good.length >= 1 && bad.length >= 3) {
              const pickGood = good[0];
              const pickBad = [];
              const seenShape = new Set([pickGood.shape]);
              // Prefer varied shapes among distractors
              for (const b of bad) {
                if (pickBad.length >= 3) break;
                if (!seenShape.has(b.shape)) { seenShape.add(b.shape); pickBad.push(b); }
              }
              for (const b of bad) {
                if (pickBad.length >= 3) break;
                if (!pickBad.includes(b)) pickBad.push(b);
              }
              cards = qtShuffle([pickGood, ...pickBad]).map((c, idx) => ({
                id: `${c.shape}_${c.topping}_${idx}`,
                shape: c.shape,
                topping: c.topping,
                isTarget: c === pickGood,
                svg: makeMysteryCakeSvg(c.shape, c.topping)
              }));
              targetIdx = cards.findIndex((c) => c.isTarget);
              break;
            }
          }

          return {
            mode: 'mystery',
            category: 'Logika',
            interaction: 'visual_options',
            titleID: 'Temukan kue misterius!',
            titleEN: 'Find the mystery cake!',
            talkPromptID: 'Cek petunjuk satu per satu: coret yang tidak memenuhi syarat.',
            talkPromptEN: 'Check one clue at a time and rule out cakes that do not match.',
            cluesID, cluesEN,
            options: cards.map((c) => ({ id: c.id, svg: c.svg })),
            answer: cards[targetIdx].id
          };
        },

        // #14 Timbangan (equivalence & proportional substitution)
        balance({ N, D }) {
          const cap = Math.max(5, N);
          let k = 2;
          let n = 1;
          let reverse = false;
          if (D === 0) {
            k = 2;
            n = qtRandInt(1, Math.min(2, Math.max(1, Math.floor(cap / k))));
          } else if (D === 1) {
            const maxK = Math.max(2, Math.min(4, Math.floor(cap / 2)));
            k = qtRandInt(2, maxK);
            n = qtRandInt(1, Math.max(1, Math.floor(cap / k)));
            if (Math.floor(cap / k) >= 2 && n < 2) n = 2;
          } else {
            const maxK = Math.max(2, Math.min(3, Math.floor(cap / 2)));
            k = qtRandInt(2, maxK);
            n = qtRandInt(1, Math.min(4, Math.max(1, Math.floor(cap / k))));
            reverse = true;
          }
          const total = n * k;
          const answer = reverse ? n : total;
          return {
            mode: 'balance',
            category: 'Logika',
            interaction: 'options',
            titleID: reverse
              ? `${total} ceri sama berat dengan berapa donat?`
              : `${n} donat sama berat dengan berapa ceri?`,
            titleEN: reverse
              ? `${total} cherries balance how many donuts?`
              : `${n} donuts balance how many cherries?`,
            talkPromptID: 'Kalau 1 donat setara sekian ceri, berapa total cerinya?',
            talkPromptEN: 'If 1 donut equals that many cherries, count them together!',
            k, n, total, reverse, answer,
            choices: qtMakeNumericChoices(answer, 1, cap)
          };
        }
      };

      function isQuizAnswerCorrect(q, selected) {
        if (!q || selected === null || selected === undefined) return false;
        if (q.mode === 'order') {
          if (typeof selected !== 'object') return false;
          return selected.a === q.targetA && selected.b === q.targetB;
        }
        if (q.mode === 'sorttier') {
          if (!Array.isArray(selected) || selected.length !== q.tierCount) return false;
          for (let i = 1; i < selected.length; i++) {
            const prevW = q.tierMap[selected[i - 1]]?.widthPct ?? 0;
            const curW = q.tierMap[selected[i]]?.widthPct ?? Infinity;
            if (!(curW < prevW)) return false;
          }
          return true;
        }
        return selected === q.answer;
      }

      function renderRichQuiz(q, inner, actions, titleEl, isID) {
        titleEl.textContent = isID ? q.titleID : q.titleEN;
        const box = document.createElement('div');
        box.className = 'quiz-box rich-quiz-box';

        const appendNumericChoices = () => {
          const ansGrid = document.createElement('div');
          ansGrid.className = 'answer-grid';
          q.choices.forEach((num) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'answer-btn' + (state.selectedAnswer === num ? ' selected' : '');
            btn.textContent = String(num);
            btn.onclick = () => {
              state.selectedAnswer = num;
              speak(num);
              state.quizWrong = false;
              playPop();
              render();
            };
            ansGrid.appendChild(btn);
          });
          actions.appendChild(ansGrid);
        };

        const appendVisualOptions = (cols = 0) => {
          const grid = document.createElement('div');
          grid.className = 'visual-opt-grid' + (cols ? ` cols-${cols}` : (q.options.length === 3 ? ' cols-3' : ' cols-2'));
          q.options.forEach((opt) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'visual-opt-btn' + (state.selectedAnswer === opt.id ? ' selected' : '');
            btn.innerHTML = opt.svg;
            if (opt.labelID || opt.labelEN) {
              const cap = document.createElement('span');
              cap.className = 'visual-opt-cap';
              cap.textContent = isID ? opt.labelID : opt.labelEN;
              btn.appendChild(cap);
            }
            btn.onclick = () => {
              state.selectedAnswer = opt.id;
              state.quizWrong = false;
              playPop();
              render();
            };
            grid.appendChild(btn);
          });
          inner.appendChild(grid);
        };

        if (q.mode === 'order') {
          if (!state.selectedAnswer || typeof state.selectedAnswer !== 'object') {
            state.selectedAnswer = { a: 0, b: 0 };
          }
          const cur = state.selectedAnswer;

          const ticket = document.createElement('div');
          ticket.className = 'order-ticket';
          const lineA = document.createElement('div');
          lineA.className = 'order-ticket-line';
          lineA.innerHTML = `<span class="order-mini-ico">${q.iconA}</span><strong>${q.targetA}</strong>`;
          ticket.appendChild(lineA);
          if (q.targetB > 0) {
            const lineB = document.createElement('div');
            lineB.className = 'order-ticket-line';
            lineB.innerHTML = q.isRelative
              ? `<span class="order-mini-ico">${q.iconB}</span><strong>${isID ? '1 lebih banyak' : '1 more'}</strong>`
              : `<span class="order-mini-ico">${q.iconB}</span><strong>${q.targetB}</strong>`;
            ticket.appendChild(lineB);
          }

          const plate = document.createElement('div');
          plate.className = 'order-plate';
          const renderIcons = (count, svg) => {
            let html = '';
            for (let i = 0; i < count; i++) html += `<span class="order-plate-ico">${svg}</span>`;
            return html;
          };
          plate.innerHTML = (cur.a + cur.b) === 0
            ? `<span class="order-empty">${isID ? 'Ketuk + untuk taruh buah' : 'Tap + to add fruit'}</span>`
            : renderIcons(cur.a, q.iconA) + renderIcons(cur.b, q.iconB);

          const controls = document.createElement('div');
          controls.className = 'order-controls';
          const makeStepper = (key, svg, label) => {
            const wrap = document.createElement('div');
            wrap.className = 'order-stepper';
            const minus = document.createElement('button');
            minus.type = 'button';
            minus.className = 'step-btn';
            minus.textContent = '−';
            minus.disabled = cur[key] <= 0;
            minus.onclick = () => {
              state.selectedAnswer = { ...cur, [key]: Math.max(0, cur[key] - 1) };
              state.quizWrong = false;
              playPop();
              render();
            };
            const mid = document.createElement('div');
            mid.className = 'order-step-mid';
            mid.innerHTML = `<span class="order-mini-ico">${svg}</span><span>${cur[key]}</span>`;
            mid.setAttribute('aria-label', label);
            const plus = document.createElement('button');
            plus.type = 'button';
            plus.className = 'step-btn';
            plus.textContent = '+';
            plus.disabled = cur[key] >= q.maxPerFruit;
            plus.onclick = () => {
              const nextVal = Math.min(q.maxPerFruit, cur[key] + 1);
              state.selectedAnswer = { ...cur, [key]: nextVal };
              state.quizWrong = false;
              playChime(nextVal - 1);
              speak(nextVal);
              render();
            };
            wrap.append(minus, mid, plus);
            return wrap;
          };
          controls.appendChild(makeStepper('a', q.iconA, isID ? 'Ceri' : 'Cherries'));
          if (q.targetB > 0) {
            controls.appendChild(makeStepper('b', q.iconB, isID ? 'Stroberi' : 'Strawberries'));
          }

          box.append(ticket, plate, controls);
          inner.appendChild(box);
          return;
        }

        if (q.mode === 'eaten') {
          const row = document.createElement('div');
          row.className = 'eaten-row';
          const intact = q.showGhost ? q.answer : q.a;
          for (let i = 0; i < intact; i++) {
            const sp = document.createElement('span');
            sp.className = 'eaten-item';
            sp.innerHTML = ICON_SVGS.donut;
            row.appendChild(sp);
          }
          if (q.showGhost) {
            for (let i = 0; i < q.b; i++) {
              const sp = document.createElement('span');
              sp.className = 'eaten-item eaten-ghost';
              sp.innerHTML = ICON_SVGS.donut;
              row.appendChild(sp);
            }
          }
          box.appendChild(row);
          const badges = document.createElement('div');
          badges.className = 'eaten-badges';
          badges.innerHTML = `<span class="eaten-badge">${EXTRA_QUIZ_SVGS.mouse} <b>−${q.b}</b></span>`
            + (q.c > 0 ? `<span class="eaten-badge">${EXTRA_QUIZ_SVGS.cat} <b>−${q.c}</b></span>` : '');
          box.appendChild(badges);
          inner.appendChild(box);
          appendNumericChoices();
          return;
        }

        if (q.mode === 'candles') {
          const bar = document.createElement('div');
          bar.className = 'candle-bar';
          for (let i = 0; i < q.have; i++) {
            const sp = document.createElement('span');
            sp.className = 'candle-item';
            sp.innerHTML = EXTRA_QUIZ_SVGS.mini_candle;
            bar.appendChild(sp);
          }
          if (q.showSlots) {
            for (let i = 0; i < q.missing; i++) {
              const sl = document.createElement('span');
              sl.className = 'candle-slot-empty';
              sl.textContent = '?';
              bar.appendChild(sl);
            }
          } else {
            const tag = document.createElement('span');
            tag.className = 'candle-target-pill';
            tag.textContent = isID ? `Target: ${q.target}` : `Goal: ${q.target}`;
            box.appendChild(tag);
          }
          box.appendChild(bar);
          inner.appendChild(box);
          appendNumericChoices();
          return;
        }

        if (q.mode === 'cakebox') {
          const row = document.createElement('div');
          row.className = 'cakebox-row';
          q.boxes.forEach((bx) => {
            const crate = document.createElement('div');
            crate.className = 'cakebox-crate' + (bx.labeled ? ' is-labeled' : '');
            if (bx.labeled) {
              crate.innerHTML = `<span class="crate-ico">${EXTRA_QUIZ_SVGS.crate}</span><strong class="crate-num">${bx.count}</strong>`;
            } else {
              let innerCakes = '';
              for (let i = 0; i < bx.count; i++) innerCakes += `<span class="crate-mini">${EXTRA_QUIZ_SVGS.cake_mini}</span>`;
              crate.innerHTML = innerCakes;
            }
            row.appendChild(crate);
          });
          const plus = document.createElement('span');
          plus.className = 'cakebox-plus';
          plus.textContent = '+';
          row.appendChild(plus);
          const looseWrap = document.createElement('div');
          looseWrap.className = 'cakebox-loose';
          for (let i = 0; i < q.loose; i++) {
            const sp = document.createElement('span');
            sp.className = 'crate-mini';
            sp.innerHTML = EXTRA_QUIZ_SVGS.cake_mini;
            looseWrap.appendChild(sp);
          }
          row.appendChild(looseWrap);
          box.appendChild(row);
          inner.appendChild(box);
          appendNumericChoices();
          return;
        }

        if (q.mode === 'skipseq') {
          const row = document.createElement('div');
          row.className = 'seq-row';
          q.seq.forEach((n, idx) => {
            const chip = document.createElement('div');
            chip.className = 'seq-chip' + (idx === q.blankIdx ? ' blank' : '');
            chip.textContent = idx === q.blankIdx ? '?' : String(n);
            row.appendChild(chip);
          });
          box.appendChild(row);
          inner.appendChild(box);
          appendNumericChoices();
          return;
        }

        if (q.mode === 'treasure') {
          const stepsBar = document.createElement('div');
          stepsBar.className = 'treasure-steps';
          q.moves.forEach((m, idx) => {
            const pill = document.createElement('span');
            pill.className = 'treasure-pill';
            pill.textContent = `${idx + 1}. ${isID ? m.id : m.en}`;
            stepsBar.appendChild(pill);
          });
          box.appendChild(stepsBar);

          const board = document.createElement('div');
          board.className = 'treasure-board';
          for (let num = 1; num <= q.boardMax; num++) {
            const key = `tr-${num}`;
            const cell = document.createElement('button');
            cell.type = 'button';
            cell.className = 'treasure-cell' + (num === q.startPos ? ' start-cell' : '') + (state.litItems.has(key) ? ' traced-cell' : '');
            cell.textContent = num === q.startPos ? `★${num}` : String(num);
            cell.onclick = () => {
              if (state.litItems.has(key)) state.litItems.delete(key);
              else state.litItems.add(key);
              playPop();
              render();
            };
            board.appendChild(cell);
          }
          box.appendChild(board);
          inner.appendChild(box);
          appendNumericChoices();
          return;
        }

        if (q.mode === 'mold') {
          box.innerHTML = `<div class="mold-target">${q.holeSvg}</div>`;
          inner.appendChild(box);
          appendVisualOptions(q.options.length === 3 ? 3 : 2);
          return;
        }

        if (q.mode === 'faircut') {
          appendVisualOptions(3);
          return;
        }

        if (q.mode === 'mirror') {
          const stage = document.createElement('div');
          stage.className = 'mirror-stage';
          stage.innerHTML = `${q.sourceSvg}<div class="mirror-divider" aria-hidden="true"></div><div class="mirror-qbox">?</div>`;
          box.appendChild(stage);
          inner.appendChild(box);
          appendVisualOptions(3);
          return;
        }

        if (q.mode === 'topview') {
          box.innerHTML = `<div class="topview-side">${q.sideSvg}<span class="topview-arrow">👁 ↓</span></div>`;
          inner.appendChild(box);
          appendVisualOptions(q.options.length === 4 ? 2 : 3);
          return;
        }

        if (q.mode === 'pattern') {
          const row = document.createElement('div');
          row.className = 'pattern-row';
          q.seq.forEach((id, idx) => {
            const tile = document.createElement('div');
            tile.className = 'pattern-tile' + (idx === q.blankIdx ? ' blank' : '');
            tile.innerHTML = idx === q.blankIdx ? '?' : (ICON_SVGS[id] || ICON_SVGS.star);
            row.appendChild(tile);
          });
          box.appendChild(row);
          inner.appendChild(box);
          appendVisualOptions(3);
          return;
        }

        if (q.mode === 'odd1out') {
          appendVisualOptions(2);
          return;
        }

        if (q.mode === 'sorttier') {
          if (!Array.isArray(state.selectedAnswer)) state.selectedAnswer = [];
          const picked = state.selectedAnswer;

          const tower = document.createElement('div');
          tower.className = 'sort-tower';
          const plate = document.createElement('div');
          plate.className = 'sort-plate';
          for (let i = 0; i < picked.length; i++) {
            const tier = q.tierMap[picked[i]];
            if (!tier) continue;
            const bar = document.createElement('button');
            bar.type = 'button';
            bar.className = 'sort-tier-bar placed';
            bar.style.width = `${tier.widthPct}%`;
            bar.style.background = tier.color;
            bar.style.borderColor = tier.border;
            bar.textContent = i === picked.length - 1 ? '×' : '';
            bar.onclick = () => {
              if (i === picked.length - 1) {
                state.selectedAnswer = picked.slice(0, -1);
                state.quizWrong = false;
                playPop();
                render();
              }
            };
            tower.appendChild(bar);
          }
          if (!picked.length) {
            const hint = document.createElement('div');
            hint.className = 'sort-empty';
            hint.textContent = isID ? 'Ketuk lapisan di bawah' : 'Tap tiers below';
            tower.appendChild(hint);
          }
          tower.appendChild(plate);

          const tray = document.createElement('div');
          tray.className = 'sort-tray';
          q.tiers.forEach((tier) => {
            if (picked.includes(tier.id)) return;
            const bar = document.createElement('button');
            bar.type = 'button';
            bar.className = 'sort-tier-bar';
            bar.style.width = `${tier.widthPct}%`;
            bar.style.background = tier.color;
            bar.style.borderColor = tier.border;
            bar.onclick = () => {
              state.selectedAnswer = [...picked, tier.id];
              state.quizWrong = false;
              playChime(picked.length);
              render();
            };
            tray.appendChild(bar);
          });

          box.append(tower, tray);
          inner.appendChild(box);
          return;
        }

        if (q.mode === 'mystery') {
          const clues = document.createElement('div');
          clues.className = 'mystery-clues';
          (isID ? q.cluesID : q.cluesEN).forEach((txt) => {
            const chip = document.createElement('span');
            chip.className = 'mystery-clue-chip';
            chip.textContent = txt;
            clues.appendChild(chip);
          });
          inner.appendChild(clues);
          appendVisualOptions(2);
          return;
        }

        if (q.mode === 'balance') {
          const rule = document.createElement('div');
          rule.className = 'balance-rule';
          let cherries = '';
          for (let i = 0; i < q.k; i++) cherries += `<span class="bal-ico">${ICON_SVGS.cherry}</span>`;
          rule.innerHTML = `<span class="bal-ico">${ICON_SVGS.donut}</span><span class="bal-eq">=</span><span class="bal-group">${cherries}</span>`;

          const beam = document.createElement('div');
          beam.className = 'balance-beam';
          if (q.reverse) {
            let totalCherries = '';
            for (let i = 0; i < q.total; i++) totalCherries += `<span class="bal-ico sm">${ICON_SVGS.cherry}</span>`;
            beam.innerHTML = `<div class="bal-pan">${totalCherries}</div><span class="bal-eq">=</span><div class="bal-pan q-pan">? <span class="bal-ico">${ICON_SVGS.donut}</span></div>`;
          } else {
            let donuts = '';
            for (let i = 0; i < q.n; i++) donuts += `<span class="bal-ico">${ICON_SVGS.donut}</span>`;
            beam.innerHTML = `<div class="bal-pan">${donuts}</div><span class="bal-eq">=</span><div class="bal-pan q-pan">? <span class="bal-ico">${ICON_SVGS.cherry}</span></div>`;
          }

          box.append(rule, beam);
          inner.appendChild(box);
          appendNumericChoices();
        }
      }
