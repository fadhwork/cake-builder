'use strict';

// ==================== HELPERS & PREFERENCE PERSISTENCE ====================
      const PREFS_KEY = 'kue_bertingkat_prefs_v1';
      const VALID_RANGES = ['1-5', '6-10', '11-15', '16-20'];
      const VALID_DIFFICULTIES = [0, 1, 2];
      const VALID_CATEGORIES = ['Numerik', 'Geometri', 'Logika'];

      function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, (ch) => ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;'
        }[ch]));
      }

      function loadPrefs() {
        const defaults = {
          lang: 'id',
          sound: true,
          childName: '',
          activeRanges: ['6-10'],
          difficulty: 0,
          activeCategories: [...VALID_CATEGORIES]
        };
        try {
          const raw = localStorage.getItem(PREFS_KEY);
          if (!raw) return defaults;
          const parsed = JSON.parse(raw);
          if (!parsed || typeof parsed !== 'object') return defaults;
          const lang = parsed.lang === 'en' || parsed.lang === 'id' ? parsed.lang : defaults.lang;
          const sound = typeof parsed.sound === 'boolean' ? parsed.sound : defaults.sound;
          const childName = typeof parsed.childName === 'string' && parsed.childName.trim()
            ? parsed.childName.trim().slice(0, 24)
            : defaults.childName;
          const activeRanges = Array.isArray(parsed.activeRanges)
            ? parsed.activeRanges.filter((r) => VALID_RANGES.includes(r))
            : [];
          const diffNum = Number(parsed.difficulty);
          const difficulty = Number.isInteger(diffNum) && VALID_DIFFICULTIES.includes(diffNum)
            ? diffNum
            : defaults.difficulty;
          const activeCategories = Array.isArray(parsed.activeCategories)
            ? [...new Set(parsed.activeCategories.filter((c) => VALID_CATEGORIES.includes(c)))]
            : [];
          return {
            lang,
            sound,
            childName,
            activeRanges: activeRanges.length ? [...new Set(activeRanges)] : defaults.activeRanges,
            difficulty,
            activeCategories: activeCategories.length ? activeCategories : [...VALID_CATEGORIES]
          };
        } catch (_) {
          return defaults;
        }
      }

      function savePrefs() {
        try {
          localStorage.setItem(PREFS_KEY, JSON.stringify({
            lang: state.lang,
            sound: state.sound,
            childName: ['Teman', 'Friend'].includes(state.childName) ? '' : state.childName,
            activeRanges: state.activeRanges,
            difficulty: state.difficulty,
            activeCategories: state.activeCategories
          }));
        } catch (_) {}
      }

      function seededRand(seed) {
        const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
        return x - Math.floor(x);
      }

      // ==================== FINAL TOUCH: PASTELS, SPELLING & CANDLES ====================
      const PASTEL_COLORS = [
        { bg: '#FFD6E0', border: '#F4A6BA', ink: '#6E2B3E' }, // Soft Rose Pink
        { bg: '#CDEEFF', border: '#95CFF2', ink: '#1E4E6E' }, // Baby Sky Blue
        { bg: '#D4F5E2', border: '#95DBB4', ink: '#1F5C3D' }, // Pastel Mint
        { bg: '#FFF2B8', border: '#EBD37A', ink: '#6B5312' }, // Butter Cream
        { bg: '#E7D8FF', border: '#C2A6F2', ink: '#462B75' }, // Soft Lavender
        { bg: '#FFE0C7', border: '#F2B88C', ink: '#733D18' }, // Pastel Peach
        { bg: '#F7D6F5', border: '#DF9FDB', ink: '#63265F' }, // Cotton Candy Lilac
        { bg: '#E2F5C8', border: '#B5DA88', ink: '#3B5C1A' }  // Pastel Pistachio
      ];
      const CANDLE_COLORS = ['#FF595E', '#1982C4', '#FFCA3A', '#8AC926', '#9B5DE5', '#FF924C', '#F15BB5'];
      const CANDLE_MINI_SVG = '<svg class="age-candle-svg" viewBox="0 0 24 24"><path d="M12 2 C14.5 5 15 7.4 12 9 C9 7.4 9.5 5 12 2 Z" fill="#FFB703"/><path d="M12 4.5 C13.2 6 13.4 7.3 12 8.2 C10.6 7.3 10.8 6 12 4.5 Z" fill="#FFF8D6"/><rect x="11.2" y="8.6" width="1.6" height="2.4" fill="#2B2118"/><rect x="8.5" y="10.8" width="7" height="11" rx="2" fill="#FF595E"/><line x1="8.5" y1="14.5" x2="15.5" y2="12.5" stroke="#FFFFFF" stroke-width="1.6"/><line x1="8.5" y1="18.5" x2="15.5" y2="16.5" stroke="#FFFFFF" stroke-width="1.6"/></svg>';

      function parseNameLetters(rawName) {
        const cleaned = String(rawName || '').trim().replace(/\s+/g, ' ');
        const source = cleaned || 'TEMAN';
        const letters = [];
        for (let i = 0; i < source.length; i++) {
          const ch = source[i];
          if (/\s/.test(ch)) {
            if (letters.length > 0) letters[letters.length - 1].spaceAfter = true;
          } else {
            letters.push({ char: ch.toUpperCase(), spaceAfter: false });
          }
        }
        return letters.length ? letters : parseNameLetters('TEMAN');
      }

      function assignRandomPastels(count) {
        const out = [];
        let lastIdx = -1;
        for (let i = 0; i < count; i++) {
          let idx = Math.floor(Math.random() * PASTEL_COLORS.length);
          if (PASTEL_COLORS.length > 1 && idx === lastIdx) {
            idx = (idx + 1 + Math.floor(Math.random() * (PASTEL_COLORS.length - 1))) % PASTEL_COLORS.length;
          }
          lastIdx = idx;
          out.push(PASTEL_COLORS[idx]);
        }
        return out;
      }

      function shortestTargetAngle(current, desired) {
        let diff = (desired - current) % (Math.PI * 2);
        if (diff > Math.PI) diff -= Math.PI * 2;
        if (diff < -Math.PI) diff += Math.PI * 2;
        return current + diff;
      }

      function getCandleLayout(count) {
        const n = Math.max(1, Math.min(7, Math.round(Number(count) || 3)));
        if (n === 1) return { candleR: 0.098, offsets: [[0, 0]] };
        if (n === 2) return { candleR: 0.092, offsets: [[-0.17, 0], [0.17, 0]] };
        if (n === 3) return { candleR: 0.082, offsets: [[-0.19, 0.10], [0, -0.15], [0.19, 0.10]] };
        if (n === 4) return { candleR: 0.082, offsets: [[-0.16, -0.14], [0.16, -0.14], [-0.16, 0.15], [0.16, 0.15]] };
        if (n === 5) return { candleR: 0.074, offsets: [[0, 0], [-0.163, -0.163], [0.163, -0.163], [-0.163, 0.163], [0.163, 0.163]] };
        if (n === 6) {
          const r = 0.235;
          const offsets = [30, 90, 150, 210, 270, 330].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return [Math.cos(rad) * r, Math.sin(rad) * r];
          });
          return { candleR: 0.072, offsets };
        }
        const r = 0.235;
        const offsets = [[0, 0]].concat(
          [0, 60, 120, 180, 240, 300].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return [Math.cos(rad) * r, Math.sin(rad) * r];
          })
        );
        return { candleR: 0.070, offsets };
      }

      // ==================== APP STATE ====================
      const savedPrefs = loadPrefs();
      const state = {
        started: false,
        lang: savedPrefs.lang,
        sound: savedPrefs.sound,
        childName: savedPrefs.childName || (savedPrefs.lang === 'en' ? 'Friend' : 'Teman'),
        activeRanges: savedPrefs.activeRanges,
        difficulty: savedPrefs.difficulty,
        activeCategories: savedPrefs.activeCategories,
        step: 0,
        completed: false,
        candlesLit: true,
        tiers: [
          { shape: 'round', flavor: null, filling: null, cream: null, topping: null, unlocked: true },
          { shape: 'round', flavor: null, filling: null, cream: null, topping: null, unlocked: false },
          { shape: 'round', flavor: null, filling: null, cream: null, topping: null, unlocked: false }
        ],
        quiz: null,
        quizDeck: [],
        lastQuizMode: '',
        selectedAnswer: null,
        quizWrong: false,
        lastQuizSignature: '',
        isTransitioning: false,
        litItems: new Set(),
        spellNameSource: '',
        nameTarget: [],
        spellTiles: [],
        nameDecor: [],
        spellShowHint: false,
        candleCount: null,
        optionPage: 0,
        lastThemeIconId: ''
      };
      let quizOverlayTimer = null;
      let lastPlacedLetterAngle = 0;
      let lastRenderedStep = -1;
      let micBlowLevel = 0;

      function initSpellingStep(force = false) {
        if (!force && state.spellNameSource === state.childName && state.nameTarget.length > 0) {
          return;
        }
        const target = parseNameLetters(state.childName);
        const pastels = assignRandomPastels(target.length);
        const tiles = target.map((item, idx) => ({
          id: idx,
          char: item.char,
          color: pastels[idx].bg,
          border: pastels[idx].border,
          ink: pastels[idx].ink,
          used: false
        }));
        const uniqueChars = new Set(target.map((t) => t.char));
        const targetWord = target.map((t) => t.char).join('');
        let attempt = 0;
        do {
          for (let i = tiles.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = tiles[i];
            tiles[i] = tiles[j];
            tiles[j] = tmp;
          }
          attempt++;
        } while (uniqueChars.size >= 2 && tiles.map((t) => t.char).join('') === targetWord && attempt < 12);

        state.spellNameSource = state.childName;
        state.nameTarget = target;
        state.spellTiles = tiles;
        state.nameDecor = [];
        state.spellShowHint = false;
      }

      function autoCompleteSpelling() {
        initSpellingStep(false);
        while (state.nameDecor.length < state.nameTarget.length) {
          const target = state.nameTarget[state.nameDecor.length];
          const tile = state.spellTiles.find((t) => !t.used && t.char === target.char);
          if (tile) {
            tile.used = true;
            state.nameDecor.push({
              char: tile.char,
              color: tile.color,
              border: tile.border,
              ink: tile.ink,
              spaceAfter: target.spaceAfter
            });
          } else {
            const fallback = PASTEL_COLORS[state.nameDecor.length % PASTEL_COLORS.length];
            state.nameDecor.push({
              char: target.char,
              color: fallback.bg,
              border: fallback.border,
              ink: fallback.ink,
              spaceAfter: target.spaceAfter
            });
          }
        }
        state.spellShowHint = false;
        rebuildCake();
      }

      // 32 Focused Steps: 3 tiers × (5 selections + 5 quizzes), then Final Touch (spellName + age)
      const steps = [];
      [0, 1, 2].forEach((t) => {
        steps.push({ type: 'shape', tier: t });
        steps.push({ type: 'quiz', tier: t });
        steps.push({ type: 'flavor', tier: t });
        steps.push({ type: 'quiz', tier: t });
        steps.push({ type: 'filling', tier: t });
        steps.push({ type: 'quiz', tier: t });
        steps.push({ type: 'cream', tier: t });
        steps.push({ type: 'quiz', tier: t });
        steps.push({ type: 'topping', tier: t });
        steps.push({ type: 'quiz', tier: t });
      });
      steps.push({ type: 'spellName', tier: 0 });
      steps.push({ type: 'age', tier: 2 });
