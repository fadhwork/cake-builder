'use strict';

// ==================== RUANG TUMBUH MATH ENGINE ====================
      const FILLING_THEME_MAP = {
        strawberry_jam: 'strawberry',
        caramel: 'caramel',
        milk_cream: 'milk',
        choco_ganache: 'choco',
        blueberry_jam: 'blueberry',
        matcha_cream: 'matcha',
        lemon_curd: 'lemon',
        mango_jam: 'mango',
        taro_cream: 'taro'
      };
      const CREAM_THEME_MAP = {
        vanilla: 'milk',
        strawberry: 'strawberry',
        matcha: 'matcha',
        choco: 'choco',
        sky: 'sky',
        lemon: 'lemon'
      };
      const TOPPING_THEME_MAP = {
        strawberry: 'strawberry',
        blueberry: 'blueberry',
        cherry: 'redvelvet',
        macaron: 'macaron',
        chocochip: 'choco',
        sprinkles: 'rainbow',
        oreo: 'oreo',
        donut: 'donut',
        marshmallow: 'marshmallow',
        wafer: 'wafer',
        starcandy: 'starcandy',
        gummy: 'gummy',
        raspberry: 'strawberry',
        kiwi: 'matcha',
        orange: 'mango',
        mango: 'mango',
        truffle: 'choco',
        almond: 'caramel'
      };

      function pickThemeIcon(pool) {
        if (!Array.isArray(pool) || !pool.length) return 'cupcake';
        const candidates = pool.length > 1
          ? pool.filter((id) => id !== state.lastThemeIconId)
          : pool;
        const list = candidates.length ? candidates : pool;
        const chosen = list[Math.floor(Math.random() * list.length)];
        state.lastThemeIconId = chosen;
        return chosen;
      }

      function buildThemedQuizContext(iconId, dotColor, dotBorder) {
        const meta = QUIZ_ITEMS[iconId] || QUIZ_ITEMS.cupcake;
        return {
          iconId,
          nameID: meta.nameID,
          nameEN: meta.nameEN,
          dotLabelID: meta.dotLabelID,
          dotLabelEN: meta.dotLabelEN,
          iconSvg: ICON_SVGS[iconId] || ICON_SVGS.cupcake,
          dotColor,
          dotBorder
        };
      }

      function getSelectionContext(stepIdx) {
        const prev = steps[stepIdx - 1];
        if (!prev) return null;
        const tier = state.tiers[prev.tier];

        if (prev.type === 'shape') {
          const obj = SHAPES.find((s) => s.id === tier.shape) || SHAPES[0];
          const chosen = pickThemeIcon(['__shape__', 'cupcake', 'star']);
          if (chosen === '__shape__') {
            return {
              iconId: `shape_${obj.id}`,
              nameID: `kue ${obj.label.id.toLowerCase()}`,
              nameEN: `${obj.label.en.toLowerCase()} cakes`,
              dotLabelID: obj.label.id.toLowerCase(),
              dotLabelEN: obj.label.en.toLowerCase(),
              iconSvg: obj.svg,
              dotColor: '#C98A4B',
              dotBorder: '#8C5824'
            };
          }
          return buildThemedQuizContext(chosen, '#C98A4B', '#8C5824');
        }
        if (prev.type === 'flavor') {
          const obj = FLAVORS.find((f) => f.id === tier.flavor) || FLAVORS[0];
          const iconId = pickThemeIcon(THEME_POOLS[obj.id] || THEME_POOLS.choco);
          return buildThemedQuizContext(iconId, obj.color, obj.side);
        }
        if (prev.type === 'filling') {
          const obj = FILLINGS.find((f) => f.id === tier.filling) || FILLINGS[0];
          const isLight = obj.id === 'milk_cream';
          const themeKey = FILLING_THEME_MAP[obj.id] || 'strawberry';
          const iconId = pickThemeIcon(THEME_POOLS[themeKey] || THEME_POOLS.strawberry);
          return buildThemedQuizContext(
            iconId,
            isLight ? '#E6C280' : obj.color,
            isLight ? '#9E7B3B' : '#3D2114'
          );
        }
        if (prev.type === 'cream') {
          const obj = CREAMS.find((c) => c.id === tier.cream) || CREAMS[0];
          const isLight = obj.id === 'vanilla';
          const themeKey = CREAM_THEME_MAP[obj.id] || 'milk';
          const iconId = pickThemeIcon(THEME_POOLS[themeKey] || THEME_POOLS.milk);
          return buildThemedQuizContext(
            iconId,
            isLight ? '#E8C99B' : obj.color,
            isLight ? '#A17F4E' : obj.shade
          );
        }
        if (prev.type === 'topping') {
          const obj = TOPPINGS.find((tp) => tp.id === tier.topping) || TOPPINGS[0];
          const isLight = obj.id === 'marshmallow';
          const themeKey = TOPPING_THEME_MAP[obj.id] || 'rainbow';
          const iconId = pickThemeIcon(THEME_POOLS[themeKey] || THEME_POOLS.rainbow);
          return buildThemedQuizContext(
            iconId,
            isLight ? '#F2B8C6' : obj.color,
            isLight ? '#B57486' : '#2B2118'
          );
        }
        return null;
      }

      function getNumberPool() {
        const pool = [];
        state.activeRanges.forEach((r) => {
          const [lo, hi] = r.split('-').map(Number);
          for (let n = lo; n <= hi; n++) pool.push(n);
        });
        return pool.length ? [...new Set(pool)].sort((a, b) => a - b) : [6, 7, 8, 9, 10];
      }

      function pickFromPool(pool) {
        return pool[Math.floor(Math.random() * pool.length)];
      }

      function makeUniqueChoices(answer, minVal, maxVal) {
        const set = new Set([answer]);
        let guard = 0;
        // First pass: keep distractors strictly inside [minVal, maxVal]
        while (set.size < 3 && guard < 40) {
          guard++;
          const delta = Math.floor(Math.random() * 7) - 3;
          const cand = answer + (delta === 0 ? 1 : delta);
          if (cand >= minVal && cand <= maxVal) set.add(cand);
        }
        // Fallback pass: relax bounds slightly if range is narrower than 3 values
        const relaxLo = Math.max(1, minVal - 1);
        const relaxHi = maxVal + 2;
        guard = 0;
        while (set.size < 3 && guard < 40) {
          guard++;
          const delta = Math.floor(Math.random() * 7) - 3;
          const cand = Math.max(1, answer + (delta === 0 ? 1 : delta));
          if (cand >= relaxLo && cand <= relaxHi) set.add(cand);
        }
        while (set.size < 3) set.add(answer + set.size);
        return [...set].sort((a, b) => a - b);
      }

      function buildBalancedQuizDeck() {
        const activeCats = (Array.isArray(state.activeCategories) && state.activeCategories.length)
          ? state.activeCategories
          : VALID_CATEGORIES;
        const perCat = activeCats.map((cat) => {
          const items = QUIZ_CATALOG.filter((q) => q.category === cat).map((q) => q.id);
          return qtShuffle(items);
        }).filter((arr) => arr.length > 0);
        const catOrder = qtShuffle(perCat);
        const deck = [];
        let more = true;
        while (more) {
          more = false;
          for (const bucket of catOrder) {
            if (bucket.length) {
              deck.push(bucket.shift());
              more = true;
            }
          }
        }
        return deck;
      }

      function pickNextQuizMode() {
        if (!Array.isArray(state.quizDeck) || state.quizDeck.length === 0) {
          state.quizDeck = buildBalancedQuizDeck();
        }
        if (state.quizDeck.length > 1 && state.quizDeck[0] === state.lastQuizMode) {
          const swapIdx = state.quizDeck.findIndex((m) => m !== state.lastQuizMode);
          if (swapIdx > 0) {
            const tmp = state.quizDeck[0];
            state.quizDeck[0] = state.quizDeck[swapIdx];
            state.quizDeck[swapIdx] = tmp;
          }
        }
        const mode = state.quizDeck.shift() || 'count';
        state.lastQuizMode = mode;
        return mode;
      }

      function makeQuizOnce(stepIdx, forcedMode = null) {
        const pool = getNumberPool();
        const minVal = Math.min(...pool);
        const maxVal = Math.max(...pool);
        const N = Math.max(5, maxVal);
        const D = VALID_DIFFICULTIES.includes(state.difficulty) ? state.difficulty : 0;
        const mode = forcedMode || pickNextQuizMode();
        const ctx = getSelectionContext(stepIdx);
        const svgList = [
          ICON_SVGS.strawberry,
          ICON_SVGS.blueberry,
          ICON_SVGS.cherry,
          ICON_SVGS.chocochip,
          ICON_SVGS.star,
          ICON_SVGS.cupcake
        ];
        const iconSvg = ctx ? ctx.iconSvg : svgList[Math.floor(Math.random() * svgList.length)];
        const itemNameID = ctx ? ctx.nameID : 'kue';
        const itemNameEN = ctx ? ctx.nameEN : 'items';
        const dotLabelID = ctx ? ctx.dotLabelID : 'kue';
        const dotLabelEN = ctx ? ctx.dotLabelEN : 'cake';
        const dotColor = ctx ? ctx.dotColor : null;
        const dotBorder = ctx ? ctx.dotBorder : null;

        if (QUIZ_GENERATORS[mode]) {
          const rich = QUIZ_GENERATORS[mode]({ N, D, pool, ctx, minVal, maxVal });
          return {
            ...rich,
            iconSvg: rich.iconSvg || iconSvg,
            itemNameID: rich.itemNameID || itemNameID,
            itemNameEN: rich.itemNameEN || itemNameEN,
            dotLabelID: rich.dotLabelID || dotLabelID,
            dotLabelEN: rich.dotLabelEN || dotLabelEN,
            dotColor: rich.dotColor || dotColor,
            dotBorder: rich.dotBorder || dotBorder
          };
        }

        if (mode === 'compare') {
          const a = pickFromPool(pool);
          const others = pool.filter((n) => n !== a);
          const b = others.length ? pickFromPool(others) : (a > 1 ? a - 1 : a + 1);
          const askMore = Math.random() > 0.5;
          const answer = askMore ? (a > b ? 'A' : 'B') : (a < b ? 'A' : 'B');
          return { mode, category: 'Numerik', interaction: 'compare', a, b, askMore, answer, iconSvg, itemNameID, itemNameEN, dotLabelID, dotLabelEN, dotColor, dotBorder };
        }

        const target = pickFromPool(pool);
        return { mode, category: 'Numerik', interaction: 'options', target, answer: target, iconSvg, itemNameID, itemNameEN, dotLabelID, dotLabelEN, dotColor, dotBorder, choices: makeUniqueChoices(target, minVal, maxVal) };
      }

      function makeQuiz(stepIdx) {
        const mode = pickNextQuizMode();
        let q = makeQuizOnce(stepIdx, mode);
        for (let attempt = 0; attempt < 3; attempt++) {
          const sig = `${q.mode}:${JSON.stringify(q.answer)}`;
          if (sig !== state.lastQuizSignature) break;
          q = makeQuizOnce(stepIdx, mode);
        }
        state.lastQuizSignature = `${q.mode}:${JSON.stringify(q.answer)}`;
        return q;
      }

      function buildTrackerGrid(count, iconSvg, keyPrefix, isPlate = false) {
        const isCompact = count > 10;

        const makeToken = (index) => {
          const tokenKey = `${keyPrefix}-${index}`;
          const el = document.createElement('div');
          el.className = 'count-token' + (isPlate ? ' plate-size' : '') + (isCompact ? ' compact-11-20' : '');
          el.setAttribute('role', 'button');
          el.tabIndex = 0;
          const isLit = state.litItems.has(tokenKey);
          if (isLit) el.classList.add('counted');
          el.setAttribute('aria-pressed', isLit ? 'true' : 'false');
          el.innerHTML = iconSvg;
          const toggleToken = (e) => {
            e.stopPropagation();
            if (state.litItems.has(tokenKey)) {
              state.litItems.delete(tokenKey);
              el.classList.remove('counted');
              el.setAttribute('aria-pressed', 'false');
              playPop();
            } else {
              state.litItems.add(tokenKey);
              el.classList.add('counted');
              el.setAttribute('aria-pressed', 'true');
              playChime(state.litItems.size - 1);
              speakCount(tokenKey);
            }
          };
          el.onclick = toggleToken;
          el.onkeydown = (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              toggleToken(e);
            }
          };
          return el;
        };

        if (count > 10) {
          const grid = document.createElement('div');
          grid.className = 'tracker-grid-5';
          for (let i = 0; i < count; i++) grid.appendChild(makeToken(i));
          return grid;
        }

        const wrap = document.createElement('div');
        wrap.className = 'tracker-rows';
        const rowCounts = count <= 2 ? [count] : [Math.ceil(count / 2), Math.floor(count / 2)];
        let idx = 0;
        rowCounts.forEach((len) => {
          const row = document.createElement('div');
          row.className = 'tracker-row';
          for (let i = 0; i < len; i++) row.appendChild(makeToken(idx++));
          wrap.appendChild(row);
        });
        return wrap;
      }

      function getParentGuideText(current, isID) {
        if (!current) return '';
        const safeName = escapeHtml(state.childName);
        if (current.type === 'quiz' && state.quiz) {
          const talk = isID ? state.quiz.talkPromptID : state.quiz.talkPromptEN;
          if (talk) {
            return isID
              ? `<strong>Panduan Orang Tua:</strong> ${escapeHtml(talk)}`
              : `<strong>Parent Guide:</strong> ${escapeHtml(talk)}`;
          }
          const m = state.quiz.mode;
          if (m === 'count') {
            return isID
              ? '<strong>Panduan Orang Tua:</strong> Ajak anak mengetuk setiap gambar hingga menyala sambil berhitung, lalu pilih angka &amp; tekan Jawab.'
              : '<strong>Parent Guide:</strong> Tap each item to light it up while counting aloud, pick a number, then tap Check.';
          }
          if (m === 'compare') {
            return isID
              ? '<strong>Panduan Orang Tua:</strong> Ketuk gambar di Piring A &amp; B untuk menghitungnya, lalu tekan tombol ceklis ✓ di kanan piring pilihan &amp; tekan Jawab.'
              : '<strong>Parent Guide:</strong> Tap items in Plate A &amp; B to count them, then tap the ✓ checklist button on the right of your chosen plate &amp; tap Check.';
          }
          if (m === 'tenframe') {
            return isID
              ? '<strong>Panduan Orang Tua:</strong> Bantu anak melihat kelompok 5 di baris atas tanpa menghitung ulang.'
              : '<strong>Parent Guide:</strong> Help your child spot the group of 5 on the top row.';
          }
          if (m === 'sequence') {
            return isID
              ? '<strong>Panduan Orang Tua:</strong> Bacakan urutan angka bersama agar anak mendengar angka yang hilang.'
              : '<strong>Parent Guide:</strong> Read the sequence aloud together to hear the missing number.';
          }
        }
        if (current.type === 'spellName') {
          return isID
            ? `<strong>Panduan Orang Tua:</strong> Ajak ${safeName} menyebutkan dan mengetuk huruf namanya satu per satu sesuai urutan untuk menghias kue.`
            : `<strong>Parent Guide:</strong> Help ${safeName} say and tap each letter of their name in order to decorate the bottom cake.`;
        }
        if (current.type === 'age') {
          return isID
            ? `<strong>Panduan Orang Tua:</strong> Pilih umur ${safeName} (maksimal 7) untuk jumlah lilin ulang tahun di atas kue.`
            : `<strong>Parent Guide:</strong> Pick ${safeName}'s age (max 7) for the number of birthday candles on top.`;
        }
        return isID
          ? `<strong>Panduan Orang Tua:</strong> Bacakan nama pilihan bersama ${safeName}, lalu tekan Lanjut jika sudah cocok.`
          : `<strong>Parent Guide:</strong> Read the small captions with ${safeName}, then press Next when ready.`;
      }
