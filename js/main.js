'use strict';

// ==================== EVENT BINDINGS & ZERO-CRASH BOOT ====================
      function bindUIEvents() {
        // Start / Setup screen controls
        const startNameInput = document.getElementById('startNameInput');
        if (startNameInput) startNameInput.value = ['Teman', 'Friend'].includes(state.childName) ? '' : state.childName;

        document.getElementById('startLangBtn').onclick = () => {
          state.lang = state.lang === 'id' ? 'en' : 'id';
          savePrefs();
          playPop();
          render();
        };

        document.getElementById('startSoundBtn').onclick = () => {
          state.sound = !state.sound;
          savePrefs();
          if (state.sound) playPop();
          render();
        };

        document.querySelectorAll('#startRangePins .range-pin').forEach((btn) => {
          btn.onclick = () => {
            const val = btn.dataset.range;
            if (state.activeRanges.includes(val)) {
              if (state.activeRanges.length > 1) {
                state.activeRanges = state.activeRanges.filter((r) => r !== val);
              }
            } else {
              state.activeRanges = [...state.activeRanges, val];
            }
            savePrefs();
            playPop();
            render();
          };
        });

        document.querySelectorAll('#startDiffPins .range-pin').forEach((btn) => {
          btn.onclick = () => {
            state.difficulty = Number(btn.dataset.diff);
            state.quizDeck = [];
            state.lastQuizMode = '';
            savePrefs();
            playPop();
            render();
          };
        });

        function startGame() {
          const entered = startNameInput ? startNameInput.value.trim().slice(0, 24) : '';
          state.childName = entered || (state.lang === 'en' ? 'Friend' : 'Teman');
          if (startNameInput) startNameInput.value = ['Teman', 'Friend'].includes(state.childName) ? '' : state.childName;
          if (!state.activeRanges.length) state.activeRanges = ['6-10'];
          if (!state.activeCategories.length) state.activeCategories = [...VALID_CATEGORIES];
          state.started = true;
          state.quiz = null;
          state.quizDeck = [];
          state.lastQuizMode = '';
          state.selectedAnswer = null;
          state.quizWrong = false;
          state.litItems.clear();
          savePrefs();
          ensureAudio();
          playConfirm();
          render();
          updateCameraForViewport();
          rebuildCake();
          requestAnimationFrame(() => updateCameraForViewport());
        }

        document.getElementById('startPlayBtn').onclick = startGame;
        document.getElementById('startGalleryBtn').onclick = openGallery;
        if (startNameInput) {
          startNameInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              startGame();
            }
          });
        }

        document.getElementById('backBtn').onclick = () => {
          stopMic();
          clearQuizOverlay();
          if (state.completed) {
            state.completed = false;
            state.candlesLit = true;
            state.step = steps.length - 1;
            state.quiz = null;
            state.selectedAnswer = null;
            state.quizWrong = false;
            state.litItems.clear();
            smoke2d = [];
            smokeParticles = [];
            rebuildCake();
            render();
            return;
          }
          if (state.step > 0) {
            const leavingType = steps[state.step]?.type;
            state.quiz = null;
            state.selectedAnswer = null;
            state.quizWrong = false;
            state.litItems.clear();
            state.step--;
            const enteringType = steps[state.step]?.type;
            const currentTier = steps[state.step].tier;
            let needRebuild = leavingType === 'age' || enteringType === 'spellName';
            for (let t = currentTier + 1; t < state.tiers.length; t++) {
              const tier = state.tiers[t];
              const isUntouched = tier.flavor === null && tier.filling === null && tier.cream === null && tier.topping === null;
              if (tier.unlocked && isUntouched) {
                tier.unlocked = false;
                needRebuild = true;
              }
            }
            if (needRebuild) rebuildCake();
            render();
          }
        };

        document.getElementById('skipBtn').onclick = () => {
          skipQuizStep();
        };

        document.getElementById('langBtn').onclick = () => {
          state.lang = state.lang === 'id' ? 'en' : 'id';
          savePrefs();
          render();
        };

        document.getElementById('soundBtn').onclick = () => {
          state.sound = !state.sound;
          savePrefs();
          render();
        };

        const fsBtn = document.getElementById('fsBtn');
        const fsSupported = Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled);
        if (!fsSupported) {
          fsBtn.style.display = 'none';
        } else {
          fsBtn.onclick = () => {
            const docEl = document.documentElement;
            const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
            if (!fsEl) {
              const req = docEl.requestFullscreen || docEl.webkitRequestFullscreen;
              if (req) Promise.resolve(req.call(docEl)).catch(() => {});
            } else {
              const exit = document.exitFullscreen || document.webkitExitFullscreen;
              if (exit) Promise.resolve(exit.call(document)).catch(() => {});
            }
          };
        }

        document.getElementById('photoBtn').onclick = () => {
          const src = document.getElementById('cakeCanvas');
          if (!src || src.width === 0 || src.height === 0) return;
          if (renderMode === 'three' && renderer && scene && camera) {
            renderer.render(scene, camera);
          }

          const out = document.createElement('canvas');
          out.width = 1080;
          out.height = 860;
          const g = out.getContext('2d');

          const grad = g.createLinearGradient(0, 0, 0, out.height);
          grad.addColorStop(0, '#faf4e8');
          grad.addColorStop(1, '#e7d7c0');
          g.fillStyle = grad;
          g.fillRect(0, 0, out.width, out.height);

          for (let x = 36; x < out.width; x += 84) {
            for (let y = 36; y < out.height; y += 84) {
              g.fillStyle = 'rgba(184, 93, 59, 0.08)';
              g.beginPath();
              g.arc(x, y, 4, 0, Math.PI * 2);
              g.fill();
              g.fillStyle = 'rgba(58, 117, 82, 0.07)';
              g.beginPath();
              g.arc(x + 42, y + 42, 3.5, 0, Math.PI * 2);
              g.fill();
            }
          }

          const maxW = out.width - 60;
          const maxH = 700;
          const scale = Math.min(maxW / src.width, maxH / src.height);
          const targetW = src.width * scale;
          const targetH = src.height * scale;
          g.drawImage(src, (out.width - targetW) / 2, 120 + (maxH - targetH) / 2, targetW, targetH);

          const bannerText = state.completed
            ? (state.lang === 'id' ? `Kue Buatan ${state.childName} — Berhasil Menyelesaikan Soal!` : `${state.childName}'s Cake — Completed All Challenges!`)
            : (state.lang === 'id' ? `Kue Buatan ${state.childName}` : `${state.childName}'s Cake`);

          g.fillStyle = 'rgba(255, 250, 242, 0.96)';
          g.strokeStyle = '#dccab4';
          g.lineWidth = 3;
          const bx = 140, by = 32, bw = 800, bh = 68, br = 34;
          g.beginPath();
          g.moveTo(bx + br, by);
          g.arcTo(bx + bw, by, bx + bw, by + bh, br);
          g.arcTo(bx + bw, by + bh, bx, by + bh, br);
          g.arcTo(bx, by + bh, bx, by, br);
          g.arcTo(bx, by, bx + bw, by, br);
          g.closePath();
          g.fill();
          g.stroke();

          g.fillStyle = '#2b2118';
          g.font = '800 28px Inter, system-ui, sans-serif';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText(bannerText, out.width / 2, by + bh / 2, bw - 48);

          const link = document.createElement('a');
          link.download = `kue-${state.childName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'kue'}.png`;
          link.href = out.toDataURL('image/png');
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          playConfirm();
        };

        // Parent Settings Modal
        const modal = document.getElementById('settingsModal');
        const childNameInput = document.getElementById('childNameInput');
        let draftRanges = [...state.activeRanges];
        let draftDifficulty = state.difficulty;
        let draftCategories = [...state.activeCategories];

        function syncPinUI() {
          document.querySelectorAll('#rangePins .range-pin').forEach((btn) => {
            const selected = draftRanges.includes(btn.dataset.range);
            btn.classList.toggle('selected', selected);
            btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
          });
          document.querySelectorAll('#diffPins .range-pin').forEach((btn) => {
            const selected = Number(btn.dataset.diff) === draftDifficulty;
            btn.classList.toggle('selected', selected);
            btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
          });
          document.querySelectorAll('#catPins .range-pin').forEach((btn) => {
            const selected = draftCategories.includes(btn.dataset.cat);
            btn.classList.toggle('selected', selected);
            btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
          });
        }

        function saveSettings() {
          clearQuizOverlay();
          const prevName = state.childName;
          const nextName = childNameInput.value.trim().slice(0, 24) || (state.lang === 'en' ? 'Friend' : 'Teman');
          state.childName = nextName;
          state.activeRanges = draftRanges.length ? [...draftRanges] : ['6-10'];
          state.difficulty = VALID_DIFFICULTIES.includes(draftDifficulty) ? draftDifficulty : 0;
          state.activeCategories = draftCategories.length ? [...draftCategories] : [...VALID_CATEGORIES];
          state.quiz = null;
          state.quizDeck = [];
          state.lastQuizMode = '';
          state.selectedAnswer = null;
          state.quizWrong = false;
          state.litItems.clear();

          if (nextName !== prevName) {
            const curType = steps[state.step]?.type;
            const spellCompleted = state.nameTarget.length > 0 && state.nameDecor.length >= state.nameTarget.length;
            if (state.completed || curType === 'age' || spellCompleted) {
              initSpellingStep(true);
              autoCompleteSpelling();
            } else {
              state.spellNameSource = '';
              state.nameTarget = [];
              state.spellTiles = [];
              state.nameDecor = [];
              state.spellShowHint = false;
              rebuildCake();
            }
          }

          savePrefs();
          modal.classList.remove('open');
          render();
        }

        document.querySelectorAll('#rangePins .range-pin').forEach((btn) => {
          btn.onclick = () => {
            const val = btn.dataset.range;
            if (draftRanges.includes(val)) {
              if (draftRanges.length > 1) draftRanges = draftRanges.filter((r) => r !== val);
            } else {
              draftRanges.push(val);
            }
            playPop();
            syncPinUI();
          };
        });

        document.querySelectorAll('#diffPins .range-pin').forEach((btn) => {
          btn.onclick = () => {
            draftDifficulty = Number(btn.dataset.diff);
            playPop();
            syncPinUI();
          };
        });

        document.querySelectorAll('#catPins .range-pin').forEach((btn) => {
          btn.onclick = () => {
            const val = btn.dataset.cat;
            if (draftCategories.includes(val)) {
              if (draftCategories.length > 1) draftCategories = draftCategories.filter((c) => c !== val);
            } else {
              draftCategories.push(val);
            }
            playPop();
            syncPinUI();
          };
        });

        document.getElementById('settingsBtn').onclick = () => {
          childNameInput.value = state.childName;
          draftRanges = [...state.activeRanges];
          draftDifficulty = state.difficulty;
          draftCategories = [...state.activeCategories];
          syncPinUI();
          modal.classList.add('open');
        };
        document.getElementById('closeSettingsBtn').onclick = () => modal.classList.remove('open');
        document.getElementById('saveSettingsBtn').onclick = saveSettings;
        modal.addEventListener('click', (e) => {
          if (e.target === modal) modal.classList.remove('open');
        });
        childNameInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            saveSettings();
          }
        });
        window.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && modal.classList.contains('open')) {
            modal.classList.remove('open');
          }
        });

        // Drag to spin 360° (multi-touch safe)
        const cakeCanvas = document.getElementById('cakeCanvas');
        cakeCanvas.addEventListener('pointerdown', (e) => {
          if (activePointerId !== null) return;
          activePointerId = e.pointerId;
          isDragging = true;
          lastPointerX = e.clientX;
          try { cakeCanvas.setPointerCapture(e.pointerId); } catch (_) {}
        });
        window.addEventListener('pointermove', (e) => {
          if (!isDragging || e.pointerId !== activePointerId) return;
          targetRotY += (e.clientX - lastPointerX) * 0.012;
          lastPointerX = e.clientX;
        });
        const endDrag = (e) => {
          if (e.pointerId !== activePointerId) return;
          try { cakeCanvas.releasePointerCapture(e.pointerId); } catch (_) {}
          isDragging = false;
          activePointerId = null;
        };
        window.addEventListener('pointerup', endDrag);
        window.addEventListener('pointercancel', endDrag);

        window.addEventListener('resize', updateCameraForViewport);
        window.addEventListener('orientationchange', () => setTimeout(updateCameraForViewport, 120));
      }

      // Boot UI immediately on DOMContentLoaded, then initialize 3D/2D canvas on next animation frame
      document.addEventListener('DOMContentLoaded', () => {
        bindUIEvents();
        render();
        requestAnimationFrame(() => {
          initCakeEngine();
        });
      });
