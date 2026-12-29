'use strict';

// ==================== UI RENDERING ====================
      function renderSvgOptionButton(svgHtml, caption, isActive, onClick) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-btn' + (isActive ? ' active' : '');
        btn.innerHTML = svgHtml;
        if (caption) {
          const cap = document.createElement('span');
          cap.className = 'option-caption';
          cap.textContent = caption;
          btn.appendChild(cap);
        }
        btn.onclick = () => { onClick(); speak(caption); };
        return btn;
      }

      function syncStartScreenUI() {
        const isID = state.lang === 'id';
        const startScreen = document.getElementById('startScreen');
        const appRoot = document.getElementById('appRoot');
        if (!startScreen || !appRoot) return;

        startScreen.classList.toggle('hidden', state.started);
        appRoot.setAttribute('aria-hidden', state.started ? 'false' : 'true');
        appRoot.inert = !state.started;

        document.getElementById('startTitle').textContent = isID
          ? 'Kue Bertingkat'
          : 'Tiered Cake Builder';
        document.getElementById('startSubtitle').textContent = isID
          ? 'Atur permainan sebelum mulai menghias kue!'
          : 'Set up the game before decorating your cake!';

        const startLangBtn = document.getElementById('startLangBtn');
        startLangBtn.textContent = isID ? '🌐 Bahasa: ID' : '🌐 Language: EN';
        startLangBtn.setAttribute('aria-label', isID ? 'Ganti Bahasa ke Inggris' : 'Switch Language to Indonesian');

        const startSoundBtn = document.getElementById('startSoundBtn');
        startSoundBtn.innerHTML = `${state.sound ? SPEAKER_ON_SVG : SPEAKER_OFF_SVG}<span>${isID ? (state.sound ? 'Suara: Nyala' : 'Suara: Mati') : (state.sound ? 'Sound: On' : 'Sound: Off')}</span>`;
        startSoundBtn.classList.toggle('is-muted', !state.sound);
        startSoundBtn.setAttribute('aria-pressed', state.sound ? 'true' : 'false');
        startSoundBtn.setAttribute('aria-label', isID ? (state.sound ? 'Matikan Suara' : 'Nyalakan Suara') : (state.sound ? 'Mute Sound' : 'Unmute Sound'));

        document.getElementById('startLblName').textContent = isID ? 'Nama Anak' : "Child's Name";
        document.getElementById('startNameInput').placeholder = isID
          ? 'Masukkan nama anak...'
          : "Enter child's name...";

        document.getElementById('startLblRange').textContent = isID
          ? 'Rentang Angka Soal'
          : 'Question Number Range';
        document.getElementById('startRangeCaption').textContent = isID
          ? 'Orang tua dapat memilih lebih dari satu rentang angka sekaligus.'
          : 'Parents can select multiple number ranges at once.';

        document.querySelectorAll('#startRangePins .range-pin').forEach((btn) => {
          const isSelected = state.activeRanges.includes(btn.dataset.range);
          btn.classList.toggle('selected', isSelected);
          btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
        });

        const diffLabels = isID ? ['Mudah', 'Sedang', 'Sulit'] : ['Easy', 'Medium', 'Hard'];
        const startLblDiff = document.getElementById('startLblDiff');
        if (startLblDiff) startLblDiff.textContent = isID ? 'Tingkat Kesulitan' : 'Difficulty';
        document.querySelectorAll('#startDiffPins .range-pin').forEach((btn) => {
          const d = Number(btn.dataset.diff);
          const isSelected = state.difficulty === d;
          btn.textContent = diffLabels[d] || btn.textContent;
          btn.classList.toggle('selected', isSelected);
          btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
        });

        document.getElementById('startPlayBtn').textContent = isID
          ? '🎂 Mulai Buat Kue!'
          : '🎂 Start Building!';
      }

      let micStream = null;
      let micCtx = null;
      let micRafId = null;
      let micStarting = false;
      let micStatusMsg = '';

      function computeMicMetrics(timeData, freqData, sampleRate = 48000, fftSize = 1024) {
        let sumSq = 0;
        for (let i = 0; i < timeData.length; i++) {
          const n = (timeData[i] - 128) / 128;
          sumSq += n * n;
        }
        const rms = timeData.length ? Math.sqrt(sumSq / timeData.length) : 0;
        const binHz = sampleRate / fftSize;
        const binLo = Math.max(1, Math.floor(60 / binHz));
        const binHi = Math.min(freqData.length - 1, Math.ceil(700 / binHz));
        let sumFreq = 0;
        let countFreq = 0;
        for (let i = binLo; i <= binHi; i++) {
          sumFreq += freqData[i] / 255;
          countFreq++;
        }
        const lowFreq = countFreq ? sumFreq / countFreq : 0;
        return { rms, lowFreq };
      }

      function getMicErrorMessage(err) {
        const isID = state.lang === 'id';
        if (!window.isSecureContext) {
          return isID
            ? 'Mikrofon hanya jalan di HTTPS. Buka lewat Chrome/Safari (bukan browser dalam aplikasi seperti WhatsApp/IG).'
            : 'Microphone requires HTTPS. Open in Chrome/Safari instead of an in-app browser.';
        }
        const name = err && err.name ? err.name : '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          return isID
            ? 'Izin mikrofon ditolak. Aktifkan izin mikrofon di browser, atau pakai tombol Tiup Lilin ya.'
            : 'Microphone permission denied. Enable mic access in your browser, or use Blow Candles.';
        }
        if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          return isID
            ? 'Mikrofon tidak ditemukan di perangkat ini. Pakai tombol Tiup Lilin ya.'
            : 'No microphone found on this device. Use the Blow Candles button.';
        }
        return isID
          ? 'Mikrofon tidak bisa diakses. Coba buka langsung di Chrome/Safari atau pakai tombol Tiup Lilin.'
          : 'Microphone unavailable. Try opening directly in Chrome/Safari or use Blow Candles.';
      }

      function stopMic() {
        if (micRafId !== null) {
          cancelAnimationFrame(micRafId);
          micRafId = null;
        }
        if (micStream) micStream.getTracks().forEach((t) => t.stop());
        if (micCtx) micCtx.close().catch(() => {});
        micStream = micCtx = null;
        micStarting = false;
        micBlowLevel = 0;
      }

      function blowOut() {
        micStatusMsg = '';
        stopMic();
        if (!state.completed || !state.candlesLit) return;
        state.candlesLit = false;
        playSwoosh();
        rebuildCake();
        spawnSmokePuffs();
        render();
      }

      async function startMic() {
        if (micStarting) return;
        if (micStream) {
          micStatusMsg = '';
          stopMic();
          render();
          return;
        }
        const isID = state.lang === 'id';
        micStatusMsg = '';

        if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          micStatusMsg = !window.isSecureContext
            ? getMicErrorMessage(null)
            : (isID
              ? 'Browser ini belum mendukung mikrofon. Buka lewat Chrome/Safari atau pakai tombol Tiup Lilin.'
              : 'This browser does not support microphone input. Open in Chrome/Safari or use Blow Candles.');
          render();
          return;
        }

        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) {
          micStatusMsg = isID
            ? 'Audio browser tidak tersedia untuk mikrofon. Pakai tombol Tiup Lilin ya.'
            : 'Browser audio is unavailable for microphone input. Use Blow Candles.';
          render();
          return;
        }

        micStarting = true;
        render();

        // Create & resume AudioContext synchronously inside user click gesture for iOS Safari / Chrome
        let ctx = null;
        try {
          ctx = new Ctx();
          if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        } catch (_) {}

        try {
          let stream;
          try {
            stream = await navigator.mediaDevices.getUserMedia({
              audio: {
                echoCancellation: false,
                noiseSuppression: false,
                autoGainControl: true
              }
            });
          } catch (constraintErr) {
            const cName = constraintErr && constraintErr.name ? constraintErr.name : '';
            if (cName === 'NotAllowedError' || cName === 'PermissionDeniedError' || cName === 'NotFoundError' || cName === 'DevicesNotFoundError') {
              throw constraintErr;
            }
            stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          }

          if (!state.completed || !state.candlesLit) {
            stream.getTracks().forEach((t) => t.stop());
            if (ctx) ctx.close().catch(() => {});
            micStarting = false;
            return;
          }

          if (!ctx || ctx.state === 'closed') ctx = new Ctx();
          if (ctx.state === 'suspended') await ctx.resume().catch(() => {});

          micStream = stream;
          micCtx = ctx;
          micStarting = false;

          const an = ctx.createAnalyser();
          an.fftSize = 1024;
          an.smoothingTimeConstant = 0.35;

          const source = ctx.createMediaStreamSource(stream);
          // Connect through zero-gain node to destination so WebKit/Safari continuously pulls audio frames
          const silentGain = ctx.createGain();
          silentGain.gain.value = 0;
          source.connect(an);
          an.connect(silentGain);
          silentGain.connect(ctx.destination);

          const timeData = new Uint8Array(an.fftSize);
          const freqData = new Uint8Array(an.frequencyBinCount);
          const sampleRate = ctx.sampleRate || 48000;

          let frames = 0;
          let baseRms = 0;
          let baseLow = 0;
          let blowProgress = 0;
          let lastTime = performance.now();

          render();

          const listen = (now) => {
            if (micStream !== stream) return;
            const dt = Math.min(0.1, Math.max(0.008, (now - lastTime) / 1000));
            lastTime = now;

            an.getByteTimeDomainData(timeData);
            an.getByteFrequencyData(freqData);
            const { rms, lowFreq } = computeMicMetrics(timeData, freqData, sampleRate, an.fftSize);

            if (frames < 12) {
              frames++;
              baseRms += rms / 12;
              baseLow += lowFreq / 12;
            } else {
              const rmsThresh = Math.max(0.032, baseRms * 2.1);
              const windThresh = Math.max(0.16, baseLow * 1.9);
              const rmsHit = rms > rmsThresh;
              const windHit = lowFreq > windThresh;

              if (rmsHit || windHit) {
                blowProgress = Math.min(1, blowProgress + dt * 3.4);
              } else {
                blowProgress = Math.max(0, blowProgress - dt * 1.6);
                // Slowly track baseline downward when quiet so initial taps don't lock a high threshold
                baseRms = Math.min(baseRms, rms * 0.9 + baseRms * 0.1);
                baseLow = Math.min(baseLow, lowFreq * 0.9 + baseLow * 0.1);
              }

              const strength = Math.max(
                0,
                Math.min(
                  1,
                  Math.max(
                    (rms - Math.max(0.02, baseRms * 1.4)) / 0.08,
                    (lowFreq - Math.max(0.10, baseLow * 1.4)) / 0.28
                  )
                )
              );
              micBlowLevel = Math.max(blowProgress, strength * 0.75);

              const fillEl = document.getElementById('micMeterFill');
              if (fillEl) fillEl.style.width = `${Math.round(micBlowLevel * 100)}%`;
              const statusEl = document.getElementById('micStatusText');
              if (statusEl) {
                const curID = state.lang === 'id';
                statusEl.textContent = blowProgress > 0.25
                  ? (curID ? 'Terus tiup sedikit lagi! 💨' : 'Keep blowing! 💨')
                  : (curID ? 'Tiup dekat mikrofon ya! 💨' : 'Blow near the mic! 💨');
              }

              if (blowProgress >= 1) {
                blowOut();
                return;
              }
            }
            micRafId = requestAnimationFrame(listen);
          };
          micRafId = requestAnimationFrame(listen);
        } catch (err) {
          if (ctx) ctx.close().catch(() => {});
          stopMic();
          micStatusMsg = getMicErrorMessage(err);
          render();
        }
      }

      const GALLERY_KEY = 'kue_galeri_v1';
      function loadGallery() {
        try {
          const list = JSON.parse(localStorage.getItem(GALLERY_KEY));
          return Array.isArray(list) ? list : [];
        } catch (_) { return []; }
      }
      function storeGallery(list) {
        try { localStorage.setItem(GALLERY_KEY, JSON.stringify(list)); return true; } catch (_) { return false; }
      }
      function saveToGallery() {
        const src = document.getElementById('cakeCanvas');
        if (!src.width) return false;
        if (renderMode === 'three') renderer.render(scene, camera);
        const c = document.createElement('canvas');
        c.width = 360;
        c.height = Math.round(360 * src.height / src.width);
        const g = c.getContext('2d');
        g.fillStyle = '#f4eadb';
        g.fillRect(0, 0, c.width, c.height);
        g.drawImage(src, 0, 0, c.width, c.height);
        const item = { img: c.toDataURL('image/jpeg', 0.85), name: state.childName, date: new Date().toLocaleDateString(state.lang === 'id' ? 'id-ID' : 'en-GB') };
        return storeGallery([item, ...loadGallery()].slice(0, 12));
      }
      function openGallery() {
        const isID = state.lang === 'id';
        const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
        const old = document.getElementById('galleryModal');
        if (old) old.remove();
        const back = el('div', 'modal-backdrop open'), box = el('div', 'modal'), grid = el('div', 'gallery-grid');
        back.id = 'galleryModal';
        const list = loadGallery();
        list.forEach((item, i) => {
          const card = el('figure'), img = el('img'), del = el('button', 'btn-secondary', isID ? 'Hapus' : 'Delete');
          img.src = item.img;
          img.alt = item.name;
          del.onclick = () => {
            if (!del.dataset.sure) { del.dataset.sure = '1'; del.textContent = isID ? 'Yakin?' : 'Sure?'; return; }
            list.splice(i, 1);
            storeGallery(list);
            openGallery();
          };
          card.append(img, el('figcaption', '', `${item.name}, ${item.date}`), del);
          grid.appendChild(card);
        });
        const close = el('button', 'btn-primary', isID ? 'Tutup' : 'Close');
        close.onclick = () => back.remove();
        box.append(el('h3', '', isID ? 'Kueku' : 'My Cakes'), list.length ? grid : el('p', '', isID ? 'Belum ada kue tersimpan.' : 'No saved cakes yet.'), close);
        back.appendChild(box);
        document.body.appendChild(back);
      }

      function render() {
        const isID = state.lang === 'id';
        const appRoot = document.getElementById('appRoot');
        syncStartScreenUI();
        const wasCompleted = appRoot.classList.contains('is-completed');
        appRoot.classList.toggle('is-completed', state.completed);
        if (wasCompleted !== state.completed) {
          setTimeout(updateCameraForViewport, 50);
          setTimeout(updateCameraForViewport, 360);
        }

        document.documentElement.lang = isID ? 'id' : 'en';
        document.title = isID
          ? `Kue Buatan ${state.childName} - 3D Isometric Cake Builder`
          : `${state.childName}'s Cake - 3D Isometric Cake Builder`;

        document.getElementById('brandTitle').textContent = isID
          ? `Kue Buatan ${state.childName}`
          : `${state.childName}'s Cake`;
        document.getElementById('childBadge').textContent = state.completed
          ? (isID ? `🎉 Kue Buatan ${state.childName} Selesai!` : `🎉 ${state.childName}'s Cake is Ready!`)
          : state.childName;

        const fsBtn = document.getElementById('fsBtn');
        fsBtn.title = isID ? 'Layar Penuh' : 'Fullscreen';
        fsBtn.setAttribute('aria-label', isID ? 'Layar Penuh' : 'Fullscreen');

        const langBtn = document.getElementById('langBtn');
        langBtn.textContent = isID ? 'ID' : 'EN';
        langBtn.setAttribute('aria-label', isID ? 'Ganti Bahasa' : 'Switch Language');

        const soundBtn = document.getElementById('soundBtn');
        soundBtn.innerHTML = state.sound ? SPEAKER_ON_SVG : SPEAKER_OFF_SVG;
        soundBtn.setAttribute('aria-label', isID ? (state.sound ? 'Matikan Suara' : 'Nyalakan Suara') : (state.sound ? 'Mute Sound' : 'Unmute Sound'));

        const photoBtn = document.getElementById('photoBtn');
        photoBtn.innerHTML = isID
          ? '📷<span class="foto-label"> Foto</span>'
          : '📷<span class="foto-label"> Photo</span>';
        photoBtn.setAttribute('aria-label', isID ? 'Simpan Foto' : 'Save Photo');

        const settingsBtn = document.getElementById('settingsBtn');
        settingsBtn.title = isID ? 'Pengaturan Orang Tua' : 'Parent Settings';
        settingsBtn.setAttribute('aria-label', isID ? 'Pengaturan' : 'Settings');

        const backBtn = document.getElementById('backBtn');
        backBtn.setAttribute('aria-label', isID ? 'Kembali' : 'Back');
        backBtn.disabled = !state.completed && state.step === 0;

        document.getElementById('dragHint').textContent = isID ? '↔ Geser untuk putar' : '↔ Drag to spin';

        // Localize Settings modal
        document.getElementById('settingsHeading').textContent = isID ? 'Pengaturan Orang Tua' : 'Parent Settings';
        document.getElementById('lblName').textContent = isID ? 'Nama Anak' : "Child's Name";
        document.getElementById('lblRange').textContent = isID
          ? 'Rentang Angka Soal (bisa pilih lebih dari satu)'
          : 'Number Ranges (select one or more)';
        const diffLabelsModal = isID ? ['Mudah', 'Sedang', 'Sulit'] : ['Easy', 'Medium', 'Hard'];
        const lblDiff = document.getElementById('lblDiff');
        if (lblDiff) lblDiff.textContent = isID ? 'Tingkat Kesulitan' : 'Difficulty';
        document.querySelectorAll('#diffPins .range-pin').forEach((btn) => {
          const d = Number(btn.dataset.diff);
          if (diffLabelsModal[d]) btn.textContent = diffLabelsModal[d];
        });
        const catLabelsModal = isID
          ? { Numerik: 'Numerik', Geometri: 'Geometri', Logika: 'Logika' }
          : { Numerik: 'Numeric', Geometri: 'Geometry', Logika: 'Logic' };
        const lblCat = document.getElementById('lblCat');
        if (lblCat) lblCat.textContent = isID ? 'Kategori Soal (bisa pilih lebih dari satu)' : 'Question Categories (select one or more)';
        document.querySelectorAll('#catPins .range-pin').forEach((btn) => {
          const cat = btn.dataset.cat;
          if (catLabelsModal[cat]) btn.textContent = catLabelsModal[cat];
        });
        document.getElementById('closeSettingsBtn').textContent = isID ? 'Batal' : 'Cancel';
        document.getElementById('saveSettingsBtn').textContent = isID ? 'Simpan' : 'Save';

        const curType = !state.completed ? steps[state.step]?.type : null;
        const showSkipBtn = curType === 'quiz' || curType === 'spellName';
        const skipBtnEl = document.getElementById('skipBtn');
        skipBtnEl.classList.toggle('visible', showSkipBtn);
        skipBtnEl.title = curType === 'spellName'
          ? (isID ? 'Lewati Eja Nama' : 'Skip Spelling')
          : (isID ? 'Lewati Soal' : 'Skip Question');
        skipBtnEl.setAttribute('aria-label', skipBtnEl.title);

        const pct = state.completed ? 100 : Math.round((state.step / steps.length) * 100);
        document.getElementById('progressBar').style.width = `${pct}%`;

        updateCameraForViewport();

        const inner = document.getElementById('stepInner');
        const actions = document.getElementById('panelActions');
        const titleEl = document.getElementById('stepTitle');
        inner.innerHTML = '';
        actions.innerHTML = '';

        if (state.completed) {
          const btnRow = document.createElement('div');
          btnRow.className = 'celebration-actions';

          const blowBtn = document.createElement('button');
          blowBtn.type = 'button';
          blowBtn.className = 'celebration-btn blow';
          blowBtn.textContent = state.candlesLit
            ? (isID ? '🕯️ Tiup Lilin' : '🕯️ Blow Candles')
            : (isID ? '✨ Nyalakan Lilin' : '✨ Relight Candles');
          blowBtn.onclick = () => {
            if (state.candlesLit) {
              blowOut();
            } else {
              state.candlesLit = true;
              playConfirm();
              rebuildCake();
              render();
            }
          };

          const extra = (text, fn) => {
            const n = document.createElement('button');
            n.type = 'button';
            n.className = 'celebration-btn replay';
            n.textContent = text;
            n.onclick = () => fn(n);
            return n;
          };
          const more = document.createElement('div');
          more.className = 'celebration-row';
          if (state.candlesLit) {
            const micLabel = micStarting
              ? (isID ? '🎤 Menghubungkan...' : '🎤 Connecting...')
              : (micStream
                ? (isID ? '🎤 Stop mik' : '🎤 Stop mic')
                : (isID ? '🎤 Tiup pakai mik' : '🎤 Use mic'));
            const micBtn = extra(micLabel, () => startMic());
            if (micStream) micBtn.classList.add('mic-active');
            micBtn.disabled = micStarting;
            micBtn.setAttribute('aria-pressed', micStream ? 'true' : 'false');
            more.append(micBtn);
          }
          more.append(
            extra(isID ? '💾 Simpan' : '💾 Save', (n) => { const ok = saveToGallery(); n.textContent = ok ? (isID ? '✓ Tersimpan' : '✓ Saved') : (isID ? 'Gagal simpan' : 'Save failed'); n.disabled = ok; }),
            extra(isID ? '🖼️ Kueku' : '🖼️ My Cakes', openGallery)
          );

          const restartBtn = document.createElement('button');
          restartBtn.type = 'button';
          restartBtn.className = 'celebration-btn replay';
          restartBtn.textContent = isID ? '🔄 Main Lagi' : '🔄 Play Again';
          restartBtn.onclick = resetGame;

          more.append(restartBtn);
          btnRow.append(blowBtn);
          if (state.candlesLit && micStream) {
            const meterBox = document.createElement('div');
            meterBox.className = 'mic-meter-box';
            meterBox.setAttribute('role', 'status');
            meterBox.setAttribute('aria-live', 'polite');

            const track = document.createElement('div');
            track.className = 'mic-meter-track';
            const fill = document.createElement('div');
            fill.className = 'mic-meter-fill';
            fill.id = 'micMeterFill';
            fill.style.width = `${Math.round(micBlowLevel * 100)}%`;
            track.appendChild(fill);

            const statusTxt = document.createElement('div');
            statusTxt.className = 'mic-meter-label';
            statusTxt.id = 'micStatusText';
            statusTxt.textContent = isID ? 'Tiup dekat mikrofon ya! 💨' : 'Blow near the mic! 💨';

            meterBox.append(track, statusTxt);
            btnRow.append(meterBox);
          } else if (state.candlesLit && micStatusMsg) {
            const errHint = document.createElement('p');
            errHint.className = 'mic-error-hint';
            errHint.setAttribute('role', 'alert');
            errHint.textContent = micStatusMsg;
            btnRow.append(errHint);
          }
          btnRow.append(more);
          inner.appendChild(btnRow);
          document.getElementById('parentGuide').innerHTML = '';
          return;
        }

        const current = steps[state.step];
        const tier = state.tiers[current.tier];
        const tierNum = current.tier + 1;
        const enteredNewStep = lastRenderedStep !== state.step;
        lastRenderedStep = state.step;

        if (!tier.unlocked) {
          tier.unlocked = true;
          rebuildCake();
        }

        if (current.type === 'spellName' || current.type === 'age') {
          document.getElementById('stepMeta').textContent = isID
            ? `SENTUHAN AKHIR • LANGKAH ${state.step + 1} / ${steps.length}`
            : `FINAL TOUCH • STEP ${state.step + 1} / ${steps.length}`;
        } else {
          document.getElementById('stepMeta').textContent = isID
            ? `TINGKAT ${tierNum} • LANGKAH ${state.step + 1} / ${steps.length}`
            : `TIER ${tierNum} • STEP ${state.step + 1} / ${steps.length}`;
        }

        if (current.type === 'spellName') {
          initSpellingStep(false);
          if (enteredNewStep) {
            targetRotY = shortestTargetAngle(currentRotY, Math.PI / 4 - (state.nameDecor.length ? lastPlacedLetterAngle : 0));
          }
          titleEl.textContent = isID ? 'Eja namamu untuk hiasan kue!' : 'Spell your name for cake decor!';

          const slotsWrap = document.createElement('div');
          slotsWrap.className = 'spell-slots';
          const nextIdx = state.nameDecor.length;
          state.nameTarget.forEach((tObj, i) => {
            const slot = document.createElement('div');
            if (i < nextIdx) {
              const placed = state.nameDecor[i];
              slot.className = 'spell-slot filled';
              slot.style.setProperty('--slot-bg', placed.color);
              slot.style.setProperty('--slot-border', placed.border);
              slot.style.setProperty('--slot-ink', placed.ink);
              slot.textContent = placed.char;
            } else if (i === nextIdx) {
              slot.className = 'spell-slot active';
              if (state.spellShowHint) {
                const hint = document.createElement('span');
                hint.className = 'slot-hint';
                hint.textContent = tObj.char;
                slot.appendChild(hint);
              }
            } else {
              slot.className = 'spell-slot';
            }
            slotsWrap.appendChild(slot);
            if (tObj.spaceAfter && i < state.nameTarget.length - 1) {
              const gap = document.createElement('div');
              gap.className = 'spell-word-gap';
              slotsWrap.appendChild(gap);
            }
          });
          inner.appendChild(slotsWrap);

          const bank = document.createElement('div');
          bank.className = 'spell-bank';
          state.spellTiles.forEach((tile) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'spell-tile' + (tile.used ? ' used' : '');
            btn.textContent = tile.char;
            btn.disabled = tile.used;
            btn.style.setProperty('--tile-bg', tile.color);
            btn.style.setProperty('--tile-border', tile.border);
            btn.style.setProperty('--tile-ink', tile.ink);
            btn.onclick = () => {
              if (tile.used) return;
              const target = state.nameTarget[state.nameDecor.length];
              if (!target) return;
              speak(tile.char.toLowerCase());
              if (tile.char === target.char) {
                tile.used = true;
                state.nameDecor.push({
                  char: tile.char,
                  color: tile.color,
                  border: tile.border,
                  ink: tile.ink,
                  spaceAfter: target.spaceAfter
                });
                state.spellShowHint = false;
                if (state.nameDecor.length >= state.nameTarget.length) {
                  playConfirm();
                } else {
                  playChime(state.nameDecor.length - 1);
                }
                rebuildCake();
                targetRotY = shortestTargetAngle(currentRotY, Math.PI / 4 - lastPlacedLetterAngle);
                render();
              } else {
                playWrong();
                state.spellShowHint = true;
                btn.classList.remove('wrong-shake');
                void btn.offsetWidth;
                btn.classList.add('wrong-shake');
                const activeSlot = slotsWrap.querySelector('.spell-slot.active');
                if (activeSlot && !activeSlot.querySelector('.slot-hint')) {
                  const hint = document.createElement('span');
                  hint.className = 'slot-hint';
                  hint.textContent = target.char;
                  activeSlot.appendChild(hint);
                }
              }
            };
            bank.appendChild(btn);
          });
          inner.appendChild(bank);

          const actionRow = document.createElement('div');
          actionRow.className = 'spell-action-row';
          if (state.nameDecor.length > 0) {
            const resetSpellBtn = document.createElement('button');
            resetSpellBtn.type = 'button';
            resetSpellBtn.className = 'spell-reset-btn';
            resetSpellBtn.title = isID ? 'Ulangi Eja' : 'Spell Again';
            resetSpellBtn.setAttribute('aria-label', resetSpellBtn.title);
            resetSpellBtn.textContent = '↺';
            resetSpellBtn.onclick = () => {
              playPop();
              initSpellingStep(true);
              rebuildCake();
              targetRotY = shortestTargetAngle(currentRotY, Math.PI / 4);
              render();
            };
            actionRow.appendChild(resetSpellBtn);
          }

          const spellDone = state.nameDecor.length >= state.nameTarget.length;
          const nextBtn = document.createElement('button');
          nextBtn.type = 'button';
          nextBtn.className = 'confirm-btn';
          nextBtn.textContent = isID ? '✓ Lanjut' : '✓ Next';
          nextBtn.disabled = !spellDone;
          nextBtn.onclick = () => {
            playConfirm();
            state.step++;
            rebuildCake();
            render();
          };
          actionRow.appendChild(nextBtn);
          actions.appendChild(actionRow);
        } else if (current.type === 'age') {
          titleEl.textContent = isID
            ? `Berapa umur ${state.childName}?`
            : `How old is ${state.childName}?`;

          const ageGrid = document.createElement('div');
          ageGrid.className = 'age-grid';
          for (let n = 1; n <= 7; n++) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'age-btn' + (state.candleCount === n ? ' active' : '');
            btn.innerHTML = `${CANDLE_MINI_SVG}<span class="age-num">${n}</span>`;
            btn.setAttribute('aria-label', isID ? `${n} Tahun` : `${n} Years Old`);
            btn.onclick = () => {
              state.candleCount = n;
              speak(n);
              state.candlesLit = true;
              playPop();
              rebuildCake();
              render();
            };
            ageGrid.appendChild(btn);
          }
          inner.appendChild(ageGrid);

          const preview = document.createElement('div');
          preview.className = 'age-preview';
          if (state.candleCount >= 1) {
            const candlesText = isID
              ? `${state.candleCount} Lilin Ulang Tahun`
              : `${state.candleCount} Birthday ${state.candleCount === 1 ? 'Candle' : 'Candles'}`;
            preview.textContent = `${'🕯️'.repeat(state.candleCount)}  ${candlesText}`;
          } else {
            preview.textContent = isID ? 'Pilih angka 1 – 7 untuk jumlah lilin' : 'Pick a number 1 – 7 for candles';
          }
          inner.appendChild(preview);

          const finishBtn = document.createElement('button');
          finishBtn.type = 'button';
          finishBtn.className = 'confirm-btn';
          finishBtn.textContent = isID ? '🎉 Selesai!' : '🎉 Finish Cake!';
          finishBtn.disabled = !(state.candleCount >= 1);
          finishBtn.onclick = () => {
            state.completed = true;
            state.candlesLit = true;
            rebuildCake();
            playCelebration();
            render();
          };
          actions.appendChild(finishBtn);
        } else if (current.type !== 'quiz') {
          const isPagedType = current.type === 'shape' || current.type === 'topping';
          const isGrid3x3 = isPagedType || current.type === 'filling';
          const PAGE_SIZE = 9;
          const grid = document.createElement('div');
          grid.className = isGrid3x3 ? 'options-grid-3x3' : 'options-grid-3x2';
          let canConfirm = false;
          let totalPages = 1;
          let currentPage = 0;

          if (current.type === 'shape') {
            titleEl.textContent = isID ? 'Pilih bentuk kue' : 'Choose cake shape';
            canConfirm = Boolean(tier.shape);
            totalPages = Math.ceil(SHAPES.length / PAGE_SIZE);
            if (enteredNewStep) {
              const selectedIdx = SHAPES.findIndex((s) => s.id === tier.shape);
              state.optionPage = selectedIdx >= 0 ? Math.floor(selectedIdx / PAGE_SIZE) : 0;
            }
            currentPage = Math.max(0, Math.min(totalPages - 1, state.optionPage));
            state.optionPage = currentPage;
            const visibleShapes = SHAPES.slice(currentPage * PAGE_SIZE, currentPage * PAGE_SIZE + PAGE_SIZE);
            visibleShapes.forEach((s) => {
              grid.appendChild(
                renderSvgOptionButton(s.svg, s.label[state.lang], tier.shape === s.id, () => {
                  tier.shape = s.id;
                  playPop();
                  rebuildCake();
                  render();
                })
              );
            });
          } else if (current.type === 'flavor') {
            titleEl.textContent = isID ? 'Pilih rasa kue' : 'Choose sponge flavor';
            canConfirm = Boolean(tier.flavor);
            FLAVORS.forEach((f) => {
              grid.appendChild(
                renderSvgOptionButton(makeFlavorSvg(f), f.label[state.lang], tier.flavor === f.id, () => {
                  tier.flavor = f.id;
                  playPop();
                  rebuildCake();
                  render();
                })
              );
            });
          } else if (current.type === 'filling') {
            titleEl.textContent = isID ? 'Pilih isian kue' : 'Choose glossy filling';
            canConfirm = Boolean(tier.filling);
            FILLINGS.forEach((f) => {
              grid.appendChild(
                renderSvgOptionButton(makeFillingSvg(f), f.label[state.lang], tier.filling === f.id, () => {
                  tier.filling = f.id;
                  playPop();
                  rebuildCake();
                  render();
                })
              );
            });
          } else if (current.type === 'cream') {
            titleEl.textContent = isID ? 'Pilih krim kue' : 'Choose frosting cream';
            canConfirm = Boolean(tier.cream);
            CREAMS.forEach((c) => {
              grid.appendChild(
                renderSvgOptionButton(makeCreamSvg(c), c.label[state.lang], tier.cream === c.id, () => {
                  tier.cream = c.id;
                  playPop();
                  rebuildCake();
                  render();
                })
              );
            });
          } else if (current.type === 'topping') {
            titleEl.textContent = isID ? 'Pilih topping kue' : 'Choose cake topping';
            canConfirm = Boolean(tier.topping);
            totalPages = Math.ceil(TOPPINGS.length / PAGE_SIZE);
            if (enteredNewStep) {
              const selectedIdx = TOPPINGS.findIndex((tp) => tp.id === tier.topping);
              state.optionPage = selectedIdx >= 0 ? Math.floor(selectedIdx / PAGE_SIZE) : 0;
            }
            currentPage = Math.max(0, Math.min(totalPages - 1, state.optionPage));
            state.optionPage = currentPage;
            const visibleToppings = TOPPINGS.slice(currentPage * PAGE_SIZE, currentPage * PAGE_SIZE + PAGE_SIZE);
            visibleToppings.forEach((tp) => {
              const svgWrapped = `<div class="option-svg" style="display:flex;align-items:center;justify-content:center;padding:4px;">${ICON_SVGS[tp.id]}</div>`;
              grid.appendChild(
                renderSvgOptionButton(svgWrapped, tp.label[state.lang], tier.topping === tp.id, () => {
                  tier.topping = tp.id;
                  playPop();
                  rebuildCake();
                  render();
                })
              );
            });
          }

          inner.appendChild(grid);

          if (totalPages > 1) {
            const pager = document.createElement('div');
            pager.className = 'pager-bar';
            pager.setAttribute('aria-label', isID ? 'Halaman pilihan' : 'Options pagination');

            const prevBtn = document.createElement('button');
            prevBtn.type = 'button';
            prevBtn.className = 'pager-btn';
            prevBtn.textContent = '◀';
            prevBtn.disabled = currentPage <= 0;
            prevBtn.setAttribute('aria-label', isID ? 'Halaman sebelumnya' : 'Previous page');
            prevBtn.onclick = () => {
              if (state.optionPage > 0) {
                state.optionPage--;
                playPop();
                render();
              }
            };

            const info = document.createElement('div');
            info.className = 'pager-info';
            const dots = document.createElement('div');
            dots.className = 'pager-dots';
            for (let p = 0; p < totalPages; p++) {
              const dot = document.createElement('button');
              dot.type = 'button';
              dot.className = 'pager-dot' + (p === currentPage ? ' active' : '');
              dot.setAttribute('aria-label', isID ? `Halaman ${p + 1}` : `Page ${p + 1}`);
              dot.setAttribute('aria-current', p === currentPage ? 'page' : 'false');
              dot.onclick = () => {
                if (state.optionPage !== p) {
                  state.optionPage = p;
                  playPop();
                  render();
                }
              };
              dots.appendChild(dot);
            }
            const pageText = document.createElement('span');
            pageText.textContent = isID
              ? `Hal ${currentPage + 1} / ${totalPages}`
              : `Page ${currentPage + 1} / ${totalPages}`;
            info.append(dots, pageText);

            const nextBtn = document.createElement('button');
            nextBtn.type = 'button';
            nextBtn.className = 'pager-btn';
            nextBtn.textContent = '▶';
            nextBtn.disabled = currentPage >= totalPages - 1;
            nextBtn.setAttribute('aria-label', isID ? 'Halaman berikutnya' : 'Next page');
            nextBtn.onclick = () => {
              if (state.optionPage < totalPages - 1) {
                state.optionPage++;
                playPop();
                render();
              }
            };

            pager.append(prevBtn, info, nextBtn);
            inner.appendChild(pager);
          }

          const confirmBtn = document.createElement('button');
          confirmBtn.type = 'button';
          confirmBtn.className = 'confirm-btn';
          confirmBtn.textContent = isID ? '✓ Lanjut' : '✓ Next';
          confirmBtn.disabled = !canConfirm;
          confirmBtn.onclick = () => {
            playConfirm();
            state.quiz = null;
            state.selectedAnswer = null;
            state.quizWrong = false;
            state.litItems.clear();
            state.step++;
            render();
          };
          actions.appendChild(confirmBtn);
        } else {
          if (!state.quiz) {
            state.quiz = makeQuiz(state.step);
            state.selectedAnswer = null;
            state.quizWrong = false;
            state.litItems.clear();
          }
          const q = state.quiz;
          const itemLabel = isID ? q.itemNameID : q.itemNameEN;
          const dotLabel = isID ? (q.dotLabelID || q.itemNameID) : (q.dotLabelEN || q.itemNameEN);

          if (q.mode === 'compare') {
            const lead = isID
              ? `Piring mana yang ${itemLabel}-nya`
              : `Which plate has`;
            const keyword = q.askMore
              ? (isID ? 'LEBIH BANYAK?' : `MORE ${itemLabel.toUpperCase()}?`)
              : (isID ? 'LEBIH SEDIKIT?' : `FEWER ${itemLabel.toUpperCase()}?`);
            titleEl.innerHTML = `<span class="compare-lead">${escapeHtml(lead)}</span><span class="compare-keyword">${escapeHtml(keyword)}</span>`;

            const platesStack = document.createElement('div');
            platesStack.className = 'plates-stack';
            platesStack.setAttribute('role', 'radiogroup');

            [['A', q.a], ['B', q.b]].forEach(([label, count]) => {
              const isSelected = state.selectedAnswer === label;
              const card = document.createElement('div');
              card.className = 'plate-card' + (isSelected ? ' selected' : '');
              card.setAttribute('role', 'radio');
              card.setAttribute('aria-checked', isSelected ? 'true' : 'false');
              card.tabIndex = 0;

              const plateMain = document.createElement('div');
              plateMain.className = 'plate-main';

              const hdr = document.createElement('div');
              hdr.className = 'plate-header';
              const lbl = document.createElement('div');
              lbl.className = 'plate-label';
              lbl.textContent = isID ? `Piring ${label}` : `Plate ${label}`;
              hdr.appendChild(lbl);

              const tracker = buildTrackerGrid(count, q.iconSvg, `plate-${label}`, true);
              plateMain.append(hdr, tracker);

              const selectPlate = () => {
                state.selectedAnswer = label;
                state.quizWrong = false;
                playPop();
                render();
              };

              const checkBtn = document.createElement('button');
              checkBtn.type = 'button';
              checkBtn.className = 'plate-check-btn';
              checkBtn.setAttribute('aria-label', isID ? `Pilih Piring ${label}` : `Pick Plate ${label}`);
              checkBtn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
              const checkBox = document.createElement('span');
              checkBox.className = 'plate-check-box';
              checkBox.textContent = isSelected ? '✓' : '';
              const checkTxt = document.createElement('span');
              checkTxt.textContent = isID
                ? (isSelected ? 'Dipilih' : 'Pilih')
                : (isSelected ? 'Picked' : 'Pick');
              checkBtn.append(checkBox, checkTxt);
              checkBtn.onclick = (e) => {
                e.stopPropagation();
                selectPlate();
              };

              card.append(plateMain, checkBtn);
              card.onclick = selectPlate;
              card.onkeydown = (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  selectPlate();
                }
              };
              platesStack.appendChild(card);
            });
            inner.appendChild(platesStack);
          } else if (q.mode === 'count' || q.mode === 'tenframe') {
            const box = document.createElement('div');
            box.className = 'quiz-box';

            if (q.mode === 'count') {
              titleEl.textContent = isID
                ? `Ketuk & hitung jumlah ${itemLabel}!`
                : `Tap & count the ${itemLabel}!`;
              box.appendChild(buildTrackerGrid(q.target, q.iconSvg, 'count', false));
            } else if (q.mode === 'tenframe') {
              titleEl.textContent = isID
                ? `Ada berapa titik ${dotLabel} di Ten-Frame?`
                : `How many ${dotLabel} dots in the Ten-Frame?`;
              const wrap = document.createElement('div');
              wrap.className = 'ten-frames-wrap';
              const frameCount = q.target > 10 ? 2 : 1;
              for (let f = 0; f < frameCount; f++) {
                const tf = document.createElement('div');
                tf.className = 'ten-frame' + (frameCount === 2 ? ' double' : '');
                for (let c = 0; c < 10; c++) {
                  const idx = f * 10 + c;
                  const cell = document.createElement('div');
                  cell.className = 'tf-cell';
                  if (idx < q.target) {
                    const tokenKey = `tf-${idx}`;
                    const d = document.createElement('div');
                    const isLit = state.litItems.has(tokenKey);
                    d.className = 'tf-dot' + (isLit ? ' counted' : '');
                    d.setAttribute('role', 'button');
                    d.tabIndex = 0;
                    d.setAttribute('aria-pressed', isLit ? 'true' : 'false');
                    if (q.dotColor) {
                      d.style.setProperty('--dot-bg', q.dotColor);
                      d.style.setProperty('--dot-border', q.dotBorder || '#2b2118');
                    }
                    const toggleDot = () => {
                      if (state.litItems.has(tokenKey)) {
                        state.litItems.delete(tokenKey);
                        d.classList.remove('counted');
                        d.setAttribute('aria-pressed', 'false');
                        playPop();
                      } else {
                        state.litItems.add(tokenKey);
                        d.classList.add('counted');
                        d.setAttribute('aria-pressed', 'true');
                        playChime(state.litItems.size - 1);
                        speakCount(tokenKey);
                      }
                    };
                    d.onclick = toggleDot;
                    d.onkeydown = (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleDot();
                      }
                    };
                    cell.appendChild(d);
                  }
                  tf.appendChild(cell);
                }
                wrap.appendChild(tf);
              }
              box.appendChild(wrap);
            }

            inner.appendChild(box);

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
          } else {
            renderRichQuiz(q, inner, actions, titleEl, isID);
          }

          const actionRow = document.createElement('div');
          actionRow.className = 'quiz-action-row';

          let canSubmit = state.selectedAnswer !== null;
          if (q.mode === 'order') {
            canSubmit = Boolean(state.selectedAnswer && ((state.selectedAnswer.a || 0) + (state.selectedAnswer.b || 0) > 0));
          } else if (q.mode === 'sorttier') {
            canSubmit = Array.isArray(state.selectedAnswer) && state.selectedAnswer.length === q.tierCount;
          }

          const checkBtn = document.createElement('button');
          checkBtn.type = 'button';
          checkBtn.className = 'confirm-btn';
          checkBtn.textContent = isID ? '✓ Jawab' : '✓ Check';
          checkBtn.disabled = !canSubmit || state.isTransitioning;
          checkBtn.onclick = () => checkQuizAnswer();

          actionRow.appendChild(checkBtn);
          actions.appendChild(actionRow);

          if (state.quizWrong) {
            const feedbackEl = document.createElement('div');
            feedbackEl.className = 'feedback';
            feedbackEl.textContent = isID ? 'Coba lagi ya!' : 'Try again!';
            actions.appendChild(feedbackEl);
          }
        }

        document.getElementById('parentGuide').innerHTML = getParentGuideText(current, isID);
      }

      function clearQuizOverlay() {
        if (quizOverlayTimer !== null) {
          clearTimeout(quizOverlayTimer);
          quizOverlayTimer = null;
        }
        const overlay = document.getElementById('quizOverlay');
        if (overlay) overlay.classList.remove('show');
        state.isTransitioning = false;
      }

      function showQuizOverlay(isCorrect, onDone) {
        clearQuizOverlay();
        const overlay = document.getElementById('quizOverlay');
        if (!overlay) {
          if (onDone) onDone();
          return;
        }
        const isID = state.lang === 'id';
        const symbol = isCorrect ? '✓' : '✗';
        const cls = isCorrect ? 'correct' : 'wrong';
        const text = isCorrect
          ? (isID ? 'Benar! Hebat!' : 'Correct! Great job!')
          : (isID ? 'Coba lagi ya!' : 'Try again!');

        overlay.innerHTML = `<div class="feedback-badge ${cls}">${symbol}</div><div class="feedback-label ${cls}">${escapeHtml(text)}</div>`;
        overlay.classList.add('show');
        state.isTransitioning = true;

        quizOverlayTimer = setTimeout(() => {
          quizOverlayTimer = null;
          overlay.classList.remove('show');
          state.isTransitioning = false;
          if (onDone) onDone();
        }, isCorrect ? 880 : 750);
      }

      function skipQuizStep() {
        if (state.isTransitioning) return;
        playPop();
        if (steps[state.step]?.type === 'spellName') {
          autoCompleteSpelling();
        }
        state.quiz = null;
        state.selectedAnswer = null;
        state.quizWrong = false;
        state.litItems.clear();

        if (state.step + 1 >= steps.length) {
          state.completed = true;
          state.candlesLit = true;
          rebuildCake();
          playCelebration();
        } else {
          state.step++;
        }
        render();
      }

      function checkQuizAnswer() {
        if (!state.quiz || state.selectedAnswer === null || state.isTransitioning) return;
        if (isQuizAnswerCorrect(state.quiz, state.selectedAnswer)) {
          playConfirm();
          showQuizOverlay(true, () => {
            state.quiz = null;
            state.selectedAnswer = null;
            state.quizWrong = false;
            state.litItems.clear();

            if (state.step + 1 >= steps.length) {
              state.completed = true;
              state.candlesLit = true;
              rebuildCake();
              playCelebration();
            } else {
              state.step++;
            }
            render();
          });
        } else {
          playWrong();
          state.quizWrong = true;
          showQuizOverlay(false, () => {
            render();
          });
        }
      }

      function resetGame() {
        micStatusMsg = '';
        stopMic();
        lastSigs = null;
        clearQuizOverlay();
        state.started = false;
        state.step = 0;
        lastRenderedStep = -1;
        state.completed = false;
        state.candlesLit = true;
        state.quiz = null;
        state.quizDeck = [];
        state.lastQuizMode = '';
        state.selectedAnswer = null;
        state.quizWrong = false;
        state.litItems.clear();
        state.optionPage = 0;
        state.lastThemeIconId = '';
        state.spellNameSource = '';
        state.nameTarget = [];
        state.spellTiles = [];
        state.nameDecor = [];
        state.spellShowHint = false;
        state.candleCount = null;
        lastPlacedLetterAngle = 0;
        smoke2d = [];
        smokeParticles = [];
        state.tiers.forEach((t, i) => {
          t.shape = 'round';
          t.flavor = null;
          t.filling = null;
          t.cream = null;
          t.topping = null;
          t.unlocked = i === 0;
        });
        const startNameInput = document.getElementById('startNameInput');
        if (startNameInput) startNameInput.value = ['Teman', 'Friend'].includes(state.childName) ? '' : state.childName;
        rebuildCake();
        render();
      }
