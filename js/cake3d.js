'use strict';

// ==================== RENDERER ENGINE (THREE.JS + 2D FALLBACK) ====================
      let renderMode = 'none'; // 'three' | '2d'
      const SHARED_TEXTURES = new Set();
      let scene = null, camera = null, renderer = null, cakeRoot = null;
      let spongeBumpTex = null, spongeColorTex = null, frostingBumpTex = null, pipingRidgeTex = null;
      let fillingRippleTex = null, standMarbleTex = null, aoBlobTex = null, doilyTex = null;
      let flames = [];
      let smokeParticles = [];
      let strawberryLatheGeo = null;
      let currentLookY = 0.56;
      let targetLookY = 0.56;
      let currentFrustumH = 3.8;
      let targetFrustumH = 3.8;

      // Shared spin & 2D fallback state
      let isDragging = false, activePointerId = null, lastPointerX = 0, targetRotY = 0.48, currentRotY = 0.48;
      let lastCanvasW = 0, lastCanvasH = 0;
      let ctx2d = null;
      let smoke2d = [];
      let current2DZoom = 1.18;
      let current2DShiftY = 0.0;

      function registerShared(tex) {
        if (tex) SHARED_TEXTURES.add(tex);
        return tex;
      }

      function texRand(seed) {
        let s = seed >>> 0;
        return () => {
          s = (s * 1664525 + 1013904223) >>> 0;
          return s / 4294967296;
        };
      }

      function finishTex(c, repeatX, repeatY, isColor) {
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repeatX, repeatY);
        if (isColor && THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
        if (renderer && renderer.capabilities) {
          tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
        }
        tex.needsUpdate = true;
        return registerShared(tex);
      }

      function tileDraw(size, drawFn) {
        for (let dx = -size; dx <= size; dx += size) {
          for (let dy = -size; dy <= size; dy += size) {
            drawFn(dx, dy);
          }
        }
      }

      function createSpongeTextures() {
        const size = 256;
        const bumpC = document.createElement('canvas');
        bumpC.width = bumpC.height = size;
        const bg = bumpC.getContext('2d');
        bg.fillStyle = '#8a8a8a';
        bg.fillRect(0, 0, size, size);

        const colC = document.createElement('canvas');
        colC.width = colC.height = size;
        const cg = colC.getContext('2d');
        cg.fillStyle = 'rgb(250,250,250)';
        cg.fillRect(0, 0, size, size);

        const rng = texRand(1337);
        // Fine baked crumb grain (matching positions in bump & color)
        for (let i = 0; i < 1400; i++) {
          const x = rng() * size;
          const y = rng() * size;
          const r = 0.6 + rng() * 1.0;
          const shade = Math.round(110 + rng() * 55);
          const colAlpha = (0.06 + rng() * 0.06).toFixed(3);
          const isSparkle = rng() < 0.08;
          bg.fillStyle = `rgb(${shade},${shade},${shade})`;
          cg.fillStyle = isSparkle ? 'rgba(255,255,255,0.50)' : `rgba(0,0,0,${colAlpha})`;
          tileDraw(size, (dx, dy) => {
            if (x + dx < -4 || x + dx > size + 4 || y + dy < -4 || y + dy > size + 4) return;
            bg.beginPath();
            bg.arc(x + dx, y + dy, r, 0, Math.PI * 2);
            bg.fill();
            cg.beginPath();
            cg.arc(x + dx, y + dy, r, 0, Math.PI * 2);
            cg.fill();
          });
        }

        // Larger sponge air pockets with subtle upper-left raised rim
        for (let i = 0; i < 160; i++) {
          const x = rng() * size;
          const y = rng() * size;
          const rx = 1.5 + rng() * 2.5;
          const ry = rx * (0.65 + rng() * 0.55);
          const rot = rng() * Math.PI;
          tileDraw(size, (dx, dy) => {
            const px = x + dx;
            const py = y + dy;
            if (px < -10 || px > size + 10 || py < -10 || py > size + 10) return;
            bg.fillStyle = '#b0b0b0';
            bg.beginPath();
            bg.ellipse(px - 1, py - 1, rx, ry, rot, 0, Math.PI * 2);
            bg.fill();

            bg.fillStyle = '#3c3c3c';
            bg.beginPath();
            bg.ellipse(px, py, rx, ry, rot, 0, Math.PI * 2);
            bg.fill();

            cg.fillStyle = 'rgba(0,0,0,0.22)';
            cg.beginPath();
            cg.ellipse(px, py, rx, ry, rot, 0, Math.PI * 2);
            cg.fill();
          });
        }

        return {
          bump: finishTex(bumpC, 2, 2, false),
          color: finishTex(colC, 2, 2, true)
        };
      }

      function createFrostingBumpTexture() {
        const size = 256;
        const c = document.createElement('canvas');
        c.width = c.height = size;
        const g = c.getContext('2d');
        g.fillStyle = '#808080';
        g.fillRect(0, 0, size, size);
        g.lineCap = 'round';
        const rng = texRand(4207);
        for (let i = 0; i < 70; i++) {
          const x = rng() * size;
          const y = rng() * size;
          const r = 14 + rng() * 32;
          const a0 = rng() * Math.PI * 2;
          const span = 0.9 + rng() * 1.3;
          g.lineWidth = 3 + rng() * 4;
          g.strokeStyle = i % 2 === 0 ? 'rgba(175,175,175,0.55)' : 'rgba(85,85,85,0.45)';
          tileDraw(size, (dx, dy) => {
            g.beginPath();
            g.arc(x + dx, y + dy, r, a0, a0 + span);
            g.stroke();
          });
        }
        return finishTex(c, 1.4, 1.4, false);
      }

      function createPipingRidgeTexture() {
        const w = 128, h = 64;
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const g = c.getContext('2d');
        for (let x = 0; x < w; x++) {
          const grey = Math.round(128 + 90 * Math.sin((x / w) * Math.PI * 2 * 8));
          g.fillStyle = `rgb(${grey},${grey},${grey})`;
          g.fillRect(x, 0, 1, h);
        }
        return finishTex(c, 1, 1, false);
      }

      function createFillingRippleTexture() {
        const size = 256;
        const c = document.createElement('canvas');
        c.width = c.height = size;
        const g = c.getContext('2d');
        g.fillStyle = '#7a7a7a';
        g.fillRect(0, 0, size, size);
        g.lineCap = 'round';
        const rng = texRand(9012);
        for (let i = 0; i < 40; i++) {
          const yBase = rng() * size;
          const amp = 4 + rng() * 9;
          const freq = 1 + Math.floor(rng() * 3); // integer cycles for seamless horizontal wrap
          const phase = rng() * Math.PI * 2;
          g.lineWidth = 4 + rng() * 6;
          g.strokeStyle = 'rgba(200,200,200,0.35)';
          for (let dy = -size; dy <= size; dy += size) {
            g.beginPath();
            for (let x = 0; x <= size; x += 8) {
              const y = yBase + dy + Math.sin((x / size) * Math.PI * 2 * freq + phase) * amp;
              if (x === 0) g.moveTo(x, y);
              else g.lineTo(x, y);
            }
            g.stroke();
          }
        }
        return finishTex(c, 2, 2, false);
      }

      function createStandMarbleTexture() {
        const w = 512, h = 128;
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const g = c.getContext('2d');
        g.fillStyle = 'rgb(255,255,255)';
        g.fillRect(0, 0, w, h);

        const rng = texRand(7741);
        // Subtle warm stone haze blobs
        for (let i = 0; i < 2; i++) {
          const hx = rng() * w;
          const hy = rng() * h;
          const hr = 60 + rng() * 60;
          const grad = g.createRadialGradient(hx, hy, 4, hx, hy, hr);
          grad.addColorStop(0, 'rgba(235,225,212,0.35)');
          grad.addColorStop(1, 'rgba(235,225,212,0)');
          g.fillStyle = grad;
          g.fillRect(0, 0, w, h);
        }

        // Thin delicate marble veins
        g.lineCap = 'round';
        g.lineJoin = 'round';
        for (let i = 0; i < 10; i++) {
          let x = rng() * w;
          let y = rng() * h;
          const stepX = 16 + rng() * 14;
          const dir = rng() > 0.5 ? 1 : -1;
          g.lineWidth = 0.6 + rng() * 1.2;
          g.strokeStyle = 'rgba(170,150,130,0.18)';
          g.beginPath();
          g.moveTo(x, y);
          for (let s = 0; s < 14; s++) {
            x += stepX * dir;
            y += (rng() - 0.5) * 14;
            g.lineTo(x, y);
          }
          g.stroke();
        }
        return finishTex(c, 3, 1, true);
      }

      function createAOBlobTexture() {
        const size = 128;
        const c = document.createElement('canvas');
        c.width = c.height = size;
        const g = c.getContext('2d');
        const grad = g.createRadialGradient(64, 64, 2, 64, 64, 64);
        grad.addColorStop(0, 'rgba(255,255,255,0.95)');
        grad.addColorStop(0.45, 'rgba(255,255,255,0.55)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = grad;
        g.fillRect(0, 0, size, size);
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.needsUpdate = true;
        return registerShared(tex);
      }

      function createDoilyTexture() {
        const size = 512;
        const cx = 256, cy = 256;
        const c = document.createElement('canvas');
        c.width = c.height = size;
        const g = c.getContext('2d');
        g.clearRect(0, 0, size, size);

        // Outer scalloped silhouette (28 scallops)
        const scallops = 28;
        g.fillStyle = '#FFFFFF';
        g.beginPath();
        g.arc(cx, cy, 224, 0, Math.PI * 2);
        g.fill();
        for (let i = 0; i < scallops; i++) {
          const a = (i / scallops) * Math.PI * 2;
          g.beginPath();
          g.arc(cx + Math.cos(a) * 222, cy + Math.sin(a) * 222, 27, 0, Math.PI * 2);
          g.fill();
        }

        // Punch delicate lace cutout rings with alpha masking
        g.globalCompositeOperation = 'destination-out';

        // Ring 1: 28 radial teardrop/ellipse cutouts inside scallops
        for (let i = 0; i < 28; i++) {
          const a = (i / 28) * Math.PI * 2;
          g.beginPath();
          g.ellipse(cx + Math.cos(a) * 200, cy + Math.sin(a) * 200, 9, 15, a + Math.PI / 2, 0, Math.PI * 2);
          g.fill();
        }
        // Ring 2: 40 small eyelet holes
        for (let i = 0; i < 40; i++) {
          const a = (i / 40) * Math.PI * 2;
          g.beginPath();
          g.arc(cx + Math.cos(a) * 170, cy + Math.sin(a) * 170, 4, 0, Math.PI * 2);
          g.fill();
        }
        // Ring 3: 18 radial petal cutouts
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * Math.PI * 2;
          g.beginPath();
          g.ellipse(cx + Math.cos(a) * 130, cy + Math.sin(a) * 130, 12, 28, a + Math.PI / 2, 0, Math.PI * 2);
          g.fill();
        }
        // Ring 4: 24 mid-inner holes
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * Math.PI * 2;
          g.beginPath();
          g.arc(cx + Math.cos(a) * 92, cy + Math.sin(a) * 92, 5, 0, Math.PI * 2);
          g.fill();
        }
        // Ring 5: 12 inner holes
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          g.beginPath();
          g.arc(cx + Math.cos(a) * 55, cy + Math.sin(a) * 55, 4.5, 0, Math.PI * 2);
          g.fill();
        }

        g.globalCompositeOperation = 'source-over';
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
        tex.needsUpdate = true;
        return registerShared(tex);
      }

      function createTierAOTexture(upperShape2D, lowerShape2D, halfExtent) {
        const size = 256;
        const cx = 128, cy = 128;
        const s = 128 / halfExtent;
        const c = document.createElement('canvas');
        c.width = c.height = size;
        const g = c.getContext('2d');
        g.clearRect(0, 0, size, size);

        const upperPts = upperShape2D.getSpacedPoints(160);
        // Cast soft blurred silhouette shadow from off-canvas onto the AO map
        g.shadowColor = 'rgba(255,255,255,1)';
        g.shadowBlur = 16;
        g.shadowOffsetX = 2000;
        g.shadowOffsetY = 0;
        g.fillStyle = '#FFFFFF';
        g.beginPath();
        upperPts.forEach((p, idx) => {
          const px = cx + p.x * s - 2000;
          const py = cy - p.y * s;
          if (idx === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        });
        g.closePath();
        g.fill();
        g.fill();

        // Clip strictly to the supporting surface underneath so halos never float in mid-air
        g.shadowBlur = 0;
        g.shadowOffsetX = 0;
        g.shadowColor = 'transparent';
        g.globalCompositeOperation = 'destination-in';
        g.beginPath();
        if (!lowerShape2D) {
          g.arc(cx, cy, 1.90 * s, 0, Math.PI * 2);
        } else {
          const lowerPts = lowerShape2D.getSpacedPoints(160);
          lowerPts.forEach((p, idx) => {
            const px = cx + p.x * 0.97 * s;
            const py = cy - p.y * 0.97 * s;
            if (idx === 0) g.moveTo(px, py);
            else g.lineTo(px, py);
          });
          g.closePath();
        }
        g.fill();
        g.globalCompositeOperation = 'source-over';

        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.needsUpdate = true;
        return tex;
      }

      function buildRoundedPolygonShape(sides, R, cornerRatio = 0.16, angleOffset = -Math.PI / 2) {
        const s = new THREE.Shape();
        const pts = [];
        for (let i = 0; i < sides; i++) {
          const a = (i / sides) * Math.PI * 2 + angleOffset;
          pts.push(new THREE.Vector2(Math.cos(a) * R, Math.sin(a) * R));
        }
        for (let i = 0; i < sides; i++) {
          const prev = pts[(i + sides - 1) % sides];
          const curr = pts[i];
          const next = pts[(i + 1) % sides];
          const p1 = new THREE.Vector2().lerpVectors(curr, prev, cornerRatio);
          const p2 = new THREE.Vector2().lerpVectors(curr, next, cornerRatio);
          if (i === 0) s.moveTo(p1.x, p1.y);
          else s.lineTo(p1.x, p1.y);
          s.quadraticCurveTo(curr.x, curr.y, p2.x, p2.y);
        }
        s.closePath();
        return s;
      }

      function angDist(a, b) {
        return Math.atan2(Math.sin(a - b), Math.cos(a - b));
      }

      function buildRoundedPointsShape(pts, cornerRatio = 0.20) {
        const s = new THREE.Shape();
        for (let i = 0; i < pts.length; i++) {
          const prev = pts[(i + pts.length - 1) % pts.length];
          const curr = pts[i];
          const next = pts[(i + 1) % pts.length];
          const p1 = new THREE.Vector2().lerpVectors(curr, prev, cornerRatio);
          const p2 = new THREE.Vector2().lerpVectors(curr, next, cornerRatio);
          if (i === 0) s.moveTo(p1.x, p1.y);
          else s.lineTo(p1.x, p1.y);
          s.quadraticCurveTo(curr.x, curr.y, p2.x, p2.y);
        }
        s.closePath();
        return s;
      }

      function buildPolarShape(segs, radiusFn, offsetX = 0, offsetY = 0) {
        const s = new THREE.Shape();
        for (let i = 0; i < segs; i++) {
          const a = (i / segs) * Math.PI * 2;
          const r = radiusFn(a);
          const x = Math.cos(a) * r + offsetX;
          const y = Math.sin(a) * r + offsetY;
          if (i === 0) s.moveTo(x, y);
          else s.lineTo(x, y);
        }
        s.closePath();
        return s;
      }

      // Accurate outlines (unit radius, +y = back) shared by 3D, 2D and icons
      function outlinePts(id) {
        const out = [];
        if (id === 'crescent') {
          const t0 = Math.atan2(0.9, 0.6326), p0 = Math.atan2(0.9, 0.0126);
          for (let i = 0; i <= 90; i++) { const a = t0 + (2 * Math.PI - 2 * t0) * i / 90; out.push([1.1 * Math.cos(a) + 0.23, 1.1 * Math.sin(a)]); }
          for (let i = 1; i < 60; i++) { const a = (2 * Math.PI - p0) - (2 * Math.PI - 2 * p0) * i / 60; out.push([0.62 + 0.9 * Math.cos(a) + 0.23, 0.9 * Math.sin(a)]); }
          return out;
        }
        // union of circles [x, y, r]
        if (id === 'rectangle') return [[-1.14, -0.76], [1.14, -0.76], [1.14, 0.76], [-1.14, 0.76]];
        if (id === 'octagon') return Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + i * Math.PI / 4; return [1.06 * Math.cos(a), 1.06 * Math.sin(a)]; });
        const ears = [];
        if (id === 'rabbit') [-1, 1].forEach((d) => { for (let j = 0; j <= 8; j++) { const q = 0.60 + j * 0.05, a = Math.PI / 2 + d * 0.38; ears.push([q * Math.cos(a), q * Math.sin(a), 0.21]); } });
        const c = id === 'rabbit' ? [[0, -0.12, 0.74], ...ears] : id === 'bear'
          ? [[0, -0.07, 0.73], [-0.58, 0.56, 0.34], [0.58, 0.56, 0.34]]
          : [[-0.66, -0.12, 0.50], [0.66, -0.12, 0.50], [0, -0.14, 0.62], [-0.30, 0.30, 0.52], [0.40, 0.24, 0.46]];
        for (let i = 0; i < 220; i++) {
          const a = i / 220 * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a);
          let far = 0;
          c.forEach(([x, y, r]) => {
            const b = dx * x + dy * y, d = b * b - (x * x + y * y - r * r);
            if (d >= 0) far = Math.max(far, b + Math.sqrt(d));
          });
          out.push([dx * far, dy * far]);
        }
        return out;
      }

      function shapeIcon(id) {
        const path = (dy) => 'M' + outlinePts(id).map(([x, y]) => (32 + x * 21).toFixed(1) + ',' + (27 - y * 16 + dy).toFixed(1)).join('L') + 'Z';
        let h = '<svg class="option-svg" viewBox="0 0 64 64">';
        h += `<path d="${path(11)}" fill="#C9AE84" stroke="#8C6D46" stroke-width="3"/>`;
        for (let d = 10; d > 0; d -= 1) h += `<path d="${path(d)}" fill="#C9AE84"/>`;
        return h + `<path d="${path(0)}" fill="#F0DFC2" stroke="#8C6D46" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
      }
      [['rectangle', 'Persegi Panjang', 'Rectangle'], ['octagon', 'Segi Delapan', 'Octagon'], ['rabbit', 'Kelinci', 'Rabbit']]
        .forEach(([id, i, e]) => SHAPES.push({ id, label: { id: i, en: e } }));
      SHAPES.forEach((s) => { if (['cloud', 'crescent', 'bear', 'rectangle', 'octagon', 'rabbit'].includes(s.id)) s.svg = shapeIcon(s.id); });
      const SHAPE_ORDER = ['round', 'oval', 'triangle', 'square', 'rectangle', 'diamond', 'pentagon', 'hex', 'octagon',
        'star', 'flower', 'clover', 'cloud', 'heart', 'crescent', 'crown', 'bear', 'rabbit'];
      SHAPES.sort((a, b) => SHAPE_ORDER.indexOf(a.id) - SHAPE_ORDER.indexOf(b.id));

      // x-offset of the solid part of a tier (the crescent's centre is empty)
      function solidX(shapeId, R) { return shapeId === 'crescent' ? -0.46 * R : 0; }
      function topStackX() {
        return solidX(state.tiers[0].shape, TIER_RADII[0]) + solidX(state.tiers[1].shape, TIER_RADII[1]) + solidX(state.tiers[2].shape, TIER_RADII[2]);
      }
      // Toppings on the crescent follow its curved midline
      function toppingPts(shape2D, shapeId, R, n) {
        if (shapeId !== 'crescent') return shape2D.getSpacedPoints(n);
        return Array.from({ length: n }, (_, i) => {
          const a = 1.35 + (2 * Math.PI - 2.7) * (i + 0.5) / n;
          return new THREE.Vector2((0.48 + 0.94 * Math.cos(a)) * R, 0.94 * Math.sin(a) * R);
        });
      }

      // Procedural crumb, mottling and browned crust, injected into the standard shader
      function bakeShader(mat, depth, crust) {
        mat.onBeforeCompile = (sh) => {
          sh.uniforms.uDepth = { value: depth };
          sh.uniforms.uCrust = { value: crust };
          sh.vertexShader = 'varying vec3 vObj;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;');
          sh.fragmentShader = `varying vec3 vObj; uniform float uDepth; uniform float uCrust;
            float h3(vec3 p){ return fract(sin(dot(p, vec3(17.1, 113.5, 61.7))) * 43758.5453); }
            float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
              return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x), mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x), f.y),
                         mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x), mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x), f.y), f.z); }
          ` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
            float big = vn(vObj * 4.0), fine = vn(vObj * 26.0);
            diffuseColor.rgb *= 0.84 + 0.20 * big + 0.14 * fine;
            diffuseColor.rgb *= 1.0 - 0.28 * smoothstep(0.66, 0.82, vn(vObj * 17.0));
            float edge = abs(clamp(vObj.y / uDepth, 0.0, 1.0) - 0.5) * 2.0;
            float brown = smoothstep(0.55, 1.0, edge + (big - 0.5) * 0.35) * uCrust;
            diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.72, 0.50, 0.32), brown);`);
        };
        return mat;
      }

      // Star-nozzle piped swirl
      function swirlGeo(k) {
        const h = 0.17 * k, geo = new THREE.ConeGeometry(0.105 * k, h, 40, 10);
        const p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i), z = p.getZ(i), t = Math.min(1, Math.max(0, p.getY(i) / h + 0.5));
          const a = Math.atan2(z, x) + t * 2.8;
          const m = (1 + 0.2 * Math.cos(8 * a)) / Math.sqrt(Math.max(1 - t, 0.12));
          p.setX(i, x * m); p.setZ(i, z * m);
        }
        geo.computeVertexNormals();
        return geo;
      }

      // Studio-style reflections generated in code (no image files)
      function makeEnvironment() {
        const env = new THREE.Scene();
        env.background = new THREE.Color(0x6e5a46);
        [[0, 9, 0, 10, 0xfff4e0], [-9, 3, 2, 6, 0xcfe0ff], [7, 4, 7, 4, 0xffffff]].forEach(([x, y, z, size, color]) => {
          const m = new THREE.Mesh(new THREE.SphereGeometry(size / 2, 16, 12), new THREE.MeshBasicMaterial({ color }));
          m.position.set(x, y, z);
          env.add(m);
        });
        const pm = new THREE.PMREMGenerator(renderer);
        const tex = pm.fromScene(env, 0.04).texture;
        pm.dispose();
        return tex;
      }

      function createWoodTexture() {
        const c = document.createElement('canvas');
        c.width = c.height = 512;
        const g = c.getContext('2d'), rng = texRand(555);
        g.fillStyle = '#a8744a'; g.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 260; i++) {
          const y = rng() * 512, amp = 2 + rng() * 6, ph = rng() * 6;
          g.strokeStyle = rng() < 0.6 ? 'rgba(85,45,20,0.22)' : 'rgba(225,180,125,0.18)';
          g.lineWidth = 0.5 + rng() * 2.5;
          g.beginPath();
          for (let x = 0; x <= 512; x += 16) g.lineTo(x, y + Math.sin(x / 90 + ph) * amp);
          g.stroke();
        }
        g.fillStyle = 'rgba(60,30,12,0.45)';
        for (let y = 128; y < 512; y += 128) g.fillRect(0, y, 512, 3);
        return finishTex(c, 1, 1, true);
      }

      // Points of a shape with their outward normals
      function rimSamples(shape, n) {
        const pts = shape.getSpacedPoints(n).slice(0, n);
        let area = 0;
        pts.forEach((a, i) => { const b = pts[(i + 1) % n]; area += a.x * b.y - b.x * a.y; });
        const dir = area >= 0 ? 1 : -1;
        return pts.map((p, i) => {
          const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
          const nx = (b.y - a.y) * dir, ny = -(b.x - a.x) * dir, l = Math.hypot(nx, ny) || 1;
          return { x: p.x, y: p.y, nx: nx / l, ny: ny / l };
        });
      }

      function insetShape(shape, d) {
        return new THREE.Shape(rimSamples(shape, 160).map((p) => new THREE.Vector2(p.x - p.nx * d, p.y - p.ny * d)));
      }

      // One continuous skirt of frosting with rounded drips
      function dripGeo(shape, topY, bev, k, seed) {
        const N = 420, V = 14, rim = rimSamples(shape, N), per = shape.getLength();
        const count = Math.max(6, Math.round(per / 0.27));
        const drips = Array.from({ length: count }, (_, i) => ({
          c: (i + 0.2 + seededRand(seed + i) * 0.6) / count * per,
          w: (0.042 + seededRand(seed + i + 40) * 0.028) * k,
          len: (0.09 + seededRand(seed + i + 80) * 0.19) * k
        }));
        const pos = [], uv = [], idx = [];
        rim.forEach((p, i) => {
          const at = i / N * per;
          let len = 0.05 * k, bulb = 0;
          drips.forEach((d) => {
            let dist = Math.abs(at - d.c);
            dist = Math.min(dist, per - dist);
            len = Math.max(len, 0.05 * k + 0.035 * Math.exp(-Math.pow(dist / (d.w * 1.8), 2)));
            if (dist < d.w) {
              const round = Math.sqrt(d.w * d.w - dist * dist);
              len = Math.max(len, d.len - d.w + round);
              bulb = Math.max(bulb, round / d.w);
            }
          });
          for (let j = 0; j <= V; j++) {
            const v = j / V;
            let out = bev + 0.012 + 0.012 * v + 0.022 * bulb * Math.pow(Math.sin(Math.PI * Math.min(1, v * 1.08)), 2) * v;
            if (j === 0) out = -0.04;
            if (j === V) out = bev - 0.006;
            pos.push(p.x + p.nx * out, topY + (j === 0 ? 0.03 : 0.028 - (j - 1) / (V - 1) * len), -(p.y + p.ny * out));
            uv.push(at, v * len * 3);
          }
          const a = i * (V + 1), b = ((i + 1) % N) * (V + 1);
          for (let j = 0; j < V; j++) idx.push(a + j, a + j + 1, b + j, b + j, a + j + 1, b + j + 1);
        });
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        geo.setIndex(idx);
        geo.computeVertexNormals();
        return geo;
      }

      // Camera-facing candle flame: blue base, white-yellow body, orange flickering tip
      function makeFlame(k, phase) {
        const geo = new THREE.PlaneGeometry(0.26 * k, 0.46 * k, 1, 1);
        geo.translate(0, 0.19 * k, 0);
        const mat = new THREE.ShaderMaterial({
          transparent: true, depthWrite: false,
          uniforms: { uTime: { value: 0 }, uPhase: { value: phase } },
          vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
          fragmentShader: `varying vec2 vUv; uniform float uTime; uniform float uPhase;
            void main(){
              float t = uTime * 9.0 + uPhase, y = (vUv.y - 0.06) / 0.88;
              float x = (vUv.x - 0.5) * 2.0 + (sin(t + y * 6.0) * 0.10 + sin(t * 1.7 + y * 11.0) * 0.05) * y * y;
              float top = 0.92 + 0.06 * sin(t * 1.3), h = clamp(y / top, 0.0, 1.0);
              float w = 0.66 * sqrt(h) * pow(1.0 - h, 0.85) * 1.9;
              float a = smoothstep(w, w * 0.45, abs(x)) * step(0.0, y) * step(y, top);
              vec3 col = mix(vec3(1.0, 0.96, 0.72), vec3(1.0, 0.62, 0.10), smoothstep(0.3, 0.75, h + abs(x) * 0.5));
              col = mix(col, vec3(0.93, 0.28, 0.04), smoothstep(0.72, 1.0, h));
              col = mix(col, vec3(0.20, 0.38, 1.0), smoothstep(0.22, 0.02, h));
              float core = 1.0 - smoothstep(0.08, 0.2, length(vec2(x * 1.3, h - 0.2)));
              col = mix(col, vec3(0.55, 0.25, 0.10), core * 0.6);
              gl_FragColor = vec4(col, a * (1.0 - 0.45 * smoothstep(0.7, 1.0, h)));
            }`
        });
        const m = new THREE.Mesh(geo, mat);
        m.renderOrder = 6;
        return m;
      }

      function buildShape2D(shapeId, R) {
        if (shapeId === 'rectangle' || shapeId === 'octagon') {
          return buildRoundedPointsShape(outlinePts(shapeId).map(([x, y]) => new THREE.Vector2(x * R, y * R)), 0.12);
        }
        if (['cloud', 'crescent', 'bear', 'rabbit'].includes(shapeId)) {
          return new THREE.Shape(outlinePts(shapeId).map(([x, y]) => new THREE.Vector2(x * R, y * R)));
        }
        const s = new THREE.Shape();
        if (shapeId === 'round') {
          s.absarc(0, 0, R, 0, Math.PI * 2, false);
        } else if (shapeId === 'square') {
          const half = R * 0.86;
          const cr = R * 0.18;
          s.moveTo(-half + cr, -half);
          s.lineTo(half - cr, -half);
          s.quadraticCurveTo(half, -half, half, -half + cr);
          s.lineTo(half, half - cr);
          s.quadraticCurveTo(half, half, half - cr, half);
          s.lineTo(-half + cr, half);
          s.quadraticCurveTo(-half, half, -half, half - cr);
          s.lineTo(-half, -half + cr);
          s.quadraticCurveTo(-half, -half, -half + cr, -half);
          s.closePath();
        } else if (shapeId === 'pentagon') {
          return buildRoundedPolygonShape(5, R * 1.05, 0.16, Math.PI / 2);
        } else if (shapeId === 'hex') {
          return buildRoundedPolygonShape(6, R * 1.03, 0.15, -Math.PI / 6);
        } else if (shapeId === 'star') {
          const pts = [];
          const spikes = 5;
          for (let i = 0; i < spikes * 2; i++) {
            const rad = i % 2 === 0 ? R * 1.14 : R * 0.56;
            const a = (i * Math.PI) / spikes - Math.PI / 2;
            pts.push(new THREE.Vector2(Math.cos(a) * rad, Math.sin(a) * rad));
          }
          return buildRoundedPointsShape(pts, 0.22);
        } else if (shapeId === 'heart') {
          const segs = 64;
          for (let i = 0; i < segs; i++) {
            const t = (i / segs) * Math.PI * 2;
            const x = (16 * Math.pow(Math.sin(t), 3)) / 15.2 * R * 1.05;
            const y = (13 * Math.cos(t) - 4.8 * Math.cos(2 * t) - 1.8 * Math.cos(3 * t) - 0.8 * Math.cos(4 * t)) / 15.2 * R * 1.05 + R * 0.08;
            if (i === 0) s.moveTo(x, y);
            else s.lineTo(x, y);
          }
          s.closePath();
        } else if (shapeId === 'flower') {
          return buildPolarShape(96, (a) => R * (0.86 + 0.22 * Math.cos(6 * a)));
        } else if (shapeId === 'diamond') {
          return buildRoundedPointsShape([
            new THREE.Vector2(0, 1.12 * R),
            new THREE.Vector2(0.88 * R, 0),
            new THREE.Vector2(0, -1.12 * R),
            new THREE.Vector2(-0.88 * R, 0)
          ], 0.20);
        } else if (shapeId === 'clover') {
          return buildPolarShape(80, (a) => R * (0.82 + 0.24 * Math.cos(4 * a - Math.PI)));
        } else if (shapeId === 'triangle') {
          return buildRoundedPolygonShape(3, R * 1.14, 0.22, Math.PI / 2);
        } else if (shapeId === 'oval') {
          const segs = 64;
          for (let i = 0; i < segs; i++) {
            const a = (i / segs) * Math.PI * 2;
            const x = Math.cos(a) * R * 1.14;
            const y = Math.sin(a) * R * 0.80;
            if (i === 0) s.moveTo(x, y);
            else s.lineTo(x, y);
          }
          s.closePath();
        } else if (shapeId === 'crown') {
          return buildRoundedPointsShape([
            new THREE.Vector2(-0.82 * R, -0.78 * R),
            new THREE.Vector2(0.82 * R, -0.78 * R),
            new THREE.Vector2(1.02 * R, 0.56 * R),
            new THREE.Vector2(0.46 * R, 0.18 * R),
            new THREE.Vector2(0, 1.02 * R),
            new THREE.Vector2(-0.46 * R, 0.18 * R),
            new THREE.Vector2(-1.02 * R, 0.56 * R)
          ], 0.20);
        }
        return s;
      }

      function getStrawberryLatheGeo() {
        if (strawberryLatheGeo) return strawberryLatheGeo;
        const pts = [
          new THREE.Vector2(0.0, 0.0),
          new THREE.Vector2(0.032, 0.012),
          new THREE.Vector2(0.068, 0.048),
          new THREE.Vector2(0.102, 0.105),
          new THREE.Vector2(0.122, 0.165),
          new THREE.Vector2(0.118, 0.215),
          new THREE.Vector2(0.082, 0.246),
          new THREE.Vector2(0.0, 0.252)
        ];
        strawberryLatheGeo = new THREE.LatheGeometry(pts, 18);
        return strawberryLatheGeo;
      }

      function createToppingMesh(toppingId, seed = 1, tierIdx = 0) {
        const g = new THREE.Group();
        const std = (color, roughness, extra) => new THREE.MeshPhysicalMaterial(Object.assign({ color, roughness }, extra));
        const put = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
        if (toppingId === 'raspberry') {
          const mat = std('#B8204A', 0.3, { clearcoat: 0.5 }), bead = new THREE.SphereGeometry(0.036, 8, 8);
          [[0.03, 0.075, 9], [0.085, 0.08, 9], [0.14, 0.058, 7], [0.17, 0.02, 3]].forEach(([y, r, n]) => {
            for (let i = 0; i < n; i++) put(bead, mat, Math.cos(i / n * 6.283) * r, y, Math.sin(i / n * 6.283) * r);
          });
        } else if (toppingId === 'kiwi' || toppingId === 'orange') {
          const kiwi = toppingId === 'kiwi', wheel = new THREE.Group();
          const disc = (r, h, color) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), std(color, 0.2, { clearcoat: 0.8 })); m.castShadow = true; wheel.add(m); return m; };
          disc(0.14, 0.04, kiwi ? '#6E5028' : '#E8780C'); disc(0.125, 0.044, kiwi ? '#86A82F' : '#FFE0AE');
          if (kiwi) { disc(0.045, 0.048, '#EEF2CE'); } else { disc(0.108, 0.046, '#F59A20'); }
          for (let i = 0; i < (kiwi ? 10 : 8); i++) {
            const a = i / (kiwi ? 10 : 8) * 6.283;
            const d = new THREE.Mesh(new THREE.BoxGeometry(kiwi ? 0.016 : 0.11, 0.052, 0.009), std(kiwi ? '#1E1A10' : '#FFE0AE', 0.4));
            d.position.set(Math.cos(a) * (kiwi ? 0.07 : 0.055), 0, Math.sin(a) * (kiwi ? 0.07 : 0.055));
            d.rotation.y = -a; wheel.add(d);
          }
          wheel.rotation.x = 0.85; wheel.position.y = 0.1; g.add(wheel);
        } else if (toppingId === 'mango') {
          const mat = std('#F7A81B', 0.22, { clearcoat: 0.8 }), cube = new THREE.BoxGeometry(0.11, 0.1, 0.11);
          put(cube, mat, -0.045, 0.05, 0).rotation.y = 0.5;
          put(cube, mat, 0.07, 0.048, 0.035).rotation.y = -0.3;
          put(cube, mat, 0.01, 0.14, 0.01).rotation.set(0.2, 0.9, 0.15);
        } else if (toppingId === 'truffle') {
          put(new THREE.SphereGeometry(0.11, 20, 16), std('#4A2818', 0.3, { clearcoat: 0.6 }), 0, 0.1, 0);
          [-0.4, 0.4].forEach((t) => { put(new THREE.TorusGeometry(0.098, 0.008, 6, 24), std('#9A6A4A', 0.35), 0, 0.14, t * 0.08).rotation.set(1.5708 + t, 0, 0); });
        } else if (toppingId === 'almond') {
          const nut = put(new THREE.SphereGeometry(0.1, 16, 12), std('#B9804C', 0.6, { bumpMap: fillingRippleTex, bumpScale: 0.01 }), 0, 0.075, 0);
          nut.scale.set(0.72, 0.45, 1.45);
          nut.rotation.set(-0.35, seededRand(seed * 7) * 6.283, 0);
        } else if (toppingId === 'strawberry') {
          const berryMat = new THREE.MeshStandardMaterial({
            color: '#C41E22',
            roughness: 0.18,
            metalness: 0.08,
            side: THREE.DoubleSide
          });
          const berry = new THREE.Mesh(getStrawberryLatheGeo(), berryMat);
          berry.castShadow = true;
          g.add(berry);

          const seedGeo = new THREE.SphereGeometry(0.011, 6, 5);
          const seedMat = new THREE.MeshStandardMaterial({ color: '#E8C65A', roughness: 0.35 });
          [
            { y: 0.175, r: 0.121, n: 7, offset: 0 },
            { y: 0.105, r: 0.101, n: 6, offset: 0.45 },
            { y: 0.048, r: 0.067, n: 4, offset: 0.2 }
          ].forEach((ring) => {
            for (let i = 0; i < ring.n; i++) {
              const a = (i / ring.n) * Math.PI * 2 + ring.offset;
              const seedMesh = new THREE.Mesh(seedGeo, seedMat);
              seedMesh.position.set(Math.cos(a) * ring.r, ring.y, Math.sin(a) * ring.r);
              g.add(seedMesh);
            }
          });

          const leafMat = new THREE.MeshStandardMaterial({ color: '#1B8A3D', roughness: 0.42, side: THREE.DoubleSide });
          const leafGeo = new THREE.ConeGeometry(0.036, 0.10, 5);
          for (let i = 0; i < 5; i++) {
            const a = (i / 5) * Math.PI * 2;
            const leaf = new THREE.Mesh(leafGeo, leafMat);
            leaf.position.set(Math.cos(a) * 0.055, 0.248, Math.sin(a) * 0.055);
            leaf.rotation.z = -Math.cos(a) * 1.15;
            leaf.rotation.x = Math.sin(a) * 1.15;
            g.add(leaf);
          }
          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.016, 0.055, 6), leafMat);
          stem.position.y = 0.275;
          g.add(stem);

          g.rotation.z = (seededRand(seed * 3.1) - 0.5) * 0.32;
          g.rotation.x = (seededRand(seed * 5.7) - 0.5) * 0.32;
        } else if (toppingId === 'blueberry') {
          const b = new THREE.Mesh(
            new THREE.SphereGeometry(0.105, 14, 12),
            new THREE.MeshStandardMaterial({ color: '#3C4670', roughness: 0.22, metalness: 0.12 })
          );
          b.scale.set(1, 0.88, 1);
          b.position.y = 0.09;
          b.castShadow = true;
          const crown = new THREE.Mesh(
            new THREE.CylinderGeometry(0.036, 0.046, 0.025, 5),
            new THREE.MeshStandardMaterial({ color: '#17115C', roughness: 0.5 })
          );
          crown.position.y = 0.18;
          g.add(b, crown);
        } else if (toppingId === 'cherry') {
          const c = new THREE.Mesh(
            new THREE.SphereGeometry(0.11, 14, 12),
            new THREE.MeshStandardMaterial({ color: '#9B0F22', roughness: 0.14, metalness: 0.12 })
          );
          c.position.y = 0.11;
          c.castShadow = true;
          const stem = new THREE.Mesh(
            new THREE.CylinderGeometry(0.015, 0.015, 0.18, 6),
            new THREE.MeshStandardMaterial({ color: '#5B7A2A', roughness: 0.55 })
          );
          stem.position.set(0.03, 0.23, 0);
          stem.rotation.z = -0.3;
          g.add(c, stem);
        } else if (toppingId === 'macaron') {
          const colors = ['#FF5C8A', '#FFBE0B', '#70C11C', '#8338EC'];
          const col = colors[Math.floor(seededRand(seed * 2.3) * colors.length) % colors.length];
          const shellMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.34 });
          const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.06, 16), shellMat);
          bot.position.y = 0.03;
          const mid = new THREE.Mesh(
            new THREE.CylinderGeometry(0.135, 0.135, 0.045, 16),
            new THREE.MeshStandardMaterial({ color: '#FFF8EB', roughness: 0.32 })
          );
          mid.position.y = 0.08;
          const top = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.06, 16), shellMat);
          top.position.y = 0.13;
          bot.castShadow = top.castShadow = true;
          g.add(bot, mid, top);
        } else if (toppingId === 'chocochip') {
          const chip = new THREE.Mesh(
            new THREE.ConeGeometry(0.105, 0.165, 12),
            new THREE.MeshStandardMaterial({ color: '#3D2114', roughness: 0.22, metalness: 0.12 })
          );
          chip.position.y = 0.082;
          chip.castShadow = true;
          g.add(chip);
        } else if (toppingId === 'sprinkles') {
          const cols = ['#FF3864', '#FFBE0B', '#00BBF9', '#00E699', '#9B5DE5'];
          for (let k = 0; k < 3; k++) {
            const ks = seed * 11 + k * 7;
            const sp = new THREE.Mesh(
              new THREE.CylinderGeometry(0.03, 0.03, 0.17, 8),
              new THREE.MeshStandardMaterial({ color: cols[(seed + k) % cols.length], roughness: 0.28 })
            );
            sp.rotation.z = Math.PI / 2;
            sp.rotation.y = seededRand(ks) * Math.PI;
            sp.position.set((seededRand(ks + 1.3) - 0.5) * 0.13, 0.04, (seededRand(ks + 2.9) - 0.5) * 0.13);
            g.add(sp);
          }
        } else if (toppingId === 'oreo') {
          const oreoWrap = new THREE.Group();
          const cocoaMat = new THREE.MeshStandardMaterial({ color: '#241A16', roughness: 0.72, metalness: 0.02 });
          const creamMat = new THREE.MeshStandardMaterial({ color: '#FFF8EB', roughness: 0.38 });
          const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.038, 18), cocoaMat);
          bot.position.y = -0.044;
          const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.136, 0.136, 0.048, 18), creamMat);
          const top = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.038, 18), cocoaMat);
          top.position.y = 0.044;
          const rim = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.011, 6, 16), new THREE.MeshStandardMaterial({ color: '#3E2F29', roughness: 0.68 }));
          rim.rotation.x = Math.PI / 2;
          rim.position.y = 0.064;
          bot.castShadow = top.castShadow = true;
          oreoWrap.add(bot, mid, top, rim);
          oreoWrap.rotation.x = 0.65;
          oreoWrap.rotation.z = (seededRand(seed * 4.3) - 0.5) * 0.35;
          oreoWrap.position.y = 0.12;
          g.add(oreoWrap);
        } else if (toppingId === 'donut') {
          const glazes = ['#FF6B9D', '#70C11C', '#48CAE4', '#6E381B'];
          const glazeCol = glazes[Math.floor(seededRand(seed * 3.7) * glazes.length) % glazes.length];
          const dough = new THREE.Mesh(
            new THREE.TorusGeometry(0.105, 0.052, 10, 18),
            new THREE.MeshStandardMaterial({ color: '#C8893F', roughness: 0.62 })
          );
          dough.rotation.x = Math.PI / 2;
          dough.position.y = 0.052;
          dough.castShadow = true;
          const icing = new THREE.Mesh(
            new THREE.TorusGeometry(0.105, 0.044, 10, 18),
            new THREE.MeshStandardMaterial({ color: glazeCol, roughness: 0.22, metalness: 0.06 })
          );
          icing.rotation.x = Math.PI / 2;
          icing.position.y = 0.072;
          g.add(dough, icing);
          const spCols = ['#FFBE0B', '#00BBF9', '#FFFFFF', '#FF3864'];
          for (let k = 0; k < 4; k++) {
            const a = (k / 4) * Math.PI * 2 + seededRand(seed + k) * 0.6;
            const sp = new THREE.Mesh(
              new THREE.CylinderGeometry(0.011, 0.011, 0.042, 6),
              new THREE.MeshStandardMaterial({ color: spCols[(seed + k) % spCols.length], roughness: 0.3 })
            );
            sp.rotation.z = Math.PI / 2;
            sp.rotation.y = a + 0.5;
            sp.position.set(Math.cos(a) * 0.105, 0.114, Math.sin(a) * 0.105);
            g.add(sp);
          }
        } else if (toppingId === 'marshmallow') {
          const mCols = ['#FFF8F4', '#FFD6E0'];
          for (let k = 0; k < 2; k++) {
            const mWrap = new THREE.Group();
            const mat = new THREE.MeshStandardMaterial({ color: mCols[(seed + k) % mCols.length], roughness: 0.68 });
            const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.11, 14), mat);
            const capT = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 8), mat);
            capT.scale.set(1, 0.35, 1);
            capT.position.y = 0.055;
            const capB = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 8), mat);
            capB.scale.set(1, 0.35, 1);
            capB.position.y = -0.055;
            cyl.castShadow = true;
            mWrap.add(cyl, capT, capB);
            mWrap.position.set(k === 0 ? -0.055 : 0.058, 0.078, k === 0 ? 0.018 : -0.018);
            mWrap.rotation.z = k === 0 ? 0.22 : -0.24;
            mWrap.rotation.x = (seededRand(seed * 5 + k) - 0.5) * 0.28;
            g.add(mWrap);
          }
        } else if (toppingId === 'wafer') {
          const dipCols = ['#4A230F', '#FF5C8A'];
          const biscuitMat = new THREE.MeshStandardMaterial({ color: '#E3AA6B', roughness: 0.58 });
          for (let k = 0; k < 2; k++) {
            const stick = new THREE.Group();
            const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 10), biscuitMat);
            lower.position.y = 0.08;
            const upper = new THREE.Mesh(
              new THREE.CylinderGeometry(0.029, 0.028, 0.18, 10),
              new THREE.MeshStandardMaterial({ color: dipCols[(seed + k) % 2], roughness: 0.28 })
            );
            upper.position.y = 0.23;
            lower.castShadow = upper.castShadow = true;
            stick.add(lower, upper);
            stick.position.set(k === 0 ? -0.03 : 0.03, 0, k === 0 ? 0.01 : -0.01);
            stick.rotation.z = k === 0 ? 0.26 : -0.22;
            stick.rotation.x = k === 0 ? 0.12 : -0.10;
            g.add(stick);
          }
        } else if (toppingId === 'starcandy') {
          const sCols = ['#FFBE0B', '#FF70A6', '#72EFDD', '#C77DFF'];
          const sCol = sCols[Math.floor(seededRand(seed * 6.1) * sCols.length) % sCols.length];
          const sShape = new THREE.Shape();
          for (let i = 0; i < 10; i++) {
            const r = i % 2 === 0 ? 0.118 : 0.056;
            const a = (i * Math.PI) / 5 + Math.PI / 2;
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r;
            if (i === 0) sShape.moveTo(px, py);
            else sShape.lineTo(px, py);
          }
          sShape.closePath();
          const sGeo = new THREE.ExtrudeGeometry(sShape, { depth: 0.042, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.012, bevelThickness: 0.012 });
          sGeo.center();
          const sMesh = new THREE.Mesh(sGeo, new THREE.MeshStandardMaterial({ color: sCol, roughness: 0.22, metalness: 0.08 }));
          sMesh.position.y = 0.115;
          sMesh.rotation.x = -0.35;
          sMesh.rotation.y = (seededRand(seed * 3.3) - 0.5) * 0.6;
          sMesh.castShadow = true;
          g.add(sMesh);
        } else if (toppingId === 'gummy') {
          const gCols = ['#FF4D6D', '#FF9F1C', '#2EC4B6', '#8338EC'];
          const gCol = gCols[Math.floor(seededRand(seed * 2.9) * gCols.length) % gCols.length];
          const gMat = new THREE.MeshStandardMaterial({ color: gCol, roughness: 0.18, metalness: 0.06, transparent: true, opacity: 0.94 });
          const body = new THREE.Mesh(new THREE.SphereGeometry(0.086, 12, 10), gMat);
          body.scale.set(0.92, 1.08, 0.80);
          body.position.y = 0.09;
          body.castShadow = true;
          const head = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), gMat);
          head.position.set(0, 0.20, 0.005);
          head.castShadow = true;
          const earGeo = new THREE.SphereGeometry(0.028, 8, 8);
          const earL = new THREE.Mesh(earGeo, gMat);
          earL.position.set(-0.052, 0.258, 0);
          const earR = new THREE.Mesh(earGeo, gMat);
          earR.position.set(0.052, 0.258, 0);
          const snout = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), gMat);
          snout.position.set(0, 0.188, 0.062);
          const pawGeo = new THREE.SphereGeometry(0.026, 8, 8);
          const pFL = new THREE.Mesh(pawGeo, gMat); pFL.position.set(-0.062, 0.125, 0.048);
          const pFR = new THREE.Mesh(pawGeo, gMat); pFR.position.set(0.062, 0.125, 0.048);
          const pBL = new THREE.Mesh(pawGeo, gMat); pBL.position.set(-0.048, 0.028, 0.048);
          const pBR = new THREE.Mesh(pawGeo, gMat); pBR.position.set(0.048, 0.028, 0.048);
          g.add(body, head, earL, earR, snout, pFL, pFR, pBL, pBR);
        }
        const tierScale = tierIdx === 0 ? 1.45 : (tierIdx === 1 ? 1.25 : 1.02);
        g.scale.setScalar(tierScale);
        const mats = new Set();
        g.traverse((o) => { if (o.material) mats.add(o.material); });
        mats.forEach((m) => { m.color.convertSRGBToLinear(); m.envMapIntensity = 0.45; m.toneMapped = false; });
        g.userData.topping = true;
        mats.forEach((m) => { m.userData.linear = true; });
        return g;
      }

      function initCakeEngine() {
        const canvas = document.getElementById('cakeCanvas');
        const stage = document.getElementById('stageWrap');
        if (!canvas || !stage) return;

        if (!window.__THREE_LOAD_FAILED && typeof THREE !== 'undefined') {
          try {
            scene = new THREE.Scene();
            camera = new THREE.OrthographicCamera(-4, 4, 4, -4, -50, 100);
            camera.position.set(10, 9.5, 10);
            camera.lookAt(0, currentLookY, 0);

            renderer = new THREE.WebGLRenderer({
              canvas,
              antialias: true,
              alpha: true,
              preserveDrawingBuffer: true
            });

            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            renderer.shadowMap.enabled = true;
            renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            renderer.outputEncoding = THREE.sRGBEncoding;
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = 1.08;
            scene.environment = makeEnvironment();

            const hemi = new THREE.HemisphereLight(0xFFF6E8, 0x8A6A48, 0.42);
            scene.add(hemi);

            const dirLight = new THREE.DirectionalLight(0xFFE2BC, 1.25);
            dirLight.position.set(6, 12, 8);
            dirLight.castShadow = true;
            const bigShadow = Math.min(window.innerWidth, window.innerHeight * 1.6) >= 900;
            const shadowSize = bigShadow ? 2048 : 1024;
            dirLight.shadow.mapSize.width = shadowSize;
            dirLight.shadow.mapSize.height = shadowSize;
            dirLight.shadow.camera.near = 2;
            dirLight.shadow.camera.far = 28;
            const d = 4.6;
            dirLight.shadow.camera.left = -d;
            dirLight.shadow.camera.right = d;
            dirLight.shadow.camera.top = d;
            dirLight.shadow.camera.bottom = -d;
            dirLight.shadow.bias = -0.0004;
            dirLight.shadow.normalBias = 0.015;
            dirLight.shadow.radius = 3;
            scene.add(dirLight);

            const rimLight = new THREE.DirectionalLight(0xDDEBFF, 0.5);
            rimLight.position.set(-8, 6, -6);
            scene.add(rimLight);

            const shadowPlane = new THREE.Mesh(
              new THREE.PlaneGeometry(14, 14),
              new THREE.ShadowMaterial({ opacity: 0.15 })
            );
            if (shadowPlane.material.color) shadowPlane.material.color.set(0x5A3A1E);
            shadowPlane.rotation.x = -Math.PI / 2;
            shadowPlane.position.y = -0.62;
            shadowPlane.receiveShadow = true;
            scene.add(shadowPlane);

            const spongeTextures = createSpongeTextures();
            spongeBumpTex = spongeTextures.bump;
            spongeColorTex = spongeTextures.color;
            frostingBumpTex = createFrostingBumpTexture();
            pipingRidgeTex = createPipingRidgeTexture();
            fillingRippleTex = createFillingRippleTexture();
            standMarbleTex = createStandMarbleTexture();
            aoBlobTex = createAOBlobTexture();
            doilyTex = createDoilyTexture();

            const table = new THREE.Mesh(
              new THREE.CircleGeometry(2.55, 72),
              new THREE.MeshStandardMaterial({ map: createWoodTexture(), roughness: 0.55 })
            );
            table.rotation.x = -Math.PI / 2;
            table.position.y = -0.63;
            table.receiveShadow = true;
            scene.add(table);

            // Soft ground contact AO directly beneath the cake stand pedestal
            const standGroundAO = new THREE.Mesh(
              new THREE.PlaneGeometry(3.4, 3.4),
              new THREE.MeshBasicMaterial({
                map: aoBlobTex,
                color: 0x4A2E18,
                transparent: true,
                opacity: 0.28,
                depthWrite: false
              })
            );
            standGroundAO.rotation.x = -Math.PI / 2;
            standGroundAO.position.y = -0.615;
            scene.add(standGroundAO);

            const lathePts = [
              new THREE.Vector2(0.0, -0.62),
              new THREE.Vector2(0.95, -0.62),
              new THREE.Vector2(0.98, -0.56),
              new THREE.Vector2(0.84, -0.50),
              new THREE.Vector2(0.42, -0.38),
              new THREE.Vector2(0.38, -0.22),
              new THREE.Vector2(0.62, -0.14),
              new THREE.Vector2(1.98, -0.10),
              new THREE.Vector2(2.10, -0.02),
              new THREE.Vector2(2.07, 0.03),
              new THREE.Vector2(1.96, 0.0),
              new THREE.Vector2(0.0, 0.0)
            ];
            const standMesh = new THREE.Mesh(
              new THREE.LatheGeometry(lathePts, 56),
              new THREE.MeshStandardMaterial({
                color: 0xFFFDF9,
                map: standMarbleTex,
                roughness: 0.22,
                metalness: 0.06,
                side: THREE.DoubleSide
              })
            );
            standMesh.castShadow = true;
            standMesh.receiveShadow = true;
            scene.add(standMesh);

            // Alpha-masked scalloped lace paper doily resting flat inside the stand rim
            const doilyMesh = new THREE.Mesh(
              new THREE.CircleGeometry(1.92, 64),
              new THREE.MeshStandardMaterial({
                map: doilyTex,
                color: 0xFFFFFF,
                roughness: 0.85,
                metalness: 0.0,
                alphaTest: 0.5,
                side: THREE.DoubleSide
              })
            );
            doilyMesh.rotation.x = -Math.PI / 2;
            doilyMesh.position.y = 0.003;
            doilyMesh.receiveShadow = true;
            doilyMesh.castShadow = false;
            scene.add(doilyMesh);

            cakeRoot = new THREE.Group();
            scene.add(cakeRoot);

            renderMode = 'three';
            rebuildCake();
            updateCameraForViewport();
            currentLookY = targetLookY;
            currentFrustumH = targetFrustumH;
            camera.lookAt(0, currentLookY, 0);
            const initW = stage.clientWidth > 0 ? stage.clientWidth : 320;
            const initH = stage.clientHeight > 0 ? stage.clientHeight : 140;
            applyOrthoFrustum(initW, initH, currentFrustumH);
            renderer.render(scene, camera);

            canvas.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
            }, false);
            canvas.addEventListener('webglcontextrestored', () => {
              if (renderer && scene && camera) {
                lastCanvasW = 0;
                lastCanvasH = 0;
                updateCameraForViewport();
                renderer.render(scene, camera);
              }
            }, false);

            if (typeof ResizeObserver !== 'undefined') {
              const ro = new ResizeObserver(() => updateCameraForViewport());
              ro.observe(stage);
            }
            startAnimationLoop();
            return;
          } catch (err) {
            console.warn('Three.js init fallback to 2D canvas:', err);
          }
        }

        // Seamless high-DPI 2D isometric canvas fallback
        try {
          ctx2d = canvas.getContext('2d');
          renderMode = '2d';
          updateCameraForViewport();
          if (typeof ResizeObserver !== 'undefined') {
            const ro = new ResizeObserver(() => updateCameraForViewport());
            ro.observe(stage);
          }
          startAnimationLoop();
        } catch (err) {
          console.error('Canvas init failed:', err);
        }
      }

      function getActiveTierIndex() {
        if (state.completed) return -1;
        const stepObj = steps[state.step];
        return stepObj ? stepObj.tier : 0;
      }

      function computeCameraTargets(aspect) {
        const activeTier = getActiveTierIndex();
        const stepObj = state.completed ? null : steps[state.step];
        if (state.completed || activeTier === -1) {
          // Maximize full 3-tier cake + candles with headroom below #childBadge
          targetLookY = 1.42;
          const minNeededW = 4.65;
          const minNeededH = 4.8;
          targetFrustumH = Math.max(minNeededH, minNeededW / Math.max(aspect, 0.45));
          return;
        }
        const widthFactor = aspect < 1.0 ? (1.0 / Math.max(aspect, 0.55)) * 0.92 : 1.0;
        if (stepObj && stepObj.type === 'spellName') {
          targetLookY = 0.48;
          targetFrustumH = 3.85 * widthFactor;
          return;
        }
        if (stepObj && stepObj.type === 'age') {
          targetLookY = 2.38;
          targetFrustumH = 2.75 * widthFactor;
          return;
        }
        // Dynamic active-tier focus: Tier 1, Tier 2, and Tier 3 each fill the preview equally large
        const tierBaseY = [0, TIER_HEIGHTS[0], TIER_HEIGHTS[0] + TIER_HEIGHTS[1]][activeTier];
        const tierCenterY = tierBaseY + TIER_HEIGHTS[activeTier] * 0.52;
        const baseFrustum = [3.9, 3.0, 2.35][activeTier];

        targetLookY = tierCenterY;
        targetFrustumH = baseFrustum * widthFactor;
      }

      function applyOrthoFrustum(w, h, frustumH) {
        if (!camera) return;
        const aspect = w / h;
        const frustumW = frustumH * aspect;
        camera.left = -frustumW / 2;
        camera.right = frustumW / 2;
        camera.top = frustumH / 2;
        camera.bottom = -frustumH / 2;
        camera.updateProjectionMatrix();
      }

      function updateCameraForViewport() {
        const stage = document.getElementById('stageWrap');
        const canvas = document.getElementById('cakeCanvas');
        if (!stage || !canvas) return;
        const w = stage.clientWidth > 0 ? stage.clientWidth : 320;
        const h = stage.clientHeight > 0 ? stage.clientHeight : 140;

        if (renderMode === 'three' && renderer && camera) {
          if (w !== lastCanvasW || h !== lastCanvasH) {
            renderer.setSize(w, h, false);
            lastCanvasW = w;
            lastCanvasH = h;
          }
          computeCameraTargets(w / h);
          applyOrthoFrustum(w, h, currentFrustumH);
        } else if (renderMode === '2d' && ctx2d) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          if (w !== lastCanvasW || h !== lastCanvasH) {
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
            ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
            lastCanvasW = w;
            lastCanvasH = h;
          }
        }
      }

      function clearGroup(group) {
        const disposedGeos = new Set();
        const disposedMats = new Set();
        const disposedTexs = new Set();
        const texSlots = ['map', 'bumpMap', 'roughnessMap', 'alphaMap', 'normalMap'];
        group.traverse((obj) => {
          if (obj.geometry && obj.geometry !== strawberryLatheGeo && !disposedGeos.has(obj.geometry)) {
            disposedGeos.add(obj.geometry);
            obj.geometry.dispose();
          }
          if (obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => {
              if (m && !disposedMats.has(m)) {
                disposedMats.add(m);
                texSlots.forEach((slot) => {
                  const tex = m[slot];
                  if (tex && !SHARED_TEXTURES.has(tex) && !disposedTexs.has(tex)) {
                    disposedTexs.add(tex);
                    tex.dispose();
                  }
                });
                m.dispose();
              }
            });
          }
        });
        while (group.children.length > 0) group.remove(group.children[0]);
      }

      function createLetterTexture(char, color, border, ink) {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 256;
        const g = c.getContext('2d');

        // Soft rounded fondant plaque with creamy-white icing outer trim
        const rRect = (x, y, w, h, r) => {
          g.beginPath();
          g.moveTo(x + r, y);
          g.arcTo(x + w, y, x + w, y + h, r);
          g.arcTo(x + w, y + h, x, y + h, r);
          g.arcTo(x, y + h, x, y, r);
          g.arcTo(x, y, x + w, y, r);
          g.closePath();
        };

        g.fillStyle = '#FFFDF9';
        g.fillRect(0, 0, 256, 256);

        rRect(16, 16, 224, 224, 48);
        g.fillStyle = color;
        g.fill();
        g.lineWidth = 14;
        g.strokeStyle = border;
        g.stroke();

        // Subtle top gloss highlight
        g.save();
        rRect(28, 26, 200, 92, 36);
        g.fillStyle = 'rgba(255, 255, 255, 0.34)';
        g.fill();
        g.restore();

        // Bold crisp centered letter
        g.fillStyle = ink;
        g.font = '900 156px "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(char, 128, 138);

        const tex = new THREE.CanvasTexture(c);
        if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
        tex.needsUpdate = true;
        return tex;
      }

      function buildTier0NameDecor(shape2D, bevSize) {
        if (!state.nameDecor || state.nameDecor.length === 0) return;

        const densePts = shape2D.getSpacedPoints(180);
        densePts.pop(); // drop closing duplicate
        const nPts = densePts.length;
        if (nPts < 3) return;

        // Ensure strictly CCW traversal in 2D shape space so outside view reads LEFT -> RIGHT
        let area2 = 0;
        for (let i = 0; i < nPts; i++) {
          const a = densePts[i];
          const b = densePts[(i + 1) % nPts];
          area2 += a.x * b.y - b.x * a.y;
        }
        if (area2 < 0) densePts.reverse();

        // Build cumulative arc-length table
        const cumLen = [0];
        for (let i = 0; i < nPts; i++) {
          const a = densePts[i];
          const b = densePts[(i + 1) % nPts];
          cumLen.push(cumLen[i] + Math.hypot(b.x - a.x, b.y - a.y));
        }
        const totalPerim = cumLen[nPts] || 1;

        const sampleAtS = (rawS) => {
          const s = ((rawS % totalPerim) + totalPerim) % totalPerim;
          let lo = 0, hi = nPts;
          while (lo < hi - 1) {
            const mid = (lo + hi) >> 1;
            if (cumLen[mid] <= s) lo = mid;
            else hi = mid;
          }
          const segLen = cumLen[lo + 1] - cumLen[lo] || 1;
          const alpha = (s - cumLen[lo]) / segLen;
          const a = densePts[lo];
          const b = densePts[(lo + 1) % nPts];
          return { x: a.x + (b.x - a.x) * alpha, y: a.y + (b.y - a.y) * alpha };
        };

        // Locate front-most point (min y in 2D shape space -> max z in 3D space)
        let frontIdx = 0;
        let minY = Infinity;
        for (let i = 0; i < nPts; i++) {
          if (densePts[i].y < minY) {
            minY = densePts[i].y;
            frontIdx = i;
          }
        }
        const centerS = cumLen[frontIdx];

        const targetList = state.nameTarget.length ? state.nameTarget : state.nameDecor;
        const slotPositions = [];
        let cursor = 0;
        for (let i = 0; i < targetList.length; i++) {
          slotPositions.push(cursor);
          cursor += 1.0 + (targetList[i].spaceAfter && i < targetList.length - 1 ? 0.45 : 0);
        }
        const totalUnits = Math.max(1, cursor);

        const unitStep = Math.max(0.24, Math.min(0.44, (totalPerim * 0.84) / totalUnits));
        const tileW = Math.min(0.36, unitStep * 0.84);
        const tileH = Math.min(0.40, tileW * 1.12);
        const tileD = 0.048;
        const startS = centerS - ((totalUnits - 1) * unitStep) / 2;

        const decorGroup = new THREE.Group();
        const plaqueGeo = new THREE.BoxGeometry(tileW, tileH, tileD);

        for (let i = 0; i < state.nameDecor.length; i++) {
          const item = state.nameDecor[i];
          const posUnit = slotPositions[i] !== undefined ? slotPositions[i] : i;
          const s = startS + posUnit * unitStep;
          const p = sampleAtS(s);
          const pPrev = sampleAtS(s - 0.14);
          const pNext = sampleAtS(s + 0.14);
          const tx = pNext.x - pPrev.x;
          const ty = pNext.y - pPrev.y;
          // For CCW 2D curve, outward 2D normal is (ty, -tx)
          let nx2d = ty;
          let ny2d = -tx;
          const nLen = Math.hypot(nx2d, ny2d) || 1;
          nx2d /= nLen;
          ny2d /= nLen;
          // Map 2D (x, y) to 3D (x, -y)
          const nx3d = nx2d;
          const nz3d = -ny2d;

          const outDist = bevSize + 0.020 + tileD / 2;
          const x = p.x + nx3d * outDist;
          const z = -p.y + nz3d * outDist;

          const sideMat = new THREE.MeshStandardMaterial({
            color: item.border,
            roughness: 0.42,
            metalness: 0.02
          });
          const frontMat = new THREE.MeshStandardMaterial({
            map: createLetterTexture(item.char, item.color, item.border, item.ink),
            roughness: 0.30,
            metalness: 0.02
          });
          const mats = [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat];
          const plaque = new THREE.Mesh(plaqueGeo, mats);
          plaque.position.set(x, 0.30, z);
          plaque.rotation.y = Math.atan2(nx3d, nz3d);
          plaque.castShadow = true;
          plaque.receiveShadow = true;
          decorGroup.add(plaque);

          lastPlacedLetterAngle = Math.atan2(x, z);
        }
        cakeRoot.add(decorGroup);
      }

      let anims = [];
      let lastSigs = null;
      const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      function bounce(x) {
        const n = 7.5625;
        if (x < 1 / 2.75) return n * x * x;
        if (x < 2 / 2.75) return n * (x -= 1.5 / 2.75) * x + 0.75;
        if (x < 2.5 / 2.75) return n * (x -= 2.25 / 2.75) * x + 0.9375;
        return n * (x -= 2.625 / 2.75) * x + 0.984375;
      }
      function addAnim(delay, dur, fn) {
        fn(0);
        anims.push({ start: performance.now() + delay, dur, fn });
      }
      function runAnims(now) {
        anims = anims.filter((a) => {
          const p = Math.min(1, Math.max(0, (now - a.start) / a.dur));
          a.fn(p);
          return p < 1;
        });
      }
      function animateTier(t, children) {
        const tier = state.tiers[t];
        const sig = { base: [tier.shape, tier.flavor, tier.filling].join(), cream: tier.cream, topping: tier.topping };
        const old = lastSigs && lastSigs[t];
        if (lastSigs && !reduceMotion) {
          const drop = (o, delay, height, dur) => {
            const y = o.position.y;
            addAnim(delay, dur, (p) => { o.position.y = y + height * (1 - bounce(p)); });
          };
          if (!old || old.base !== sig.base) {
            children.forEach((o) => drop(o, 0, old ? 0.35 : 1.6, 650));
          } else {
            if (old.cream !== sig.cream) {
              children.filter((o) => o.userData.drip).forEach((o) => {
                const top = o.userData.drip;
                addAnim(0, 1100, (p) => { const k = 0.05 + 0.95 * (1 - Math.pow(1 - p, 3)); o.scale.y = k; o.position.y = top * (1 - k); });
              });
              children.filter((o) => o.userData.rosette).forEach((o, i) => {
                addAnim(i * 25, 280, (p) => o.scale.setScalar(Math.max(0.01, p)));
              });
            }
            if (old.topping !== sig.topping) children.filter((o) => o.userData.topping).forEach((o, i) => drop(o, i * 70, 1.2, 600));
          }
        }
        return sig;
      }

      // Hex colours are sRGB; r128 lights them as linear unless converted
      function linearizeColors(root) {
        const done = new Set();
        root.traverse((o) => {
          [].concat(o.material || []).forEach((m) => {
            if (!m.isMeshStandardMaterial || done.has(m) || m.userData.linear) return;
            done.add(m);
            m.color.convertSRGBToLinear();
            m.emissive.convertSRGBToLinear();
            m.toneMapped = false;
            m.envMapIntensity = Math.min(m.envMapIntensity, 0.6);
          });
        });
      }

      function rebuildCake() {
        if (renderMode !== 'three' || !cakeRoot) return;
        clearGroup(cakeRoot);
        flames = [];
        smokeParticles = [];
        anims = [];
        const sigs = [];

        const aoGeo = new THREE.PlaneGeometry(1, 1);
        aoGeo.rotateX(-Math.PI / 2);
        const aoMat = new THREE.MeshBasicMaterial({
          map: aoBlobTex,
          color: 0x3B2414,
          transparent: true,
          opacity: 0.34,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -4
        });
        const aoMatCandle = new THREE.MeshBasicMaterial({
          map: aoBlobTex,
          color: 0x3B2414,
          transparent: true,
          opacity: 0.40,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -4
        });
        const addAOBlob = (x, y, z, size, isCandle = false) => {
          const m = new THREE.Mesh(aoGeo, isCandle ? aoMatCandle : aoMat);
          m.scale.set(size, 1, size);
          m.position.set(x, y, z);
          m.renderOrder = 2;
          m.castShadow = false;
          m.receiveShadow = false;
          cakeRoot.add(m);
        };

        let currentY = 0.0;
        let prevShape2D = null;
        let prevTopSurfaceY = 0.006;

        for (let t = 0; t < 3; t++) {
          const tier = state.tiers[t];
          if (!tier.unlocked) break;
          const firstChild = cakeRoot.children.length;

          const R = TIER_RADII[t];
          const H = TIER_HEIGHTS[t];
          const shape2D = buildShape2D(tier.shape, R);

          // Shape-aware contact AO halo clipped strictly to supporting stand/tier below
          const halfExtent = t === 0 ? 2.1 : TIER_RADII[t - 1] * 1.2;
          const tierAOTex = createTierAOTexture(shape2D, prevShape2D, halfExtent);
          const tierAOGeo = new THREE.PlaneGeometry(halfExtent * 2, halfExtent * 2);
          tierAOGeo.rotateX(-Math.PI / 2);
          const tierAOMesh = new THREE.Mesh(
            tierAOGeo,
            new THREE.MeshBasicMaterial({
              map: tierAOTex,
              color: 0x3B2414,
              transparent: true,
              opacity: t === 0 ? 0.5 : 0.45,
              depthWrite: false,
              polygonOffset: true,
              polygonOffsetFactor: -1,
              polygonOffsetUnits: -4
            })
          );
          tierAOMesh.position.y = prevTopSurfaceY;
          tierAOMesh.renderOrder = 2;
          tierAOMesh.castShadow = false;
          tierAOMesh.receiveShadow = false;
          cakeRoot.add(tierAOMesh);

          const flavorObj = FLAVORS.find((f) => f.id === tier.flavor);
          const spongeColor = flavorObj ? flavorObj.color : DEFAULT_BEIGE;

          const spongeMat = new THREE.MeshStandardMaterial({
            color: spongeColor,
            map: spongeColorTex,
            roughness: 0.78,
            metalness: 0.02,
            bumpMap: spongeBumpTex,
            bumpScale: 0.045,
            side: THREE.DoubleSide
          });

          // 3-Slab Vertical Tier Architecture (eliminates Heart/Star z-fighting)
          const hBot = H * 0.40;
          const hMid = H * 0.21;
          const hTop = H * 0.39;
          const bevSize = 0.032;
          const bevThick = 0.028;

          const botGeo = new THREE.ExtrudeGeometry(shape2D, {
            depth: hBot - bevThick * 2,
            bevelEnabled: true,
            bevelSegments: 3,
            bevelSize: bevSize,
            bevelThickness: bevThick,
            curveSegments: 36
          });
          botGeo.rotateX(-Math.PI / 2);
          const botMesh = new THREE.Mesh(botGeo, bakeShader(spongeMat.clone(), hBot, 0.85));
          botMesh.position.y = currentY + bevThick;
          botMesh.castShadow = true;
          botMesh.receiveShadow = true;
          cakeRoot.add(botMesh);

          const fillObj = tier.filling ? FILLINGS.find((f) => f.id === tier.filling) : null;
          const addFill = (shape, mat, bevel, order) => {
            const geo = new THREE.ExtrudeGeometry(shape, { depth: hMid - 0.05, bevelEnabled: true, bevelSegments: 5, bevelSize: bevel, bevelThickness: 0.025, curveSegments: 36 });
            geo.rotateX(-Math.PI / 2);
            const m = new THREE.Mesh(geo, mat);
            m.position.y = currentY + hBot + 0.025;
            m.renderOrder = order;
            m.receiveShadow = true;
            m.castShadow = order === 0;
            cakeRoot.add(m);
          };
          if (fillObj) {
            const creamy = /cream|ganache/.test(fillObj.id);
            const tone = (k) => new THREE.Color(fillObj.color).multiplyScalar(k);
            const jelly = (color, opacity) => new THREE.MeshPhysicalMaterial({
              color, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.4,
              emissive: color, emissiveIntensity: 0.12, transparent: true, opacity, depthWrite: false,
              bumpMap: fillingRippleTex, bumpScale: 0.01
            });
            addFill(insetShape(shape2D, 0.15), new THREE.MeshStandardMaterial({ color: tone(creamy ? 0.6 : 0.28), roughness: 0.4 }), bevSize, 0);
            addFill(insetShape(shape2D, 0.07), jelly(tone(creamy ? 0.82 : 0.6), creamy ? 0.75 : 0.62), bevSize, 3);
            addFill(shape2D, jelly(tone(1.1), creamy ? 0.62 : 0.45), bevSize + 0.02, 4);
          } else {
            addFill(shape2D, spongeMat, bevSize, 0);
          }

          const topGeo = new THREE.ExtrudeGeometry(shape2D, {
            depth: hTop - bevThick * 2,
            bevelEnabled: true,
            bevelSegments: 3,
            bevelSize: bevSize,
            bevelThickness: bevThick,
            curveSegments: 36
          });
          topGeo.rotateX(-Math.PI / 2);
          const topMesh = new THREE.Mesh(topGeo, bakeShader(spongeMat.clone(), hTop, 0.85));
          topMesh.position.y = currentY + hBot + hMid + bevThick;
          topMesh.castShadow = true;
          topMesh.receiveShadow = true;
          cakeRoot.add(topMesh);

          const topY = currentY + H;
          const topSurfaceYForAO = topY + (tier.cream ? 0.028 : 0.004);
          const perimeterPts = shape2D.getSpacedPoints(t === 0 ? 34 : (t === 1 ? 26 : 18));

          // Lively 3D piped cream rosettes & perimeter drips aligned via outward normals
          if (tier.cream) {
            const creamObj = CREAMS.find((c) => c.id === tier.cream);
            if (creamObj) {
              const creamScale = t === 0 ? 1.0 : (t === 1 ? 0.88 : 0.76);
              const creamMat = new THREE.MeshStandardMaterial({
                color: creamObj.color,
                roughness: 0.35,
                metalness: 0.03,
                bumpMap: pipingRidgeTex,
                bumpScale: 0.03,
                side: THREE.DoubleSide
              });
              const dripMat = new THREE.MeshPhysicalMaterial({
                clearcoat: 1.0,
                clearcoatRoughness: 0.08,
                envMapIntensity: 1.3,
                color: creamObj.color,
                roughness: 0.24,
                metalness: 0.0,
                bumpMap: frostingBumpTex,
                bumpScale: 0.028,
                side: THREE.DoubleSide
              });

              const capGeo = new THREE.ExtrudeGeometry(shape2D, {
                depth: 0.022,
                bevelEnabled: true,
                bevelSegments: 2,
                bevelSize: bevSize + 0.006,
                bevelThickness: 0.004,
                curveSegments: 36
              });
              capGeo.rotateX(-Math.PI / 2);
              const capMesh = new THREE.Mesh(capGeo, dripMat);
              capMesh.position.y = topY - 0.004;
              capMesh.receiveShadow = true;
              cakeRoot.add(capMesh);
              const skirt = new THREE.Mesh(dripGeo(shape2D, topY, bevSize, creamScale, t * 100 + 7), dripMat);
              skirt.castShadow = true;
              skirt.receiveShadow = true;
              skirt.userData.drip = topY;
              cakeRoot.add(skirt);

              const pipeGeo = swirlGeo(creamScale);
              const nPts = Math.max(1, perimeterPts.length - 1);
              let area2 = 0;
              for (let i = 0; i < nPts; i++) {
                const a = perimeterPts[i];
                const b = perimeterPts[(i + 1) % nPts];
                area2 += a.x * b.y - b.x * a.y;
              }
              const isCCW = area2 >= 0;

              for (let idx = 0; idx < nPts; idx++) {
                const pt = perimeterPts[idx];
                const prev = perimeterPts[(idx - 1 + nPts) % nPts];
                const next = perimeterPts[(idx + 1) % nPts];
                const tx = next.x - prev.x;
                const ty = next.y - prev.y;
                let nx = isCCW ? ty : -ty;
                let ny = isCCW ? -tx : tx;
                const nLen = Math.hypot(nx, ny) || 1;
                nx /= nLen;
                ny /= nLen;

                const ros = new THREE.Mesh(pipeGeo, creamMat);
                ros.userData.rosette = true;
                ros.position.set(pt.x - nx * 0.03 * creamScale, topY + 0.085 * creamScale, -(pt.y - ny * 0.03 * creamScale));
                ros.castShadow = true;
                cakeRoot.add(ros);
              }
            }
          }

          // Sculpted, chunky 3D toppings (~85% concentrated on outer ledge of Tiers 1 & 2)
          if (tier.topping) {
            const aoSize = t === 0 ? 0.34 : (t === 1 ? 0.30 : 0.24);
            if (t < 2) {
              const outerCount = t === 0 ? 16 : 12;
              const outerPts = toppingPts(shape2D, tier.shape, R, outerCount);
              for (let i = 0; i < outerCount; i++) {
                const pt = outerPts[i];
                const radialScale = tier.shape === 'crescent' ? 1 : (i % 2 === 0 ? 0.87 : 0.78);
                const mesh = createToppingMesh(tier.topping, t * 100 + i + 1, t);
                mesh.position.set(pt.x * radialScale, topY + 0.02, -pt.y * radialScale);
                mesh.rotation.y = (i / outerCount) * Math.PI * 2;
                cakeRoot.add(mesh);
                addAOBlob(mesh.position.x, topSurfaceYForAO, mesh.position.z, aoSize);
              }
              const innerCount = t === 0 ? 3 : 2;
              const innerPts = shape2D.getSpacedPoints(innerCount);
              const inner = tier.shape === 'crescent' ? 0 : innerCount;
              for (let i = 0; i < inner; i++) {
                const pt = innerPts[i];
                const mesh = createToppingMesh(tier.topping, t * 100 + 50 + i + 1, t);
                mesh.position.set(pt.x * 0.62, topY + 0.02, -pt.y * 0.62);
                cakeRoot.add(mesh);
                addAOBlob(mesh.position.x, topSurfaceYForAO, mesh.position.z, aoSize);
              }
            } else {
              const outerCount = 10;
              const outerPts = toppingPts(shape2D, tier.shape, R, outerCount);
              for (let i = 0; i < outerCount; i++) {
                const pt = outerPts[i];
                const mesh = createToppingMesh(tier.topping, t * 100 + i + 1, t);
                const k = tier.shape === 'crescent' ? 1 : 0.78;
                mesh.position.set(pt.x * k, topY + 0.02, -pt.y * k);
                mesh.rotation.y = (i / outerCount) * Math.PI * 2;
                cakeRoot.add(mesh);
                addAOBlob(mesh.position.x, topSurfaceYForAO, mesh.position.z, aoSize);
              }
            }
          }

          if (t === 0 && state.nameDecor.length > 0) {
            buildTier0NameDecor(shape2D, bevSize);
          }

          const offX = [0, 1, 2].slice(0, t).reduce((sum, i) => sum + solidX(state.tiers[i].shape, TIER_RADII[i]), 0);
          cakeRoot.children.slice(firstChild).forEach((o) => { o.position.x += offX; });

          sigs[t] = animateTier(t, cakeRoot.children.slice(firstChild));

          prevShape2D = shape2D;
          prevTopSurfaceY = topSurfaceYForAO;
          currentY += H;
        }

        lastSigs = sigs;

        // Dynamic 1–7 Striped Birthday Candles
        const showCandles = (state.completed || steps[state.step]?.type === 'age') && state.candleCount >= 1;
        if (showCandles) {
          const candleGroup = new THREE.Group();
          const { candleR, offsets } = getCandleLayout(state.candleCount || 3);
          const topSurfaceY = TIER_HEIGHTS[0] + TIER_HEIGHTS[1] + TIER_HEIGHTS[2];
          const candleAOY = topSurfaceY + (state.tiers[2]?.cream ? 0.028 : 0.004);
          const candleH = 0.56;
          const fScale = candleR / 0.095;
          candleGroup.position.x = topStackX();
          if (state.candlesLit) {
            const light = new THREE.PointLight(0xFF9A3C, 0.8, 3.2, 2);
            light.position.set(0, topSurfaceY + candleH + 0.3, 0);
            candleGroup.add(light);
          }

          offsets.forEach(([cx, cz], idx) => {
            addAOBlob(cx + topStackX(), candleAOY, cz, candleR * 3.4, true);
            const stick = new THREE.Mesh(
              new THREE.CylinderGeometry(candleR, candleR * 1.03, candleH, 16),
              new THREE.MeshStandardMaterial({ color: CANDLE_COLORS[idx % CANDLE_COLORS.length], roughness: 0.36 })
            );
            stick.position.set(cx, topSurfaceY + candleH / 2, cz);
            stick.castShadow = true;
            candleGroup.add(stick);

            for (let s = 0; s < 3; s++) {
              const stripe = new THREE.Mesh(
                new THREE.TorusGeometry(candleR + 0.003, 0.016 * fScale, 8, 18),
                new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.25 })
              );
              stripe.rotation.x = Math.PI / 2;
              stripe.position.set(cx, topSurfaceY + 0.12 + s * 0.16, cz);
              candleGroup.add(stripe);
            }

            const wick = new THREE.Mesh(
              new THREE.CylinderGeometry(0.012 * fScale, 0.012 * fScale, 0.065, 8),
              new THREE.MeshStandardMaterial({ color: '#2B2118', roughness: 0.9 })
            );
            wick.position.set(cx, topSurfaceY + candleH + 0.032, cz);
            candleGroup.add(wick);

            if (state.candlesLit) {
              const flameGroup = new THREE.Group();
              const flame = makeFlame(fScale, idx * 2.1);
              const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: aoBlobTex, color: 0xFF9A2E, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
              glow.scale.setScalar(0.55 * fScale);
              glow.position.y = 0.09 * fScale;
              flameGroup.add(glow, flame);

              const baseY = topSurfaceY + candleH + 0.04;
              flameGroup.position.set(cx, baseY, cz);
              candleGroup.add(flameGroup);
              flames.push({ mesh: flameGroup, flame, phase: idx * 2.1, baseY });
            }
          });
          cakeRoot.add(candleGroup);
        }
        linearizeColors(cakeRoot);
      }

      function spawnSmokePuffs() {
        const count = Math.max(1, Math.min(7, state.candleCount || 3));
        if (renderMode === 'three' && cakeRoot) {
          const topY = TIER_HEIGHTS[0] + TIER_HEIGHTS[1] + TIER_HEIGHTS[2] + 0.62;
          const { offsets } = getCandleLayout(count);
          offsets.forEach(([cx, cz]) => {
            for (let i = 0; i < 4; i++) {
              const puff = new THREE.Mesh(
                new THREE.SphereGeometry(0.055 + i * 0.016, 8, 8),
                new THREE.MeshBasicMaterial({ color: 0xE8E2D9, transparent: true, opacity: 0.65 })
              );
              puff.position.set(topStackX() + cx + (Math.random() - 0.5) * 0.06, topY + i * 0.07, cz + (Math.random() - 0.5) * 0.06);
              cakeRoot.add(puff);
              smokeParticles.push({ mesh: puff, vy: 0.42 + Math.random() * 0.25, life: 1.0 });
            }
          });
        } else if (renderMode === '2d') {
          const span = Math.min(48, (count - 1) * 12);
          for (let c = 0; c < count; c++) {
            const dx = count === 1 ? 0 : -span / 2 + (c / (count - 1)) * span;
            for (let i = 0; i < 4; i++) {
              smoke2d.push({ dx: dx + (Math.random() - 0.5) * 6, dy: i * 6, life: 1.0, r: 5 + i * 2 });
            }
          }
        }
      }
