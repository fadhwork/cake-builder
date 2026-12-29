'use strict';

// ==================== 2D ISOMETRIC CANVAS FALLBACK ====================
      function get2DShapePoints(shapeId, rx, ry, rot) {
        const pts = [];
        const cosR = Math.cos(rot), sinR = Math.sin(rot);
        const pushRot = (x, y) => {
          const rxp = x * cosR - y * sinR;
          const ryp = x * sinR + y * cosR;
          pts.push([rxp * rx, ryp * ry]);
        };
        if (['cloud', 'crescent', 'bear', 'rabbit', 'rectangle', 'octagon'].includes(shapeId)) {
          outlinePts(shapeId).forEach(([x, y]) => pushRot(x, -y));
        } else if (shapeId === 'round') {
          for (let i = 0; i < 44; i++) {
            const a = (i / 44) * Math.PI * 2;
            pushRot(Math.cos(a), Math.sin(a));
          }
        } else if (shapeId === 'square') {
          const h = 0.86;
          [[-h, -h], [h, -h], [h, h], [-h, h]].forEach(([x, y]) => pushRot(x, y));
        } else if (shapeId === 'pentagon') {
          for (let i = 0; i < 5; i++) {
            const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
            pushRot(Math.cos(a) * 1.05, Math.sin(a) * 1.05);
          }
        } else if (shapeId === 'hex') {
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            pushRot(Math.cos(a) * 1.03, Math.sin(a) * 1.03);
          }
        } else if (shapeId === 'star') {
          for (let i = 0; i < 10; i++) {
            const r = i % 2 === 0 ? 1.14 : 0.56;
            const a = (i * Math.PI) / 5 - Math.PI / 2;
            pushRot(Math.cos(a) * r, Math.sin(a) * r);
          }
        } else if (shapeId === 'heart') {
          for (let i = 0; i < 48; i++) {
            const t = (i / 48) * Math.PI * 2;
            const x = (16 * Math.pow(Math.sin(t), 3)) / 15.2 * 1.05;
            const y = -(13 * Math.cos(t) - 4.8 * Math.cos(2 * t) - 1.8 * Math.cos(3 * t) - 0.8 * Math.cos(4 * t)) / 15.2 * 1.05;
            pushRot(x, y);
          }
        } else if (shapeId === 'flower') {
          for (let i = 0; i < 64; i++) {
            const a = (i / 64) * Math.PI * 2;
            const r = 0.86 + 0.22 * Math.cos(6 * a);
            pushRot(Math.cos(a) * r, -Math.sin(a) * r);
          }
        } else if (shapeId === 'diamond') {
          [[0, -1.12], [0.88, 0], [0, 1.12], [-0.88, 0]].forEach(([x, y]) => pushRot(x, y));
        } else if (shapeId === 'clover') {
          for (let i = 0; i < 56; i++) {
            const a = (i / 56) * Math.PI * 2;
            const r = 0.82 + 0.24 * Math.cos(4 * a - Math.PI);
            pushRot(Math.cos(a) * r, -Math.sin(a) * r);
          }
        } else if (shapeId === 'triangle') {
          for (let i = 0; i < 3; i++) {
            const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
            pushRot(Math.cos(a) * 1.14, Math.sin(a) * 1.14);
          }
        } else if (shapeId === 'oval') {
          for (let i = 0; i < 48; i++) {
            const a = (i / 48) * Math.PI * 2;
            pushRot(Math.cos(a) * 1.14, Math.sin(a) * 0.80);
          }
        } else if (shapeId === 'crown') {
          [[-0.82, 0.78], [0.82, 0.78], [1.02, -0.56], [0.46, -0.18], [0, -1.02], [-0.46, -0.18], [-1.02, -0.56]].forEach(([x, y]) => pushRot(x, y));
        }
        return pts;
      }

      function trace2D(g, pts, cx, cy) {
        g.beginPath();
        pts.forEach(([x, y], i) => {
          if (i === 0) g.moveTo(cx + x, cy + y);
          else g.lineTo(cx + x, cy + y);
        });
        g.closePath();
      }

      function render2DFallback(elapsed, dt) {
        const stage = document.getElementById('stageWrap');
        if (!ctx2d || !stage) return;
        const w = stage.clientWidth > 0 ? stage.clientWidth : 320;
        const h = stage.clientHeight > 0 ? stage.clientHeight : 140;

        const stepObj = state.completed ? null : steps[state.step];
        const safeTier = Math.max(0, getActiveTierIndex());
        let targetZoom = state.completed ? 1.28 : [1.18, 1.56, 2.05][safeTier];
        let targetShift = state.completed ? 0.0 : [0, 0.24, 0.50][safeTier];
        if (stepObj && stepObj.type === 'spellName') {
          targetZoom = 1.24;
          targetShift = 0.0;
        } else if (stepObj && stepObj.type === 'age') {
          targetZoom = 1.85;
          targetShift = 0.56;
        }
        const smooth = 1 - Math.exp(-8 * dt);
        current2DZoom += (targetZoom - current2DZoom) * smooth;
        current2DShiftY += (targetShift - current2DShiftY) * smooth;

        ctx2d.clearRect(0, 0, w, h);
        const cx = w / 2;
        const baseScale = Math.min(w * 0.24, h * (state.completed ? 0.185 : 0.22), 88);
        const scalePx = baseScale * current2DZoom;
        const baseY = h * (state.completed ? 0.82 : 0.78) + scalePx * current2DShiftY * 1.4;

        // Shadow + Porcelain Pedestal Stand
        ctx2d.fillStyle = 'rgba(64, 42, 24, 0.15)';
        ctx2d.beginPath();
        ctx2d.ellipse(cx, baseY + 18, scalePx * 2.05, scalePx * 0.55, 0, 0, Math.PI * 2);
        ctx2d.fill();

        ctx2d.fillStyle = '#EFE9E0';
        ctx2d.beginPath();
        ctx2d.ellipse(cx, baseY + 10, scalePx * 2.0, scalePx * 0.56, 0, 0, Math.PI * 2);
        ctx2d.fill();

        ctx2d.fillStyle = '#FFFDF9';
        ctx2d.beginPath();
        ctx2d.ellipse(cx, baseY + 4, scalePx * 2.0, scalePx * 0.56, 0, 0, Math.PI * 2);
        ctx2d.fill();
        ctx2d.strokeStyle = '#D5C6B2';
        ctx2d.lineWidth = 1.5;
        ctx2d.stroke();

        let currY = baseY;
        for (let t = 0; t < 3; t++) {
          const tier = state.tiers[t];
          if (!tier.unlocked) break;

          const rx = TIER_RADII[t] * scalePx;
          const ry = rx * 0.42;
          const th = TIER_HEIGHTS[t] * scalePx * 0.62;
          const flavor = FLAVORS.find((f) => f.id === tier.flavor);
          const topCol = flavor ? flavor.color : DEFAULT_BEIGE;
          const sideCol = flavor ? flavor.side : DEFAULT_BEIGE_SIDE;
          const filling = FILLINGS.find((f) => f.id === tier.filling);
          const cream = CREAMS.find((c) => c.id === tier.cream);
          const topping = TOPPINGS.find((tp) => tp.id === tier.topping);

          const pts = get2DShapePoints(tier.shape, rx, ry, currentRotY);

          ctx2d.fillStyle = sideCol;
          for (let dy = th; dy >= 0; dy -= 2) {
            trace2D(ctx2d, pts, cx, currY - th + dy);
            ctx2d.fill();
          }

          if (filling) {
            ctx2d.fillStyle = filling.color;
            for (let dy = 6; dy >= 0; dy -= 2) {
              trace2D(ctx2d, pts, cx, currY - th * 0.46 + dy);
              ctx2d.fill();
            }
          }

          const topY = currY - th;
          ctx2d.fillStyle = topCol;
          trace2D(ctx2d, pts, cx, topY);
          ctx2d.fill();

          if (cream && cream.color) {
            ctx2d.strokeStyle = cream.color;
            ctx2d.lineWidth = 5;
            trace2D(ctx2d, pts, cx, topY);
            ctx2d.stroke();
          }

          if (topping && pts.length > 0) {
            const count = t === 0 ? 14 : (t === 1 ? 10 : 8);
            for (let i = 0; i < count; i++) {
              const frac = (i / count) * pts.length;
              const i0 = Math.floor(frac) % pts.length;
              const i1 = (i0 + 1) % pts.length;
              const alpha = frac - Math.floor(frac);
              const px = pts[i0][0] + (pts[i1][0] - pts[i0][0]) * alpha;
              const py = pts[i0][1] + (pts[i1][1] - pts[i0][1]) * alpha;
              const tx = cx + px * 0.78;
              const ty = topY + py * 0.78;
              ctx2d.fillStyle = topping.color;
              ctx2d.beginPath();
              ctx2d.arc(tx, ty, Math.max(4.5, scalePx * 0.11), 0, Math.PI * 2);
              ctx2d.fill();
              ctx2d.fillStyle = topping.highlight;
              ctx2d.beginPath();
              ctx2d.arc(tx - 1.8, ty - 1.8, Math.max(1.8, scalePx * 0.04), 0, Math.PI * 2);
              ctx2d.fill();
            }
          }

          // 2D pastel name badges curved along front lower wall of Tier 0
          if (t === 0 && state.nameDecor.length > 0) {
            const totalSlots = Math.max(state.nameTarget.length, state.nameDecor.length);
            const badgeSize = Math.max(12, Math.min(22, (rx * 1.45) / Math.max(totalSlots, 4)));
            const arcSpan = Math.min(Math.PI * 0.78, totalSlots * 0.24);
            for (let i = 0; i < state.nameDecor.length; i++) {
              const item = state.nameDecor[i];
              const frac = totalSlots === 1 ? 0 : (i / (totalSlots - 1)) - 0.5;
              const ang = Math.PI / 2 - frac * arcSpan;
              const lx = cx + Math.cos(ang) * (rx * 0.94);
              const ly = (currY - th * 0.30) + Math.sin(ang) * (ry * 0.92);
              const half = badgeSize / 2;
              ctx2d.fillStyle = item.color;
              ctx2d.strokeStyle = item.border;
              ctx2d.lineWidth = 2;
              ctx2d.beginPath();
              ctx2d.roundRect
                ? ctx2d.roundRect(lx - half, ly - half, badgeSize, badgeSize, 4)
                : ctx2d.rect(lx - half, ly - half, badgeSize, badgeSize);
              ctx2d.fill();
              ctx2d.stroke();
              ctx2d.fillStyle = item.ink;
              ctx2d.font = `900 ${Math.round(badgeSize * 0.68)}px Inter, system-ui, sans-serif`;
              ctx2d.textAlign = 'center';
              ctx2d.textBaseline = 'middle';
              ctx2d.fillText(item.char, lx, ly + 0.5);
            }
          }

          currY -= th;
        }

        const showCandles2D = (state.completed || (stepObj && stepObj.type === 'age')) && state.candleCount >= 1;
        if (showCandles2D) {
          const count = Math.max(1, Math.min(7, state.candleCount || 3));
          const span = Math.min(54, (count - 1) * 12);
          for (let idx = 0; idx < count; idx++) {
            const dx = count === 1 ? 0 : -span / 2 + (idx / (count - 1)) * span;
            const x = cx + dx;
            const y = currY - 2;
            const cw = count >= 6 ? 6 : 8;
            ctx2d.fillStyle = CANDLE_COLORS[idx % CANDLE_COLORS.length];
            ctx2d.fillRect(x - cw / 2, y - 28, cw, 28);
            ctx2d.fillStyle = '#FFFFFF';
            ctx2d.fillRect(x - cw / 2, y - 22, cw, 2.5);
            ctx2d.fillRect(x - cw / 2, y - 13, cw, 2.5);
            if (state.candlesLit) {
              const flick = Math.sin(elapsed * 14 + idx * 2) * 1.6;
              ctx2d.fillStyle = '#FF9F1C';
              ctx2d.beginPath();
              ctx2d.ellipse(x, y - 36 + flick, cw * 0.56, 8, 0, 0, Math.PI * 2);
              ctx2d.fill();
              ctx2d.fillStyle = '#FFF8D6';
              ctx2d.beginPath();
              ctx2d.arc(x, y - 34 + flick, cw * 0.28, 0, Math.PI * 2);
              ctx2d.fill();
            }
          }

          for (let i = smoke2d.length - 1; i >= 0; i--) {
            const p = smoke2d[i];
            p.dy += dt * 36;
            p.life -= dt * 0.9;
            if (p.life <= 0) {
              smoke2d.splice(i, 1);
              continue;
            }
            ctx2d.fillStyle = `rgba(220, 212, 200, ${p.life * 0.65})`;
            ctx2d.beginPath();
            ctx2d.arc(cx + p.dx, currY - 32 - p.dy, p.r, 0, Math.PI * 2);
            ctx2d.fill();
          }
        }
      }

      let lastFrameTime = performance.now();
      function startAnimationLoop() {
        function tick(now) {
          requestAnimationFrame(tick);
          const dt = Math.min(Math.max((now - lastFrameTime) / 1000, 0), 0.05);
          lastFrameTime = now;
          if (!state.started) return;
          const elapsed = now / 1000;
          const smooth = 1 - Math.exp(-8 * dt);

          const isSpellStep = !state.completed && steps[state.step]?.type === 'spellName';
          if (!isDragging && !isSpellStep) targetRotY += dt * 0.22;
          currentRotY += (targetRotY - currentRotY) * smooth;

          if (renderMode === 'three' && renderer && scene && camera) {
            const stage = document.getElementById('stageWrap');
            const sw = (stage && stage.clientWidth > 0) ? stage.clientWidth : 320;
            const sh = (stage && stage.clientHeight > 0) ? stage.clientHeight : 140;
            if (cakeRoot) cakeRoot.rotation.y = currentRotY;

            let cameraDirty = false;
            if (Math.abs(currentLookY - targetLookY) > 0.002) {
              currentLookY += (targetLookY - currentLookY) * smooth;
              camera.lookAt(0, currentLookY, 0);
            }
            if (Math.abs(currentFrustumH - targetFrustumH) > 0.003) {
              currentFrustumH += (targetFrustumH - currentFrustumH) * smooth;
              cameraDirty = true;
            }
            if (cameraDirty) applyOrthoFrustum(sw, sh, currentFrustumH);

            runAnims(now);
            const blow = Math.max(0, Math.min(1, micBlowLevel || 0));
            flames.forEach((f) => {
              f.flame.material.uniforms.uTime.value = elapsed;
              f.flame.quaternion.copy(cakeRoot.quaternion).invert().multiply(camera.quaternion);
              f.mesh.scale.set(1 + blow * 0.25, Math.max(0.28, 1 - blow * 0.62), 1);
              f.mesh.rotation.z = blow > 0.01 ? (0.35 * blow + Math.sin(elapsed * 34 + f.phase) * 0.22 * blow) : 0;
              f.mesh.children[0].material.opacity = (0.45 + Math.sin(elapsed * 11 + f.phase) * 0.08) * (1 - blow * 0.45);
            });
            for (let i = smokeParticles.length - 1; i >= 0; i--) {
              const p = smokeParticles[i];
              p.mesh.position.y += p.vy * dt;
              p.mesh.scale.multiplyScalar(1 + dt * 0.9);
              p.life -= dt * 0.85;
              p.mesh.material.opacity = Math.max(0, p.life * 0.65);
              if (p.life <= 0) {
                if (p.mesh.geometry) p.mesh.geometry.dispose();
                if (p.mesh.material) p.mesh.material.dispose();
                cakeRoot.remove(p.mesh);
                smokeParticles.splice(i, 1);
              }
            }
            renderer.render(scene, camera);
          } else if (renderMode === '2d') {
            render2DFallback(elapsed, dt);
          }
        }
        requestAnimationFrame(tick);
      }
