'use strict';



      // ==================== CONSTANTS & ASSETS ====================
      const TIER_RADII = [1.70, 1.14, 0.72];
      const TIER_HEIGHTS = [0.81, 0.78, 0.75];
      const DEFAULT_BEIGE = '#E6D3B3';
      const DEFAULT_BEIGE_SIDE = '#CEB58E';

      const SPEAKER_ON_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>';
      const SPEAKER_OFF_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';

      // 6 Shapes (3x2 grid) with consistent 3D-shaded isometric inline SVGs (with vertical side walls)
      const SHAPES = [
        {
          id: 'round',
          label: { id: 'Bulat', en: 'Round' },
          svg: '<svg class="option-svg" viewBox="0 0 64 64"><ellipse cx="32" cy="40" rx="22" ry="12" fill="#C9AE84" stroke="#8C6D46" stroke-width="1.8"/><rect x="10" y="24" width="44" height="16" fill="#C9AE84"/><line x1="10" y1="24" x2="10" y2="40" stroke="#8C6D46" stroke-width="1.8"/><line x1="54" y1="24" x2="54" y2="40" stroke="#8C6D46" stroke-width="1.8"/><ellipse cx="32" cy="24" rx="22" ry="12" fill="#F0DFC2" stroke="#8C6D46" stroke-width="1.8"/></svg>'
        },
        {
          id: 'square',
          label: { id: 'Kotak', en: 'Square' },
          svg: '<svg class="option-svg" viewBox="0 0 64 64"><polygon points="10,27 32,39 32,53 10,41" fill="#C2A579" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/><polygon points="54,27 32,39 32,53 54,41" fill="#D7BD95" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/><polygon points="32,15 54,27 32,39 10,27" fill="#F0DFC2" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/></svg>'
        },
        {
          id: 'heart',
          label: { id: 'Hati', en: 'Heart' },
          svg: '<svg class="option-svg" viewBox="0 0 64 64"><path d="M10.5 23 L10.5 32 C10.5 40 18 47 32 55 C46 47 53.5 40 53.5 32 L53.5 23 Z" fill="#C9AE84" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/><line x1="32" y1="45" x2="32" y2="55" stroke="#8C6D46" stroke-width="1.6"/><path d="M32 45 C14 35 9.5 26 10.5 20 C11.8 14 17 11 22 12 C27 13 30 16 32 19 C34 16 37 13 42 12 C47 11 52.2 14 53.5 20 C54.5 26 50 35 32 45 Z" fill="#F0DFC2" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/></svg>'
        },
        {
          id: 'star',
          label: { id: 'Bintang', en: 'Star' },
          svg: '<svg class="option-svg" viewBox="0 0 64 64"><polygon points="11,24 11,33 21,42 21,33" fill="#BFA277" stroke="#8C6D46" stroke-width="1.6" stroke-linejoin="round"/><polygon points="21,33 21,42 19,54 19,45" fill="#B5966A" stroke="#8C6D46" stroke-width="1.6" stroke-linejoin="round"/><polygon points="19,45 19,54 32,48 32,39" fill="#C9AE84" stroke="#8C6D46" stroke-width="1.6" stroke-linejoin="round"/><polygon points="32,39 32,48 45,54 45,45" fill="#D4BA91" stroke="#8C6D46" stroke-width="1.6" stroke-linejoin="round"/><polygon points="45,45 45,54 43,42 43,33" fill="#C2A579" stroke="#8C6D46" stroke-width="1.6" stroke-linejoin="round"/><polygon points="43,33 43,42 53,33 53,24" fill="#D9C098" stroke="#8C6D46" stroke-width="1.6" stroke-linejoin="round"/><path d="M32 10 L38.5 21.5 L53 24 L43 33 L45 45 L32 39 L19 45 L21 33 L11 24 L25.5 21.5 Z" fill="#F0DFC2" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/></svg>'
        },
        {
          id: 'pentagon',
          label: { id: 'Segi Lima', en: 'Pentagon' },
          svg: '<svg class="option-svg" viewBox="0 0 64 64"><polygon points="11,24 19,42 19,52 11,34" fill="#BFA277" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/><polygon points="19,42 45,42 45,52 19,52" fill="#CEB389" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/><polygon points="45,42 53,24 53,34 45,52" fill="#DBC29B" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/><polygon points="32,12 53,24 45,42 19,42 11,24" fill="#F0DFC2" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/></svg>'
        },
        {
          id: 'hex',
          label: { id: 'Segi Enam', en: 'Hexagon' },
          svg: '<svg class="option-svg" viewBox="0 0 64 64"><polygon points="9,27 20,41 20,51 9,37" fill="#BFA277" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/><polygon points="20,41 44,41 44,51 20,51" fill="#CEB389" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/><polygon points="44,41 55,27 55,37 44,51" fill="#DBC29B" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/><polygon points="20,13 44,13 55,27 44,41 20,41 9,27" fill="#F0DFC2" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/></svg>'
        },
        {
          id: 'flower',
          label: { id: 'Bunga', en: 'Flower' },
          svg: '<svg class="option-svg" viewBox="0 0 64 64"><path d="M12,26 L12,37 C12,48 22,55 32,55 C42,55 52,48 52,37 L52,26 Z" fill="#C9AE84" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/><path d="M32,10 C37,10 39,14 43,14 C49,14 52,19 49,24 C54,28 53,34 47,36 C49,42 44,46 38,44 C35,49 29,49 26,44 C20,46 15,42 17,36 C11,34 10,28 15,24 C12,19 15,14 21,14 C25,14 27,10 32,10 Z" fill="#F0DFC2" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/></svg>'
        },
        {
          id: 'cloud',
          label: { id: 'Awan', en: 'Cloud' },
          svg: '<svg class="option-svg" viewBox="0 0 64 64"><path d="M11,30 L11,40 C11,48 20,52 32,52 C44,52 53,48 53,40 L53,30 Z" fill="#C9AE84" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/><path d="M18,39 C11,39 9,31 15,27 C14,20 20,15 26,18 C29,12 39,12 42,19 C49,18 54,24 51,30 C56,34 53,40 46,39 Z" fill="#F0DFC2" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/></svg>'
        },
        {
          id: 'diamond',
          label: { id: 'Wajik', en: 'Diamond' },
          svg: '<svg class="option-svg" viewBox="0 0 64 64"><polygon points="10,27 32,42 32,54 10,39" fill="#C2A579" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/><polygon points="54,27 32,42 32,54 54,39" fill="#D7BD95" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/><polygon points="32,12 54,27 32,42 10,27" fill="#F0DFC2" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/></svg>'
        },
        {
          id: 'clover',
          label: { id: 'Semanggi', en: 'Clover' },
          svg: '<svg class="option-svg" viewBox="0 0 64 64"><path d="M13,29 L13,40 C13,48 22,54 32,54 C42,54 51,48 51,40 L51,29 Z" fill="#C9AE84" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/><path d="M32,19 C28,11 16,13 18,22 C11,25 13,34 21,33 C18,41 27,45 32,38 C37,45 46,41 43,33 C51,34 53,25 46,22 C48,13 36,11 32,19 Z" fill="#F0DFC2" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/></svg>'
        },
        {
          id: 'triangle',
          label: { id: 'Segitiga', en: 'Triangle' },
          svg: '<svg class="option-svg" viewBox="0 0 64 64"><polygon points="10,40 54,40 54,52 10,52" fill="#CEB389" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/><path d="M32,11 L54,40 L10,40 Z" fill="#F0DFC2" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/></svg>'
        },
        {
          id: 'oval',
          label: { id: 'Oval', en: 'Oval' },
          svg: '<svg class="option-svg" viewBox="0 0 64 64"><ellipse cx="32" cy="41" rx="25" ry="10" fill="#C9AE84" stroke="#8C6D46" stroke-width="1.8"/><rect x="7" y="25" width="50" height="16" fill="#C9AE84"/><line x1="7" y1="25" x2="7" y2="41" stroke="#8C6D46" stroke-width="1.8"/><line x1="57" y1="25" x2="57" y2="41" stroke="#8C6D46" stroke-width="1.8"/><ellipse cx="32" cy="25" rx="25" ry="10" fill="#F0DFC2" stroke="#8C6D46" stroke-width="1.8"/></svg>'
        },
        {
          id: 'crescent',
          label: { id: 'Bulan Sabit', en: 'Crescent' },
          svg: '<svg class="option-svg" viewBox="0 0 64 64"><path d="M13,29 L13,40 C13,49 23,55 34,55 C44,55 50,51 52,46 L52,36 C44,41 34,37 33,28 Z" fill="#C9AE84" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/><path d="M48,17 C40,12 26,12 18,19 C11,26 11,36 20,42 C29,48 43,47 50,39 C40,40 32,34 32,26 C32,20 39,16 48,17 Z" fill="#F0DFC2" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/></svg>'
        },
        {
          id: 'crown',
          label: { id: 'Mahkota', en: 'Crown' },
          svg: '<svg class="option-svg" viewBox="0 0 64 64"><polygon points="12,41 52,41 52,52 12,52" fill="#CEB389" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/><polygon points="12,41 9,21 22,29 32,12 42,29 55,21 52,41" fill="#F0DFC2" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/></svg>'
        },
        {
          id: 'bear',
          label: { id: 'Beruang', en: 'Bear' },
          svg: '<svg class="option-svg" viewBox="0 0 64 64"><path d="M12,30 L12,41 C12,49 21,55 32,55 C43,55 52,49 52,41 L52,30 Z" fill="#C9AE84" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/><path d="M22,20 C16,13 10,18 14,26 C11,32 14,42 32,44 C50,42 53,32 50,26 C54,18 48,13 42,20 C37,18 27,18 22,20 Z" fill="#F0DFC2" stroke="#8C6D46" stroke-width="1.8" stroke-linejoin="round"/></svg>'
        }
      ];

      // 6 Ultra-Saturated Flavors (Pink Strawberry & Deep Maroon Red Velvet matched on 3D & Icon)
      const FLAVORS = [
        { id: 'choco', color: '#5A3220', light: '#7A4A30', side: '#3E2115', label: { id: 'Cokelat', en: 'Chocolate' } },
        { id: 'matcha', color: '#8C9F4A', light: '#A9BC66', side: '#6C7C35', label: { id: 'Matcha', en: 'Matcha' } },
        { id: 'strawberry', color: '#E58C94', light: '#F2ADB2', side: '#C46A74', label: { id: 'Stroberi', en: 'Strawberry' } },
        { id: 'berry', color: '#7E5A8C', light: '#9C78AA', side: '#5E406C', label: { id: 'Beri Ungu', en: 'Berry' } },
        { id: 'lemon', color: '#EDD065', light: '#F7E38E', side: '#C9AA42', label: { id: 'Lemon', en: 'Lemon' } },
        { id: 'redvelvet', color: '#8C1C24', light: '#A82C34', side: '#651017', label: { id: 'Red Velvet', en: 'Red Velvet' } }
      ];

      // 9 Glossy Fillings (3x3 grid)
      const FILLINGS = [
        { id: 'strawberry_jam', color: '#B0121F', shine: '#FF7A80', label: { id: 'Selai Stroberi', en: 'Strawberry Jam' } },
        { id: 'caramel', color: '#B8661A', shine: '#F4B968', label: { id: 'Karamel', en: 'Caramel' } },
        { id: 'milk_cream', color: '#F4E8CC', shine: '#FFFFFF', label: { id: 'Krim Susu', en: 'Milk Cream' } },
        { id: 'choco_ganache', color: '#3B1D10', shine: '#8A5A40', label: { id: 'Cokelat Ganache', en: 'Choco Ganache' } },
        { id: 'blueberry_jam', color: '#36184A', shine: '#8C6AA8', label: { id: 'Selai Bluberi', en: 'Blueberry Jam' } },
        { id: 'matcha_cream', color: '#8FA653', shine: '#CFE09A', label: { id: 'Krim Matcha', en: 'Matcha Cream' } },
        { id: 'lemon_curd', color: '#F1BE24', shine: '#FFEC9A', label: { id: 'Krim Lemon', en: 'Lemon Curd' } },
        { id: 'mango_jam', color: '#F0930A', shine: '#FFD080', label: { id: 'Selai Mangga', en: 'Mango Jam' } },
        { id: 'taro_cream', color: '#AE93BE', shine: '#E2D3EA', label: { id: 'Krim Taro', en: 'Taro Cream' } }
      ];

      // 6 Piped Cream Styles (Richer, Deeper High-Contrast Colors)
      const CREAMS = [
        { id: 'vanilla', color: '#F6E9CC', shade: '#DECBA2', label: { id: 'Vanila', en: 'Vanilla' } },
        { id: 'strawberry', color: '#EC93A8', shade: '#CC6C84', label: { id: 'Stroberi', en: 'Strawberry' } },
        { id: 'matcha', color: '#9BB264', shade: '#778C45', label: { id: 'Matcha', en: 'Matcha' } },
        { id: 'choco', color: '#6A3D28', shade: '#472618', label: { id: 'Cokelat', en: 'Chocolate' } },
        { id: 'sky', color: '#9FCBE4', shade: '#74A6C4', label: { id: 'Biru Langit', en: 'Sky Blue' } },
        { id: 'lemon', color: '#F5DA78', shade: '#D4B64C', label: { id: 'Kuning Lemon', en: 'Lemon' } }
      ];

      // 12 Sculpted Toppings (3x3 paginated grid: Page 1 = 9, Page 2 = 3)
      const TOPPINGS = [
        { id: 'strawberry', color: '#C41E22', highlight: '#F0676B', label: { id: 'Stroberi', en: 'Strawberry' } },
        { id: 'raspberry', color: '#B8204A', highlight: '#E5678A', label: { id: 'Rasberi', en: 'Raspberry' } },
        { id: 'cherry', color: '#9B0F22', highlight: '#E0556A', label: { id: 'Ceri', en: 'Cherry' } },
        { id: 'blueberry', color: '#3C4670', highlight: '#8C97BE', label: { id: 'Bluberi', en: 'Blueberry' } },
        { id: 'kiwi', color: '#86A82F', highlight: '#E8EFC0', label: { id: 'Kiwi', en: 'Kiwi' } },
        { id: 'orange', color: '#F28C13', highlight: '#FFD089', label: { id: 'Jeruk', en: 'Orange' } },
        { id: 'mango', color: '#F7A81B', highlight: '#FFD873', label: { id: 'Mangga', en: 'Mango' } },
        { id: 'chocochip', color: '#3D2114', highlight: '#7B4A30', label: { id: 'Cokelat Chip', en: 'Choco Chips' } },
        { id: 'truffle', color: '#4A2818', highlight: '#8A5A3E', label: { id: 'Bola Cokelat', en: 'Truffle' } },
        { id: 'almond', color: '#B9804C', highlight: '#E6C08E', label: { id: 'Almond', en: 'Almond' } },
        { id: 'oreo', color: '#1E1512', highlight: '#F3EBDD', label: { id: 'Oreo', en: 'Oreo' } },
        { id: 'wafer', color: '#D2A05E', highlight: '#F0D09C', label: { id: 'Stik Wafer', en: 'Wafer Sticks' } },
        { id: 'macaron', color: '#E8899F', highlight: '#F7BCC9', label: { id: 'Makaron', en: 'Macaron' } },
        { id: 'donut', color: '#C8893F', highlight: '#F2A9B8', label: { id: 'Donat Mini', en: 'Mini Donut' } },
        { id: 'marshmallow', color: '#FBF3EE', highlight: '#FFFFFF', label: { id: 'Marshmallow', en: 'Marshmallow' } },
        { id: 'gummy', color: '#D9334A', highlight: '#F58A98', label: { id: 'Permen Beruang', en: 'Gummy Bear' } },
        { id: 'starcandy', color: '#F2C230', highlight: '#FFEC9E', label: { id: 'Bintang Gula', en: 'Star Candy' } },
        { id: 'sprinkles', color: '#F2C230', highlight: '#FFF3B0', label: { id: 'Meses Pelangi', en: 'Sprinkles' } }
      ];

      function makeFlavorSvg(f) {
        return `<svg class="option-svg" viewBox="0 0 64 64">
          <ellipse cx="32" cy="42" rx="22" ry="11" fill="${f.color}" stroke="rgba(0,0,0,0.28)" stroke-width="1.6"/>
          <rect x="10" y="24" width="44" height="18" fill="${f.color}"/>
          <line x1="10" y1="24" x2="10" y2="42" stroke="rgba(0,0,0,0.28)" stroke-width="1.6"/>
          <line x1="54" y1="24" x2="54" y2="42" stroke="rgba(0,0,0,0.28)" stroke-width="1.6"/>
          <ellipse cx="32" cy="24" rx="22" ry="11" fill="${f.light}" stroke="rgba(0,0,0,0.28)" stroke-width="1.6"/>
          <ellipse cx="26" cy="21" rx="8" ry="3.2" fill="rgba(255,255,255,0.24)"/>
        </svg>`;
      }

      function makeFillingSvg(f) {
        return `<svg class="option-svg" viewBox="0 0 64 64">
          <defs><radialGradient id="jelly-${f.id}"><stop offset="0" stop-color="#000" stop-opacity="0.45"/><stop offset="0.65" stop-color="#000" stop-opacity="0.08"/><stop offset="1" stop-color="#fff" stop-opacity="0.45"/></radialGradient></defs>
          <path d="M32 9 C32 9 14 29 14 41 C14 51 22 57 32 57 C42 57 50 51 50 41 C50 29 32 9 32 9 Z" fill="${f.color}" stroke="rgba(0,0,0,0.28)" stroke-width="1.8"/>
          <path d="M32 9 C32 9 14 29 14 41 C14 51 22 57 32 57 C42 57 50 51 50 41 C50 29 32 9 32 9 Z" fill="url(#jelly-${f.id})"/>
          <ellipse cx="24" cy="38" rx="4.5" ry="9" transform="rotate(-16 24 38)" fill="${f.shine}" opacity="0.65"/>
          <circle cx="23" cy="28" r="2.3" fill="${f.shine}" opacity="0.8"/>
        </svg>`;
      }

      function makeCreamSvg(c) {
        return `<svg class="option-svg" viewBox="0 0 64 64">
          <ellipse cx="32" cy="45" rx="20" ry="9" fill="${c.shade}" stroke="rgba(0,0,0,0.22)" stroke-width="1.5"/>
          <ellipse cx="32" cy="42" rx="19" ry="8.5" fill="${c.color}" stroke="rgba(0,0,0,0.2)" stroke-width="1.4"/>
          <ellipse cx="32" cy="33" rx="14" ry="7" fill="${c.color}" stroke="rgba(0,0,0,0.2)" stroke-width="1.4"/>
          <path d="M22 30 C23 19 30 13 33 10 C35 16 42 20 42 30 Z" fill="${c.color}" stroke="rgba(0,0,0,0.2)" stroke-width="1.4" stroke-linejoin="round"/>
        </svg>`;
      }

      // Crisp Custom Inline SVGs for Toppings & Themed Math Counting Icons
      const ICON_SVGS = {
        raspberry: '<svg viewBox="0 0 36 36"><circle cx="13" cy="14" r="5" fill="#B8204A"/><circle cx="11.5" cy="12.5" r="1.3" fill="#E5678A"/><circle cx="23" cy="14" r="5" fill="#B8204A"/><circle cx="21.5" cy="12.5" r="1.3" fill="#E5678A"/><circle cx="10" cy="21" r="5" fill="#B8204A"/><circle cx="8.5" cy="19.5" r="1.3" fill="#E5678A"/><circle cx="18" cy="20" r="5" fill="#B8204A"/><circle cx="16.5" cy="18.5" r="1.3" fill="#E5678A"/><circle cx="26" cy="21" r="5" fill="#B8204A"/><circle cx="24.5" cy="19.5" r="1.3" fill="#E5678A"/><circle cx="14" cy="27" r="5" fill="#B8204A"/><circle cx="12.5" cy="25.5" r="1.3" fill="#E5678A"/><circle cx="22" cy="27" r="5" fill="#B8204A"/><circle cx="20.5" cy="25.5" r="1.3" fill="#E5678A"/><path d="M11 9L18 11L25 9L18 5Z" fill="#4E7A2C"/></svg>',
        kiwi: '<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="14" fill="#7A5A2E"/><circle cx="18" cy="18" r="12" fill="#86A82F"/><circle cx="18" cy="18" r="4" fill="#EEF2CE"/><circle cx="18" cy="11" r="1.1" fill="#1E1A10"/><circle cx="23" cy="13" r="1.1" fill="#1E1A10"/><circle cx="25" cy="18" r="1.1" fill="#1E1A10"/><circle cx="23" cy="23" r="1.1" fill="#1E1A10"/><circle cx="18" cy="25" r="1.1" fill="#1E1A10"/><circle cx="13" cy="23" r="1.1" fill="#1E1A10"/><circle cx="11" cy="18" r="1.1" fill="#1E1A10"/><circle cx="13" cy="13" r="1.1" fill="#1E1A10"/></svg>',
        orange: '<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="14" fill="#F28C13"/><circle cx="18" cy="18" r="11.5" fill="#FFE2B0"/><circle cx="18" cy="18" r="10" fill="#F8A42C"/><path d="M18 8V28M8 18H28M11 11L25 25M25 11L11 25" stroke="#FFE2B0" stroke-width="1.4"/></svg>',
        mango: '<svg viewBox="0 0 36 36"><path d="M6 17L14 11L21 16L13 22Z" fill="#FFCB45"/><path d="M6 17L13 22V30L6 25Z" fill="#E68A0C"/><path d="M13 22L21 16V24L13 30Z" fill="#F7A81B"/><path d="M19 14L25 9L31 13L25 18Z" fill="#FFCB45"/><path d="M19 14L25 18V25L19 21Z" fill="#E68A0C"/><path d="M25 18L31 13V20L25 25Z" fill="#F7A81B"/></svg>',
        truffle: '<svg viewBox="0 0 36 36"><circle cx="18" cy="19" r="13" fill="#4A2818"/><path d="M8 15Q13 20 18 15T29 16M9 24Q15 29 20 23T28 25" stroke="#9A6A4A" stroke-width="2" fill="none"/></svg>',
        almond: '<svg viewBox="0 0 36 36"><path d="M18 3C28 12 30 24 18 33C6 24 8 12 18 3Z" fill="#B9804C" stroke="#7C4E26" stroke-width="1.5"/><path d="M18 8Q22 18 18 29M14 13Q11 20 15 27" stroke="#8E5C30" fill="none"/></svg>',
        strawberry: '<svg viewBox="0 0 36 36"><path d="M18 33 C11.5 31.5 6 23.5 6.8 15.8 C7.5 10.5 12.2 8.8 18 9.2 C23.8 8.8 28.5 10.5 29.2 15.8 C30 23.5 24.5 31.5 18 33 Z" fill="#C41E22" stroke="#8C0B20" stroke-width="1.6"/><ellipse cx="12.5" cy="15.5" rx="2.3" ry="4.4" transform="rotate(-18 12.5 15.5)" fill="#FF6B81" opacity="0.55"/><path d="M18 4.2 L18 9.5" stroke="#146B2E" stroke-width="2.2" stroke-linecap="round"/><path d="M18 9.2 L12.5 6.8 L14.6 10.8 L9.2 11.4 L14.2 13.4 L18 11.2 L21.8 13.4 L26.8 11.4 L21.4 10.8 L23.5 6.8 Z" fill="#1B8A3D" stroke="#115E29" stroke-width="1.2" stroke-linejoin="round"/><ellipse cx="12.5" cy="19" rx="1.1" ry="1.5" fill="#E8C65A"/><ellipse cx="18" cy="17.5" rx="1.1" ry="1.5" fill="#E8C65A"/><ellipse cx="23.5" cy="19" rx="1.1" ry="1.5" fill="#E8C65A"/><ellipse cx="15" cy="24.5" rx="1.1" ry="1.5" fill="#E8C65A"/><ellipse cx="21" cy="24.5" rx="1.1" ry="1.5" fill="#E8C65A"/><ellipse cx="18" cy="29" rx="1.0" ry="1.4" fill="#E8C65A"/></svg>',
        blueberry: '<svg viewBox="0 0 36 36"><path d="M17 11 C19 5 26 4 29 8 C26 12 21 13 17 11 Z" fill="#22A34A" stroke="#12662B" stroke-width="1.3" stroke-linejoin="round"/><circle cx="23.5" cy="17.5" r="7.5" fill="#2D2696" stroke="#191361" stroke-width="1.5"/><ellipse cx="21" cy="14.5" rx="2.4" ry="1.4" transform="rotate(-25 21 14.5)" fill="#7D83FF" opacity="0.75"/><circle cx="12.5" cy="18.5" r="7.5" fill="#3A32B5" stroke="#191361" stroke-width="1.5"/><ellipse cx="10" cy="15.5" rx="2.4" ry="1.4" transform="rotate(-25 10 15.5)" fill="#8F95FF" opacity="0.8"/><circle cx="18.5" cy="24.5" r="8" fill="#261F82" stroke="#150F54" stroke-width="1.5"/><ellipse cx="15.5" cy="21.5" rx="2.6" ry="1.5" transform="rotate(-25 15.5 21.5)" fill="#7D83FF" opacity="0.85"/><polygon points="18.5,24 19.6,25.5 21.4,25.2 20.1,26.8 21,28.4 19.2,27.8 18.5,29.3 17.8,27.8 16,28.4 16.9,26.8 15.6,25.2 17.4,25.5" fill="#120C45"/></svg>',
        cherry: '<svg viewBox="0 0 36 36"><path d="M13 21 C13 13 18 8 24 6" fill="none" stroke="#5B7A2A" stroke-width="2.2" stroke-linecap="round"/><path d="M23 23 C22 16 22 10 24 6" fill="none" stroke="#5B7A2A" stroke-width="2.2" stroke-linecap="round"/><path d="M24 6 C28 5 31 8 29 12 C26 12 24 9 24 6 Z" fill="#2ECC71" stroke="#1B7A43" stroke-width="1.2"/><circle cx="12.5" cy="24.5" r="7" fill="#9B0F22" stroke="#850218" stroke-width="1.5"/><ellipse cx="10" cy="22" rx="2.2" ry="1.3" transform="rotate(-30 10 22)" fill="#FF8FA3"/><circle cx="23.5" cy="25.5" r="7" fill="#B80222" stroke="#750115" stroke-width="1.5"/><ellipse cx="21" cy="23" rx="2.2" ry="1.3" transform="rotate(-30 21 23)" fill="#FF8FA3"/></svg>',
        macaron: '<svg viewBox="0 0 36 36"><rect x="6" y="21" width="24" height="7" rx="3.5" fill="#FF5C8A" stroke="#B32B54" stroke-width="1.5"/><rect x="7" y="16" width="22" height="6" rx="2.5" fill="#FFF8EB" stroke="#D1BEA0" stroke-width="1.2"/><rect x="6" y="9" width="24" height="8" rx="4" fill="#FF759E" stroke="#B32B54" stroke-width="1.5"/><ellipse cx="14" cy="12" rx="4" ry="1.4" fill="#FFB3C8" opacity="0.8"/></svg>',
        chocochip: '<svg viewBox="0 0 36 36"><path d="M12 10 C12 10 5 18 5 23 C5 27 8.5 29 12 29 C15.5 29 19 27 19 23 C19 18 12 10 12 10 Z" fill="#4A220C" stroke="#291105" stroke-width="1.5"/><path d="M24 12 C24 12 17 20 17 25 C17 29 20.5 31 24 31 C27.5 31 31 29 31 25 C31 20 24 12 24 12 Z" fill="#5E2C11" stroke="#291105" stroke-width="1.5"/><ellipse cx="10" cy="22" rx="1.6" ry="3" fill="#8C4D2B" opacity="0.65"/><ellipse cx="22" cy="24" rx="1.6" ry="3" fill="#8C4D2B" opacity="0.65"/></svg>',
        sprinkles: '<svg viewBox="0 0 36 36"><rect x="6" y="9" width="11" height="4.5" rx="2.2" transform="rotate(24 11 11)" fill="#FF3864" stroke="#B0153A" stroke-width="1"/><rect x="19" y="8" width="11" height="4.5" rx="2.2" transform="rotate(-20 24 10)" fill="#FFBE0B" stroke="#B58100" stroke-width="1"/><rect x="7" y="21" width="11" height="4.5" rx="2.2" transform="rotate(-32 12 23)" fill="#00BBF9" stroke="#007CA8" stroke-width="1"/><rect x="19" y="22" width="11" height="4.5" rx="2.2" transform="rotate(18 24 24)" fill="#00E699" stroke="#009462" stroke-width="1"/><rect x="13" y="15" width="10" height="4.5" rx="2.2" transform="rotate(6 18 17)" fill="#9B5DE5" stroke="#6128A8" stroke-width="1"/></svg>',
        star: '<svg viewBox="0 0 36 36"><path d="M18 4 L22 12.8 L31.5 14 L24.5 20.6 L26.3 30 L18 25.4 L9.7 30 L11.5 20.6 L4.5 14 L14 12.8 Z" fill="#FFBE0B" stroke="#B87E00" stroke-width="1.8" stroke-linejoin="round"/></svg>',
        cupcake: '<svg viewBox="0 0 36 36"><path d="M9 19 L11.5 31 L24.5 31 L27 19 Z" fill="#C8893F" stroke="#8C521D" stroke-width="1.5" stroke-linejoin="round"/><line x1="14" y1="20" x2="15" y2="30" stroke="#A6652A" stroke-width="1.2"/><line x1="18" y1="20" x2="18" y2="30" stroke="#A6652A" stroke-width="1.2"/><line x1="22" y1="20" x2="21" y2="30" stroke="#A6652A" stroke-width="1.2"/><path d="M7 19 C6 15 10 12 13 13 C14 9 22 9 23 13 C26 12 30 15 29 19 Z" fill="#FF7096" stroke="#B82952" stroke-width="1.5" stroke-linejoin="round"/><circle cx="18" cy="8.5" r="3" fill="#9B0F22" stroke="#850218" stroke-width="1.2"/></svg>',
        // New Toppings Icons
        oreo: '<svg viewBox="0 0 36 36"><ellipse cx="18" cy="24" rx="13" ry="6.5" fill="#1F1714" stroke="#0D0908" stroke-width="1.4"/><rect x="5" y="17" width="26" height="6" rx="2.5" fill="#FFF8EB" stroke="#D1C3AA" stroke-width="1.2"/><ellipse cx="18" cy="16" rx="13" ry="6.5" fill="#2B201C" stroke="#0D0908" stroke-width="1.4"/><ellipse cx="18" cy="16" rx="9" ry="4" fill="none" stroke="#4D3C35" stroke-width="1.1"/><circle cx="15" cy="15.5" r="1" fill="#4D3C35"/><circle cx="18" cy="16" r="1" fill="#4D3C35"/><circle cx="21" cy="15.5" r="1" fill="#4D3C35"/></svg>',
        donut: '<svg viewBox="0 0 36 36"><circle cx="18" cy="19" r="12.5" fill="#E39D56" stroke="#9A5B22" stroke-width="1.5"/><path d="M6,17 C6,10 12,6 18,6 C24,6 30,10 30,17 C29,21 26,18 24,20 C22,22 20,19 18,21 C16,23 14,19 12,21 C9,22 7,20 6,17 Z" fill="#FF6B9D" stroke="#B82D60" stroke-width="1.2"/><circle cx="18" cy="19" r="4.2" fill="#FDF6EC" stroke="#9A5B22" stroke-width="1.4"/><rect x="11" y="11" width="4" height="1.8" rx="0.9" transform="rotate(20 13 12)" fill="#FFBE0B"/><rect x="21" y="10" width="4" height="1.8" rx="0.9" transform="rotate(-25 23 11)" fill="#00BBF9"/><rect x="17" y="8.5" width="3.8" height="1.7" rx="0.8" fill="#FFFFFF"/></svg>',
        marshmallow: '<svg viewBox="0 0 36 36"><rect x="6" y="12" width="13" height="18" rx="5.5" transform="rotate(-10 12 21)" fill="#FFD6E0" stroke="#D998AA" stroke-width="1.5"/><ellipse cx="11" cy="13.5" rx="4.2" ry="1.8" transform="rotate(-10 11 13.5)" fill="#FFFFFF" opacity="0.8"/><rect x="17" y="10" width="13" height="19" rx="5.5" transform="rotate(10 23 19)" fill="#FFF8F2" stroke="#D5C4B6" stroke-width="1.5"/><ellipse cx="24" cy="11.8" rx="4.2" ry="1.8" transform="rotate(10 24 11.8)" fill="#FFFFFF"/></svg>',
        wafer: '<svg viewBox="0 0 36 36"><g transform="rotate(-22 14 20)"><rect x="11" y="5" width="5.5" height="27" rx="2.7" fill="#E3AA6B" stroke="#9B6730" stroke-width="1.2"/><rect x="11" y="5" width="5.5" height="15" rx="2.7" fill="#4A230F" stroke="#2B1206" stroke-width="1.2"/></g><g transform="rotate(20 22 20)"><rect x="19.5" y="5" width="5.5" height="27" rx="2.7" fill="#E3AA6B" stroke="#9B6730" stroke-width="1.2"/><rect x="19.5" y="5" width="5.5" height="15" rx="2.7" fill="#FF5C8A" stroke="#B32B54" stroke-width="1.2"/></g></svg>',
        starcandy: '<svg viewBox="0 0 36 36"><path d="M13 6 L15.8 11.6 L22 12.5 L17.5 16.8 L18.6 23 L13 20 L7.4 23 L8.5 16.8 L4 12.5 L10.2 11.6 Z" fill="#FFBE0B" stroke="#B87E00" stroke-width="1.4" stroke-linejoin="round"/><path d="M25 14 L27 18 L31.5 18.6 L28.2 21.8 L29 26.2 L25 24 L21 26.2 L21.8 21.8 L18.5 18.6 L23 18 Z" fill="#FF70A6" stroke="#B32B5C" stroke-width="1.3" stroke-linejoin="round"/></svg>',
        gummy: '<svg viewBox="0 0 36 36"><circle cx="11.5" cy="9" r="3.5" fill="#FF4D6D" stroke="#A61D3B" stroke-width="1.3"/><circle cx="24.5" cy="9" r="3.5" fill="#FF4D6D" stroke="#A61D3B" stroke-width="1.3"/><ellipse cx="18" cy="24" rx="8.5" ry="8.5" fill="#FF4D6D" stroke="#A61D3B" stroke-width="1.4"/><circle cx="18" cy="14" r="7.2" fill="#FF5C7A" stroke="#A61D3B" stroke-width="1.4"/><ellipse cx="18" cy="15.5" rx="3" ry="2.2" fill="#FFB3C1"/><circle cx="15.5" cy="12.5" r="1.1" fill="#4D0A18"/><circle cx="20.5" cy="12.5" r="1.1" fill="#4D0A18"/><circle cx="18" cy="15" r="1" fill="#4D0A18"/><ellipse cx="11.5" cy="29" rx="3.2" ry="2.6" fill="#FF4D6D" stroke="#A61D3B" stroke-width="1.2"/><ellipse cx="24.5" cy="29" rx="3.2" ry="2.6" fill="#FF4D6D" stroke="#A61D3B" stroke-width="1.2"/><ellipse cx="14.5" cy="11" rx="1.6" ry="2.6" transform="rotate(20 14.5 11)" fill="#FFB3C1" opacity="0.65"/></svg>',
        // Themed Math Quiz Icons (Brown/Choco, Green/Matcha, Pink, Purple, Yellow, Red, Orange, Cream, Sky, Colorful)
        choco_bar: '<svg viewBox="0 0 36 36"><rect x="7" y="4" width="22" height="28" rx="3" fill="#4A230F" stroke="#281105" stroke-width="1.5"/><rect x="10" y="7" width="5" height="6" rx="1" fill="#6E381B"/><rect x="16" y="7" width="4" height="6" rx="1" fill="#6E381B"/><rect x="21" y="7" width="5" height="6" rx="1" fill="#6E381B"/><rect x="10" y="14" width="5" height="4" rx="1" fill="#6E381B"/><rect x="16" y="14" width="4" height="4" rx="1" fill="#6E381B"/><rect x="21" y="14" width="5" height="4" rx="1" fill="#6E381B"/><path d="M6 19 L30 16 L30 32 L6 32 Z" fill="#D62828" stroke="#8C1414" stroke-width="1.4" stroke-linejoin="round"/><rect x="6" y="18.5" width="24" height="2.4" fill="#FFD166"/></svg>',
        choco_cookie: '<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="13" fill="#C98A4B" stroke="#7A4C1F" stroke-width="1.6"/><circle cx="13" cy="14" r="2.2" fill="#3D2114"/><circle cx="22" cy="13" r="1.9" fill="#3D2114"/><circle cx="18" cy="20" r="2.3" fill="#3D2114"/><circle cx="12.5" cy="23.5" r="1.7" fill="#3D2114"/><circle cx="23.5" cy="22.5" r="2" fill="#3D2114"/></svg>',
        matcha_cup: '<svg viewBox="0 0 36 36"><path d="M13 8 C12 5 14 4 13 2" fill="none" stroke="#B59E84" stroke-width="1.6" stroke-linecap="round"/><path d="M19 8 C18 5 20 4 19 2" fill="none" stroke="#B59E84" stroke-width="1.6" stroke-linecap="round"/><path d="M26 14 L29 14 C32 14 32 22 29 22 L26 22" fill="none" stroke="#C9B79C" stroke-width="2.4" stroke-linecap="round"/><path d="M7 12 L27 12 L25 26 C24.5 29 21.5 31 17 31 C12.5 31 9.5 29 9 26 Z" fill="#FFFDF9" stroke="#B5A089" stroke-width="1.5" stroke-linejoin="round"/><ellipse cx="17" cy="12.5" rx="9.5" ry="3.2" fill="#2CA34B" stroke="#186E2F" stroke-width="1.2"/><ellipse cx="14.5" cy="12" rx="3" ry="1" fill="#7AE59A" opacity="0.7"/></svg>',
        green_leaf: '<svg viewBox="0 0 36 36"><path d="M8 29 C7 14 16 6 29 6 C29 20 22 29 8 29 Z" fill="#28A64D" stroke="#13662B" stroke-width="1.6" stroke-linejoin="round"/><path d="M7 30 C13 23 19 16 26 9" fill="none" stroke="#13662B" stroke-width="1.6" stroke-linecap="round"/><path d="M14 22 L12 15 M18 18 L24 19" fill="none" stroke="#7AE59A" stroke-width="1.4" stroke-linecap="round"/></svg>',
        green_apple: '<svg viewBox="0 0 36 36"><path d="M18 11 C18 7 21 5 23 5" fill="none" stroke="#6E4420" stroke-width="2.1" stroke-linecap="round"/><path d="M18 10 C15 5 10 5 9 9 C12 12 16 11 18 10 Z" fill="#1B8A3D" stroke="#0F5424" stroke-width="1.2"/><path d="M18 11 C13 9 7 12 7 20 C7 27 12 32 16 31 C17.2 30.8 18.8 30.8 20 31 C24 32 29 27 29 20 C29 12 23 9 18 11 Z" fill="#52C41A" stroke="#237804" stroke-width="1.5"/><ellipse cx="12.5" cy="18" rx="2.2" ry="4.5" transform="rotate(-18 12.5 18)" fill="#B7EB8F" opacity="0.65"/></svg>',
        pink_icecream: '<svg viewBox="0 0 36 36"><polygon points="11,18 25,18 18,33" fill="#E39D56" stroke="#9A5B22" stroke-width="1.5" stroke-linejoin="round"/><circle cx="18" cy="14" r="7.5" fill="#FF7096" stroke="#B82952" stroke-width="1.5"/><path d="M11,16 C11,19 14,18 15,20 C16,22 19,19 21,20 C23,21 25,19 25,16" fill="#FF7096"/><circle cx="18" cy="6.2" r="2.6" fill="#9B0F22" stroke="#850218" stroke-width="1.1"/></svg>',
        purple_grapes: '<svg viewBox="0 0 36 36"><path d="M18 9 C18 6 20 4 22 4" fill="none" stroke="#5E3A1C" stroke-width="2" stroke-linecap="round"/><path d="M18 8 C14 5 10 6 10 9 C13 11 16 10 18 8 Z" fill="#28A64D" stroke="#13662B" stroke-width="1.1"/><circle cx="13" cy="15" r="4.5" fill="#7E35D1" stroke="#461680" stroke-width="1.3"/><circle cx="23" cy="15" r="4.5" fill="#6F28BF" stroke="#461680" stroke-width="1.3"/><circle cx="18" cy="15.5" r="4.5" fill="#8E44EC" stroke="#461680" stroke-width="1.3"/><circle cx="14.5" cy="22" r="4.5" fill="#6F28BF" stroke="#461680" stroke-width="1.3"/><circle cx="21.5" cy="22" r="4.5" fill="#7E35D1" stroke="#461680" stroke-width="1.3"/><circle cx="18" cy="27.5" r="4.5" fill="#5D1BA8" stroke="#360C69" stroke-width="1.3"/></svg>',
        purple_lollipop: '<svg viewBox="0 0 36 36"><line x1="18" y1="22" x2="18" y2="33" stroke="#C9B7A2" stroke-width="3" stroke-linecap="round"/><circle cx="18" cy="14" r="9.5" fill="#9B5DE5" stroke="#562696" stroke-width="1.6"/><path d="M18 14 m-6 0 a6 6 0 1 0 12 0 a4.2 4.2 0 1 0 -8.4 0 a2.4 2.4 0 1 0 4.8 0" fill="none" stroke="#E7D8FF" stroke-width="2" stroke-linecap="round"/></svg>',
        lemon_fruit: '<svg viewBox="0 0 36 36"><path d="M25 9 C27 5 31 6 31 10 C28 11 26 11 25 9 Z" fill="#28A64D" stroke="#13662B" stroke-width="1.2"/><ellipse cx="18" cy="19" rx="12" ry="9" transform="rotate(-25 18 19)" fill="#FFD60A" stroke="#B59300" stroke-width="1.6"/><ellipse cx="14.5" cy="16" rx="4" ry="1.8" transform="rotate(-25 14.5 16)" fill="#FFF59D" opacity="0.8"/></svg>',
        banana: '<svg viewBox="0 0 36 36"><path d="M10 26 C18 29 27 21 27 9 C27 7 25 7 24 8 C23 18 17 24 9 23 C7 23 7 25 10 26 Z" fill="#FFE033" stroke="#B89300" stroke-width="1.5" stroke-linejoin="round"/><path d="M25.5 7 L26.5 4.5" stroke="#6E4420" stroke-width="2" stroke-linecap="round"/></svg>',
        red_apple: '<svg viewBox="0 0 36 36"><path d="M18 11 C18 7 21 5 23 5" fill="none" stroke="#6E4420" stroke-width="2.1" stroke-linecap="round"/><path d="M18 10 C15 5 10 5 9 9 C12 12 16 11 18 10 Z" fill="#1B8A3D" stroke="#0F5424" stroke-width="1.2"/><path d="M18 11 C13 9 7 12 7 20 C7 27 12 32 16 31 C17.2 30.8 18.8 30.8 20 31 C24 32 29 27 29 20 C29 12 23 9 18 11 Z" fill="#9B0F22" stroke="#850218" stroke-width="1.5"/><ellipse cx="12.5" cy="18" rx="2.2" ry="4.5" transform="rotate(-18 12.5 18)" fill="#FF8FA3" opacity="0.6"/></svg>',
        red_heart: '<svg viewBox="0 0 36 36"><path d="M18 31 C8 24 5 18 6 12.5 C7 8 11 6.5 14.5 7.5 C16.5 8 17.5 9.5 18 11 C18.5 9.5 19.5 8 21.5 7.5 C25 6.5 29 8 30 12.5 C31 18 28 24 18 31 Z" fill="#C9184A" stroke="#7A0B2B" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="12" cy="13" rx="2.2" ry="3.2" transform="rotate(-30 12 13)" fill="#FF8FA3" opacity="0.6"/></svg>',
        caramel_candy: '<svg viewBox="0 0 36 36"><polygon points="4,13 11,18 4,23" fill="#FFB703" stroke="#9C5700" stroke-width="1.3" stroke-linejoin="round"/><polygon points="32,13 25,18 32,23" fill="#FFB703" stroke="#9C5700" stroke-width="1.3" stroke-linejoin="round"/><rect x="10" y="11" width="16" height="14" rx="4.5" fill="#D97706" stroke="#8A4300" stroke-width="1.5"/><ellipse cx="15" cy="15" rx="3" ry="1.4" fill="#FFD199" opacity="0.7"/></svg>',
        orange_fruit: '<svg viewBox="0 0 36 36"><path d="M18 8 C19 4 24 4 25 8 C22 10 19 9 18 8 Z" fill="#1B8A3D" stroke="#0F5424" stroke-width="1.2"/><circle cx="18" cy="20" r="11" fill="#F77F00" stroke="#A64B00" stroke-width="1.6"/><ellipse cx="13.5" cy="15.5" rx="2.8" ry="1.8" transform="rotate(-30 13.5 15.5)" fill="#FFD199" opacity="0.75"/></svg>',
        mango_fruit: '<svg viewBox="0 0 36 36"><path d="M22 9 C24 5 29 5 29 9 C26 11 24 10 22 9 Z" fill="#1B8A3D" stroke="#0F5424" stroke-width="1.2"/><path d="M21 8 C28 10 30 18 25 25 C20 31 11 32 8 27 C6 22 10 16 14 12 C16 9 19 7.5 21 8 Z" fill="#FF9F1C" stroke="#B55A00" stroke-width="1.5"/><ellipse cx="15" cy="17" rx="3.2" ry="1.8" transform="rotate(-40 15 17)" fill="#FFE6A7" opacity="0.75"/></svg>',
        milk_glass: '<svg viewBox="0 0 36 36"><path d="M10 8 L26 8 L24 30 C23.8 31.2 22.8 32 21.5 32 L14.5 32 C13.2 32 12.2 31.2 12 30 Z" fill="#FFFFFF" stroke="#B0A89B" stroke-width="1.6" stroke-linejoin="round"/><path d="M11.3 15 L24.7 15 L23.5 29.5 C23.3 30.2 22.7 30.5 21.8 30.5 L14.2 30.5 C13.3 30.5 12.7 30.2 12.5 29.5 Z" fill="#F2F7FC"/><ellipse cx="18" cy="15" rx="6.7" ry="1.8" fill="#E3EDF7"/></svg>',
        fluffy_cloud: '<svg viewBox="0 0 36 36"><path d="M10 27 C5.5 27 4 21 8.5 18.5 C8 12.5 13.5 9.5 18 12 C21.5 8 28.5 10.5 28.5 16.5 C32.5 17.5 33 25 27 27 Z" fill="#FFFDF8" stroke="#C5B6A2" stroke-width="1.6" stroke-linejoin="round"/></svg>',
        sky_cloud: '<svg viewBox="0 0 36 36"><path d="M10 27 C5.5 27 4 21 8.5 18.5 C8 12.5 13.5 9.5 18 12 C21.5 8 28.5 10.5 28.5 16.5 C32.5 17.5 33 25 27 27 Z" fill="#90E0EF" stroke="#0077B6" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="15" cy="17" rx="4" ry="1.8" fill="#FFFFFF" opacity="0.65"/></svg>',
        blue_balloon: '<svg viewBox="0 0 36 36"><path d="M18 24 C17 27 19 29 18 33" fill="none" stroke="#6E5A47" stroke-width="1.5" stroke-linecap="round"/><ellipse cx="18" cy="14" rx="9" ry="10.5" fill="#1982C4" stroke="#0D517D" stroke-width="1.5"/><polygon points="16,24.5 20,24.5 18,22.2" fill="#0D517D"/><ellipse cx="14.5" cy="10.5" rx="2.2" ry="4" transform="rotate(20 14.5 10.5)" fill="#ADE8F4" opacity="0.75"/></svg>',
        blue_candy: '<svg viewBox="0 0 36 36"><polygon points="4,13 11,18 4,23" fill="#48CAE4" stroke="#0077B6" stroke-width="1.3" stroke-linejoin="round"/><polygon points="32,13 25,18 32,23" fill="#48CAE4" stroke="#0077B6" stroke-width="1.3" stroke-linejoin="round"/><rect x="10" y="11" width="16" height="14" rx="5" fill="#0096C7" stroke="#023E8A" stroke-width="1.5"/><ellipse cx="15" cy="15" rx="3" ry="1.4" fill="#CAF0F8" opacity="0.8"/></svg>',
        rainbow: '<svg viewBox="0 0 36 36"><path d="M4 26 A14 14 0 0 1 32 26" fill="none" stroke="#FF595E" stroke-width="3.6" stroke-linecap="round"/><path d="M7.5 26 A10.5 10.5 0 0 1 28.5 26" fill="none" stroke="#FFCA3A" stroke-width="3.4" stroke-linecap="round"/><path d="M11 26 A7 7 0 0 1 25 26" fill="none" stroke="#8AC926" stroke-width="3.2" stroke-linecap="round"/><path d="M14.5 26 A3.5 3.5 0 0 1 21.5 26" fill="none" stroke="#1982C4" stroke-width="3" stroke-linecap="round"/><circle cx="7" cy="27" r="3.2" fill="#FFFDF9" stroke="#C5B6A2" stroke-width="1"/><circle cx="29" cy="27" r="3.2" fill="#FFFDF9" stroke="#C5B6A2" stroke-width="1"/></svg>',
        colorful_candy: '<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="11.5" fill="#FFF8EB" stroke="#B85D3B" stroke-width="1.5"/><path d="M18 18 L18 7 A11 11 0 0 1 27.5 12.5 Z" fill="#FF595E"/><path d="M18 18 L27.5 23.5 A11 11 0 0 1 18 29 Z" fill="#FFCA3A"/><path d="M18 18 L8.5 23.5 A11 11 0 0 1 8.5 12.5 Z" fill="#00BBF9"/><path d="M18 18 L27.5 12.5 A11 11 0 0 1 27.5 23.5 Z" fill="#8AC926"/><path d="M18 18 L18 29 A11 11 0 0 1 8.5 23.5 Z" fill="#9B5DE5"/><circle cx="18" cy="18" r="3.2" fill="#FFFDF9"/></svg>'
      };

      const QUIZ_ITEMS = {
        strawberry: { nameID: 'stroberi', nameEN: 'strawberries', dotLabelID: 'stroberi', dotLabelEN: 'strawberry' },
        blueberry: { nameID: 'bluberi', nameEN: 'blueberries', dotLabelID: 'bluberi', dotLabelEN: 'blueberry' },
        cherry: { nameID: 'ceri', nameEN: 'cherries', dotLabelID: 'ceri', dotLabelEN: 'cherry' },
        macaron: { nameID: 'makaron', nameEN: 'macarons', dotLabelID: 'makaron', dotLabelEN: 'macaron' },
        chocochip: { nameID: 'cokelat chip', nameEN: 'choco chips', dotLabelID: 'cokelat chip', dotLabelEN: 'choco chip' },
        sprinkles: { nameID: 'meses pelangi', nameEN: 'sprinkles', dotLabelID: 'meses', dotLabelEN: 'sprinkle' },
        star: { nameID: 'bintang', nameEN: 'stars', dotLabelID: 'bintang', dotLabelEN: 'star' },
        cupcake: { nameID: 'cupcake', nameEN: 'cupcakes', dotLabelID: 'cupcake', dotLabelEN: 'cupcake' },
        oreo: { nameID: 'biskuit oreo', nameEN: 'oreo cookies', dotLabelID: 'oreo', dotLabelEN: 'oreo' },
        donut: { nameID: 'donat mini', nameEN: 'mini donuts', dotLabelID: 'donat', dotLabelEN: 'donut' },
        marshmallow: { nameID: 'marshmallow', nameEN: 'marshmallows', dotLabelID: 'marshmallow', dotLabelEN: 'marshmallow' },
        wafer: { nameID: 'stik wafer', nameEN: 'wafer sticks', dotLabelID: 'stik wafer', dotLabelEN: 'wafer stick' },
        starcandy: { nameID: 'bintang gula', nameEN: 'star candies', dotLabelID: 'bintang gula', dotLabelEN: 'star candy' },
        gummy: { nameID: 'permen beruang', nameEN: 'gummy bears', dotLabelID: 'permen beruang', dotLabelEN: 'gummy bear' },
        choco_bar: { nameID: 'cokelat batang', nameEN: 'chocolate bars', dotLabelID: 'cokelat', dotLabelEN: 'chocolate' },
        choco_cookie: { nameID: 'kue cokelat', nameEN: 'cookies', dotLabelID: 'kue cokelat', dotLabelEN: 'cookie' },
        matcha_cup: { nameID: 'teh matcha', nameEN: 'matcha tea cups', dotLabelID: 'teh matcha', dotLabelEN: 'matcha cup' },
        green_leaf: { nameID: 'daun hijau', nameEN: 'green leaves', dotLabelID: 'daun hijau', dotLabelEN: 'green leaf' },
        green_apple: { nameID: 'apel hijau', nameEN: 'green apples', dotLabelID: 'apel hijau', dotLabelEN: 'green apple' },
        pink_icecream: { nameID: 'es krim stroberi', nameEN: 'pink ice creams', dotLabelID: 'es krim', dotLabelEN: 'ice cream' },
        purple_grapes: { nameID: 'anggur ungu', nameEN: 'purple grapes', dotLabelID: 'anggur ungu', dotLabelEN: 'grape' },
        purple_lollipop: { nameID: 'lolipop ungu', nameEN: 'purple lollipops', dotLabelID: 'lolipop', dotLabelEN: 'lollipop' },
        lemon_fruit: { nameID: 'lemon', nameEN: 'lemons', dotLabelID: 'lemon', dotLabelEN: 'lemon' },
        banana: { nameID: 'pisang', nameEN: 'bananas', dotLabelID: 'pisang', dotLabelEN: 'banana' },
        red_apple: { nameID: 'apel merah', nameEN: 'red apples', dotLabelID: 'apel merah', dotLabelEN: 'red apple' },
        red_heart: { nameID: 'hati merah', nameEN: 'red hearts', dotLabelID: 'hati merah', dotLabelEN: 'red heart' },
        caramel_candy: { nameID: 'permen karamel', nameEN: 'caramel candies', dotLabelID: 'karamel', dotLabelEN: 'caramel' },
        orange_fruit: { nameID: 'jeruk', nameEN: 'oranges', dotLabelID: 'jeruk', dotLabelEN: 'orange' },
        mango_fruit: { nameID: 'mangga', nameEN: 'mangoes', dotLabelID: 'mangga', dotLabelEN: 'mango' },
        milk_glass: { nameID: 'gelas susu', nameEN: 'milk glasses', dotLabelID: 'susu', dotLabelEN: 'milk' },
        fluffy_cloud: { nameID: 'awan lembut', nameEN: 'fluffy clouds', dotLabelID: 'awan', dotLabelEN: 'cloud' },
        sky_cloud: { nameID: 'awan biru', nameEN: 'sky clouds', dotLabelID: 'awan biru', dotLabelEN: 'sky cloud' },
        blue_balloon: { nameID: 'balon biru', nameEN: 'blue balloons', dotLabelID: 'balon biru', dotLabelEN: 'balloon' },
        blue_candy: { nameID: 'permen biru', nameEN: 'blue candies', dotLabelID: 'permen biru', dotLabelEN: 'blue candy' },
        rainbow: { nameID: 'pelangi', nameEN: 'rainbows', dotLabelID: 'pelangi', dotLabelEN: 'rainbow' },
        colorful_candy: { nameID: 'permen warna-warni', nameEN: 'rainbow candies', dotLabelID: 'permen', dotLabelEN: 'candy' }
      };

      // Each color/theme maps to 3 related quiz objects
      const THEME_POOLS = {
        choco: ['choco_bar', 'chocochip', 'choco_cookie'],
        matcha: ['matcha_cup', 'green_leaf', 'green_apple'],
        strawberry: ['strawberry', 'pink_icecream', 'cupcake'],
        berry: ['purple_grapes', 'blueberry', 'purple_lollipop'],
        lemon: ['lemon_fruit', 'star', 'banana'],
        redvelvet: ['cherry', 'red_apple', 'red_heart'],
        caramel: ['caramel_candy', 'orange_fruit', 'choco_cookie'],
        milk: ['milk_glass', 'fluffy_cloud', 'marshmallow'],
        sky: ['sky_cloud', 'blue_balloon', 'blue_candy'],
        blueberry: ['blueberry', 'purple_grapes', 'blue_candy'],
        mango: ['mango_fruit', 'orange_fruit', 'caramel_candy'],
        taro: ['purple_grapes', 'purple_lollipop', 'blueberry'],
        rainbow: ['sprinkles', 'rainbow', 'colorful_candy'],
        oreo: ['oreo', 'milk_glass', 'choco_cookie'],
        donut: ['donut', 'cupcake', 'colorful_candy'],
        marshmallow: ['marshmallow', 'fluffy_cloud', 'milk_glass'],
        wafer: ['wafer', 'choco_bar', 'pink_icecream'],
        starcandy: ['starcandy', 'star', 'rainbow'],
        gummy: ['gummy', 'colorful_candy', 'rainbow'],
        macaron: ['macaron', 'cupcake', 'pink_icecream']
      };
