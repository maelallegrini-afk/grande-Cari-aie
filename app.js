/* ==========================================================================
   LA GRANDE CARIÇAIE — Guide interactif de la nidification
   ========================================================================== */

(() => {
  'use strict';

  /* ---------- STATE ---------- */
  const state = {
    completed: {
      order: false,
      songs: false,
      quiz: false,
      tier: false,
      bilan: false,
    },
    quizScore: 0,
    quizAnswered: 0,
    bingoChecked: new Set(),
    selectedPledgeId: 'distance',
    familyName: '',
  };

  /* ---------- HELPERS ---------- */
  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function updateGlobalProgress() {
    const doneCount = Object.values(state.completed).filter(Boolean).length;
    const pill = document.getElementById('progressPill');
    const counter = document.getElementById('challengeCounter');
    counter.textContent = `${doneCount} / 5 défis`;
    pill.classList.remove('pulse');
    void pill.offsetWidth;
    pill.classList.add('pulse');
    setTimeout(() => pill.classList.remove('pulse'), 550);
    updateDiplomaUI();
  }

  function setBadgeDone(id, text = 'Réussi ✓') {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.classList.add('is-done');
  }

  /* ---------- SCROLL PROGRESS ---------- */
  function initScrollProgress() {
    const fill = document.getElementById('scrollFill');
    const onScroll = () => {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
      fill.style.width = `${pct}%`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- 1. HISTORY TIMELINE ---------- */
  function initTimeline() {
    const items = document.querySelectorAll('#historyTimeline .timeline-item');
    items.forEach((item) => {
      const btn = item.querySelector('.timeline-trigger');
      btn.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');
        items.forEach((other) => {
          other.classList.remove('is-open');
          other.querySelector('.timeline-trigger').setAttribute('aria-expanded', 'false');
        });
        if (!isOpen) {
          item.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /* ---------- 2. HABITATS EXPLORER ---------- */
  const HABITATS = {
    roseliere: {
      title: '🌾 La roselière et les laîches (Carex)',
      desc: 'Les tiges serrées des roseaux forment un véritable labyrinthe protecteur. Certains oiseaux suspendent leur nid entre plusieurs tiges, d’autres le cachent tout près du sol humide.',
      birds: 'Panure à moustaches, Rousserolle effarvatte, Butor étoilé, Héron pourpré.',
      risk: '⚠️ Très sensible aux sorties de sentiers, au bruit et aux chiens qui pénètrent dans les roseaux.',
    },
    eau: {
      title: '🌊 L’eau libre et les bordures aquatiques',
      desc: 'Sur les eaux calmes des baies et lagunes, certains oiseaux construisent d’ingénieux nids flottants faits de plantes aquatiques, ancrés aux roseaux pour ne pas dériver.',
      birds: 'Grèbe huppé, Foulque macroule, Cygne tuberculé, Grèbe castagneux.',
      risk: '⚠️ Sensible aux vagues des bateaux, aux paddles/kayaks trop proches des roselières et aux baignades en zone protégée.',
    },
    greves: {
      title: '🪨 Les grèves de sable et de galets',
      desc: 'Ici, pas de nid douillet ! Les œufs tachetés sont pondus directement dans une minuscule cuvette de gravier : ils ressemblent à s’y méprendre à de simples cailloux.',
      birds: 'Petit Gravelot, Sterne pierregarin (sur radeaux/îlots).',
      risk: '⚠️ Danger extrême de piétinement involontaire : on peut écraser une couvée sans même l’avoir vue !',
    },
    foret: {
      title: '🌳 Les forêts alluviales et berges sableuses',
      desc: 'Les vieux arbres (chênes, saules, aulnes) offrent des loges et cavités idéales, tandis que les talus sableux au bord des canaux abritent de profonds terriers creusés dans la terre.',
      birds: 'Sittelle torchepot, Pic épeiche, Martin-pêcheur d’Europe (terrier dans la berge).',
      risk: '⚠️ Sensible aux dérangements répétés au pied des arbres ou des berges pendant le nourrissage.',
    },
  };

  function initHabitats() {
    const tabs = document.querySelectorAll('.habitat-tab');
    const panel = document.getElementById('habitatPanel');

    const renderHabitat = (key) => {
      const h = HABITATS[key];
      panel.innerHTML = `
        <h4>${h.title}</h4>
        <p>${h.desc}</p>
        <div class="habitat-meta">
          <div><strong>🐦 Qui y niche ?</strong> ${h.birds}</div>
          <div class="habitat-risk">${h.risk}</div>
        </div>
      `;
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => {
          t.classList.remove('is-active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('is-active');
        tab.setAttribute('aria-selected', 'true');
        renderHabitat(tab.dataset.habitat);
      });
    });

    renderHabitat('roseliere');
  }

  /* ---------- 3. NESTING STAGES ORDERING ACTIVITY ---------- */
  const NESTING_STAGES = [
    {
      id: 1,
      title: 'La parade nuptiale',
      caption: 'Chants et danses printanières pour former un couple et choisir un territoire.',
      img: 'assets/images/stage1_parade.jpg',
    },
    {
      id: 2,
      title: 'La construction du nid',
      caption: 'Brins de roseaux, herbes et mousse sont tissés patiemment à l’abri des regards.',
      img: 'assets/images/stage2_nid.jpg',
    },
    {
      id: 3,
      title: 'La ponte et la couvaison',
      caption: 'Les œufs doivent rester bien au chaud jour et nuit : le moindre dérangement les met en danger.',
      img: 'assets/images/stage3_couvaison.jpg',
    },
    {
      id: 4,
      title: 'Le nourrissage des oisillons',
      caption: 'Les parents font des centaines d’allers-retours par jour pour apporter insectes et larves.',
      img: 'assets/images/stage4_nourrissage.jpg',
    },
    {
      id: 5,
      title: 'L’envol des jeunes',
      caption: 'Premiers battements d’ailes hors du nid ! Les jeunes restent encore fragiles plusieurs jours.',
      img: 'assets/images/stage5_envol.jpg',
    },
  ];

  function initOrderActivity() {
    const listEl = document.getElementById('orderList');
    const checkBtn = document.getElementById('checkOrderBtn');
    const shuffleBtn = document.getElementById('shuffleOrderBtn');
    const feedbackEl = document.getElementById('orderFeedback');

    let currentOrder = [];
    let selectedIdx = null;
    let verifiedMap = null;

    const createShuffledOrder = () => {
      let shuffled = shuffleArray(NESTING_STAGES);
      // Ensure it is visibly scrambled (at most 1 item in its final spot)
      let guard = 0;
      while (shuffled.filter((s, i) => s.id === i + 1).length > 1 && guard < 20) {
        shuffled = shuffleArray(NESTING_STAGES);
        guard++;
      }
      return shuffled;
    };

    const renderList = () => {
      listEl.innerHTML = '';
      currentOrder.forEach((stage, idx) => {
        const card = document.createElement('div');
        card.className = 'order-card';
        if (selectedIdx === idx) card.classList.add('is-selected');
        if (verifiedMap) {
          card.classList.add(verifiedMap[idx] ? 'is-correct' : 'is-wrong');
        }

        card.innerHTML = `
          <div class="order-pos">${idx + 1}</div>
          <img src="${stage.img}" alt="${stage.title}" class="order-thumb" loading="lazy">
          <div class="order-info">
            <strong>${stage.title}</strong>
            <span>${stage.caption}</span>
          </div>
          <div class="order-controls">
            <button type="button" class="move-btn" data-dir="-1" aria-label="Monter ${stage.title}" ${idx === 0 ? 'disabled' : ''}>↑</button>
            <button type="button" class="move-btn" data-dir="1" aria-label="Descendre ${stage.title}" ${idx === currentOrder.length - 1 ? 'disabled' : ''}>↓</button>
          </div>
        `;

        // Tap card to select & swap with another card
        card.addEventListener('click', (e) => {
          if (e.target.closest('.move-btn')) return;
          verifiedMap = null;
          feedbackEl.hidden = true;
          if (selectedIdx === null) {
            selectedIdx = idx;
          } else if (selectedIdx === idx) {
            selectedIdx = null;
          } else {
            [currentOrder[selectedIdx], currentOrder[idx]] = [currentOrder[idx], currentOrder[selectedIdx]];
            selectedIdx = null;
          }
          renderList();
        });

        card.querySelectorAll('.move-btn').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const dir = Number(btn.dataset.dir);
            const target = idx + dir;
            if (target < 0 || target >= currentOrder.length) return;
            [currentOrder[idx], currentOrder[target]] = [currentOrder[target], currentOrder[idx]];
            selectedIdx = null;
            verifiedMap = null;
            feedbackEl.hidden = true;
            renderList();
          });
        });

        listEl.appendChild(card);
      });
    };

    checkBtn.addEventListener('click', () => {
      selectedIdx = null;
      verifiedMap = currentOrder.map((stage, idx) => stage.id === idx + 1);
      const rightCount = verifiedMap.filter(Boolean).length;
      renderList();

      feedbackEl.hidden = false;
      if (rightCount === NESTING_STAGES.length) {
        feedbackEl.className = 'feedback-box is-success';
        feedbackEl.innerHTML = '🎉 <strong>Bravo ! Tout est dans le bon ordre !</strong><br>De la parade nuptiale à l’envol, il faut souvent entre <strong>5 et 8 semaines</strong> de calme absolu pour qu’une nichée réussisse.';
        if (!state.completed.order) {
          state.completed.order = true;
          setBadgeDone('badge-order');
          updateGlobalProgress();
        }
      } else {
        feedbackEl.className = 'feedback-box is-error';
        feedbackEl.innerHTML = `<strong>${rightCount} étape${rightCount > 1 ? 's' : ''} bien placée${rightCount > 1 ? 's' : ''} sur 5.</strong><br>Les cartes vertes sont déjà au bon endroit : ajustez les cartes rouges et réessayez !`;
      }
    });

    shuffleBtn.addEventListener('click', () => {
      currentOrder = createShuffledOrder();
      selectedIdx = null;
      verifiedMap = null;
      feedbackEl.hidden = true;
      renderList();
    });

    currentOrder = createShuffledOrder();
    renderList();
  }

  /* ---------- 4. BIRD SONG MATCHING ACTIVITY (3 SPECIES) ---------- */
  const SONG_BIRDS = [
    {
      id: 'coucou',
      name: 'Coucou gris',
      latin: 'Cuculus canorus',
      img: 'assets/images/bird_coucou.jpg',
      audio: 'assets/audio/coucou_gris.wav',
      clue: 'Deux notes claires qui descendent : « Cou-cou ! »',
      fact: 'Le Coucou gris chante au printemps dans les arbres qui bordent la Grande Cariçaie. Il ne bâtit pas de nid : la femelle pond discrètement dans celui de la Rousserolle effarvatte !',
    },
    {
      id: 'butor',
      name: 'Butor étoilé',
      latin: 'Botaurus stellaris',
      img: 'assets/images/bird_butor.jpg',
      audio: 'assets/audio/butor_etoile.wav',
      clue: 'Un « bouuum » très grave, comme souffler dans une bouteille.',
      fact: 'Fantôme camouflé des roselières, le Butor étoilé émet un mugissement grave audible jusqu’à 5 km ! Il a besoin de grandes roselières calmes et intactes.',
    },
    {
      id: 'martin',
      name: 'Martin-pêcheur',
      latin: 'Alcedo atthis',
      img: 'assets/images/bird_martin.jpg',
      audio: 'assets/audio/martin_pecheur.wav',
      clue: 'Cris très aigus et rapides (« tsii-tsii ! ») au ras de l’eau.',
      fact: 'Flèche turquoise des canaux et rives du lac de Neuchâtel, le Martin-pêcheur lance son sifflement aigu en plein vol pour avertir ses congénères de sa présence.',
    },
  ];

  // Lightweight Web Audio API fallback synthesizer in case local WAV playback is blocked
  function playFallbackSynth(birdId, onEnded) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      onEnded();
      return { stop: () => {} };
    }
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.value = 0.28;
    master.connect(ctx.destination);

    let totalDur = 3.2;
    if (birdId === 'coucou') {
      [0.15, 1.55].forEach((t0) => {
        [[t0, 690, 0.14], [t0 + 0.26, 550, 0.21]].forEach(([st, f, d]) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now + st);
          g.gain.setValueAtTime(0.001, now + st);
          g.gain.linearRampToValueAtTime(0.9, now + st + 0.03);
          g.gain.exponentialRampToValueAtTime(0.001, now + st + d);
          osc.connect(g).connect(master);
          osc.start(now + st);
          osc.stop(now + st + d + 0.02);
        });
      });
      totalDur = 2.4;
    } else if (birdId === 'butor') {
      [0.2, 1.7].forEach((t0) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(158, now + t0);
        g.gain.setValueAtTime(0.001, now + t0);
        g.gain.linearRampToValueAtTime(0.95, now + t0 + 0.12);
        g.gain.exponentialRampToValueAtTime(0.001, now + t0 + 0.52);
        osc.connect(g).connect(master);
        osc.start(now + t0);
        osc.stop(now + t0 + 0.55);
      });
      totalDur = 2.5;
    } else {
      [0.15, 0.32, 1.25, 1.40, 1.56].forEach((t0) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(5300, now + t0);
        osc.frequency.linearRampToValueAtTime(4650, now + t0 + 0.09);
        g.gain.setValueAtTime(0.001, now + t0);
        g.gain.linearRampToValueAtTime(0.55, now + t0 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + t0 + 0.095);
        osc.connect(g).connect(master);
        osc.start(now + t0);
        osc.stop(now + t0 + 0.11);
      });
      totalDur = 1.9;
    }

    const timer = setTimeout(() => {
      ctx.close().catch(() => {});
      onEnded();
    }, totalDur * 1000);

    return {
      stop: () => {
        clearTimeout(timer);
        ctx.close().catch(() => {});
      },
    };
  }

  function initSongsActivity() {
    const bankEl = document.getElementById('soundBank');
    const gridEl = document.getElementById('birdMatchGrid');
    const hintEl = document.getElementById('songSelectionHint');
    const checkBtn = document.getElementById('checkSongsBtn');
    const resetBtn = document.getElementById('resetSongsBtn');
    const feedbackEl = document.getElementById('songsFeedback');

    const letters = ['A', 'B', 'C'];
    // Shuffle the order of sounds A/B/C so it's a real game!
    const soundOrder = shuffleArray(SONG_BIRDS).map((bird, i) => ({
      letter: letters[i],
      birdId: bird.id,
      audioSrc: bird.audio,
      clue: bird.clue,
    }));

    const birdCardsOrder = [...SONG_BIRDS];
    let selectedLetter = null;
    const assignments = {}; // birdId -> letter ('A'|'B'|'C')
    let verified = false;

    let activeAudio = null;
    let activeFallback = null;
    let playingLetter = null;

    const stopAllAudio = () => {
      if (activeAudio) {
        activeAudio.pause();
        activeAudio.currentTime = 0;
        activeAudio = null;
      }
      if (activeFallback) {
        activeFallback.stop();
        activeFallback = null;
      }
      playingLetter = null;
      renderSoundBank();
    };

    const togglePlay = (soundItem) => {
      if (playingLetter === soundItem.letter) {
        stopAllAudio();
        return;
      }
      stopAllAudio();
      playingLetter = soundItem.letter;
      selectedLetter = soundItem.letter;
      updateSelectionBanner();
      renderSoundBank();

      const audio = new Audio(soundItem.audioSrc);
      activeAudio = audio;
      audio.addEventListener('ended', () => {
        playingLetter = null;
        activeAudio = null;
        renderSoundBank();
      });
      audio.play().catch(() => {
        // Fallback to Web Audio API if WAV file fails to load
        activeAudio = null;
        activeFallback = playFallbackSynth(soundItem.birdId, () => {
          playingLetter = null;
          activeFallback = null;
          renderSoundBank();
        });
      });
    };

    const updateSelectionBanner = () => {
      if (selectedLetter) {
        hintEl.innerHTML = `🎯 <strong>Chant ${selectedLetter} sélectionné !</strong> Touchez maintenant l’oiseau qui correspond ci-dessous.`;
      } else {
        hintEl.innerHTML = '👆 Touchez <strong>Chant A</strong>, <strong>B</strong> ou <strong>C</strong>, puis choisissez son oiseau ci-dessous.';
      }
    };

    const renderSoundBank = () => {
      bankEl.innerHTML = '';
      soundOrder.forEach((s) => {
        const isPlaying = playingLetter === s.letter;
        const isSelected = selectedLetter === s.letter;
        const card = document.createElement('div');
        card.className = `sound-card${isSelected ? ' is-selected' : ''}${isPlaying ? ' is-playing' : ''}`;
        card.dataset.letter = s.letter;

        card.innerHTML = `
          <button type="button" class="play-btn" aria-label="${isPlaying ? 'Arrêter' : 'Écouter'} le chant ${s.letter}">
            ${isPlaying ? '❚❚' : '▶'}
          </button>
          <div class="sound-meta">
            <div class="sound-title-row">
              <span class="letter-pill letter-pill--${s.letter}">Chant ${s.letter}</span>
              <span class="sound-label">${isPlaying ? 'Écoute en cours…' : 'Écouter &amp; choisir'}</span>
            </div>
            <div class="sound-clue">💡 ${s.clue}</div>
          </div>
          <div class="wave-bars" aria-hidden="true">
            <span></span><span></span><span></span><span></span>
          </div>
        `;

        card.querySelector('.play-btn').addEventListener('click', (e) => {
          e.stopPropagation();
          togglePlay(s);
        });

        card.addEventListener('click', () => {
          selectedLetter = s.letter;
          verified = false;
          feedbackEl.hidden = true;
          updateSelectionBanner();
          renderSoundBank();
          renderBirdGrid();
        });

        bankEl.appendChild(card);
      });
    };

    const renderBirdGrid = () => {
      gridEl.innerHTML = '';
      birdCardsOrder.forEach((bird) => {
        const assignedLetter = assignments[bird.id] || null;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'bird-match-card';

        if (verified && assignedLetter) {
          const correctLetter = soundOrder.find((s) => s.birdId === bird.id).letter;
          card.classList.add(assignedLetter === correctLetter ? 'is-correct' : 'is-wrong');
        }

        card.innerHTML = `
          ${assignedLetter ? `<span class="assigned-tag letter-pill--${assignedLetter}">Chant ${assignedLetter}</span>` : ''}
          <img src="${bird.img}" alt="${bird.name}" loading="lazy">
          <span class="bird-match-name">${bird.name}</span>
          <span class="bird-match-latin">${bird.latin}</span>
        `;

        card.addEventListener('click', () => {
          verified = false;
          feedbackEl.hidden = true;
          if (!selectedLetter) {
            // If user taps an already-tagged bird with no letter selected, remove its tag
            if (assignments[bird.id]) {
              delete assignments[bird.id];
              renderBirdGrid();
            } else {
              hintEl.innerHTML = '🔊 Écoutez ou touchez d’abord <strong>Chant A, B ou C</strong> juste au-dessus !';
            }
            return;
          }
          // Remove this letter from any other bird first (1-to-1 matching)
          Object.keys(assignments).forEach((k) => {
            if (assignments[k] === selectedLetter) delete assignments[k];
          });
          assignments[bird.id] = selectedLetter;
          // Auto-select next unassigned letter for super smooth mobile flow!
          const used = new Set(Object.values(assignments));
          selectedLetter = letters.find((l) => !used.has(l)) || null;
          updateSelectionBanner();
          renderSoundBank();
          renderBirdGrid();
        });

        gridEl.appendChild(card);
      });
    };

    checkBtn.addEventListener('click', () => {
      if (Object.keys(assignments).length < 3) {
        feedbackEl.hidden = false;
        feedbackEl.className = 'feedback-box is-info';
        feedbackEl.innerHTML = 'Associez les <strong>3 chants (A, B et C)</strong> aux 3 oiseaux avant de vérifier !';
        return;
      }

      verified = true;
      renderBirdGrid();
      let correct = 0;
      soundOrder.forEach((s) => {
        if (assignments[s.birdId] === s.letter) correct++;
      });

      feedbackEl.hidden = false;
      if (correct === 3) {
        feedbackEl.className = 'feedback-box is-success';
        feedbackEl.innerHTML = `
          🎵 <strong>3 sur 3 ! Quelle oreille de naturaliste !</strong>
          <ul style="margin:8px 0 0;padding-left:18px;font-size:0.82rem;">
            ${SONG_BIRDS.map((b) => `<li><strong>${b.name}</strong> : ${b.fact}</li>`).join('')}
          </ul>
        `;
        if (!state.completed.songs) {
          state.completed.songs = true;
          setBadgeDone('badge-songs');
          updateGlobalProgress();
        }
      } else {
        feedbackEl.className = 'feedback-box is-error';
        feedbackEl.innerHTML = `<strong>${correct} bonne${correct > 1 ? 's' : ''} association${correct > 1 ? 's' : ''} sur 3.</strong> Réécoutez les chants en rouge et lisez les petits indices sonores !`;
      }
    });

    resetBtn.addEventListener('click', () => {
      stopAllAudio();
      Object.keys(assignments).forEach((k) => delete assignments[k]);
      selectedLetter = null;
      verified = false;
      feedbackEl.hidden = true;
      updateSelectionBanner();
      renderSoundBank();
      renderBirdGrid();
    });

    renderSoundBank();
    renderBirdGrid();
  }

  /* ---------- 5. BEHAVIOR QUIZ (4 SCENARIOS) ---------- */
  const QUIZ_SCENARIOS = [
    {
      emoji: '🐣',
      question: 'Je vois un oiseau avec ses petits près du sentier, je dois…',
      options: [
        { text: 'M’approcher doucement pour prendre une belle photo de près.', correct: false },
        { text: 'M’arrêter, observer silencieusement à distance et m’éloigner calmement.', correct: true },
        { text: 'Leur lancer quelques miettes de pain pour les aider à grandir.', correct: false },
      ],
      explanation: 'Garder ses distances évite la panique qui sépare les petits de leurs parents. Et le pain est très mauvais pour la santé des oiseaux (carences et pollution de l’eau) !',
    },
    {
      emoji: '🐕',
      question: 'Nous promenons notre chien très gentil et obéissant dans la réserve…',
      options: [
        { text: 'On peut le lâcher s’il revient dès qu’on l’appelle.', correct: false },
        { text: 'On le laisse courir uniquement sur la plage de galets.', correct: false },
        { text: 'On le garde en laisse sur les sentiers balisés, toute l’année.', correct: true },
      ],
      explanation: 'Même le chien le plus doux est perçu comme un prédateur par les oiseaux nicheurs. Un seul passage dans les roseaux ou sur les galets peut provoquer l’abandon d’un nid !',
    },
    {
      emoji: '🥾',
      question: 'Un petit chemin non balisé mène vers une jolie crique dans les roseaux…',
      options: [
        { text: 'On reste strictement sur les sentiers et passerelles balisés.', correct: true },
        { text: 'On peut y passer si on marche sur la pointe des pieds.', correct: false },
        { text: 'On y va seulement si aucun oiseau n’est visible.', correct: false },
      ],
      explanation: 'Les nids de la Grande Cariçaie sont si bien camouflés qu’on ne les voit souvent qu’au dernier moment. Rester sur les sentiers officiels garantit des zones de quiétude vitales.',
    },
    {
      emoji: '🪶',
      question: 'Nous trouvons un jeune oiseau déjà plumé au sol près d’un buisson…',
      options: [
        { text: 'On le ramène à la maison dans une boîte pour le nourrir.', correct: false },
        { text: 'On ne le touche pas et on s’éloigne : ses parents le surveillent souvent tout près.', correct: true },
        { text: 'On le dépose dans un nid vide dans l’arbre le plus proche.', correct: false },
      ],
      explanation: 'Beaucoup de jeunes oiseaux quittent le nid avant de savoir parfaitement voler : leurs parents continuent de les nourrir au sol. On n’intervient que s’il est blessé ou en danger immédiat (route, chat), en contactant un centre de soins.',
    },
  ];

  function initBehaviorQuiz() {
    const container = document.getElementById('behaviorQuiz');
    const badge = document.getElementById('badge-quiz');

    QUIZ_SCENARIOS.forEach((q, qIndex) => {
      const card = document.createElement('article');
      card.className = 'quiz-card';
      card.innerHTML = `
        <div class="quiz-q-head">
          <span class="quiz-emoji" aria-hidden="true">${q.emoji}</span>
          <p class="quiz-question">${qIndex + 1}. ${q.question}</p>
        </div>
        <div class="quiz-options"></div>
        <div class="quiz-explain" hidden></div>
      `;

      const optsWrap = card.querySelector('.quiz-options');
      const explainEl = card.querySelector('.quiz-explain');
      let answered = false;

      q.options.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quiz-opt';
        btn.textContent = opt.text;

        btn.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          state.quizAnswered++;

          const allBtns = optsWrap.querySelectorAll('.quiz-opt');
          allBtns.forEach((b, idx) => {
            b.disabled = true;
            if (q.options[idx].correct) b.classList.add('is-right');
          });

          explainEl.hidden = false;
          if (opt.correct) {
            state.quizScore++;
            explainEl.className = 'quiz-explain';
            explainEl.innerHTML = `✅ <strong>Exactement !</strong> ${q.explanation}`;
          } else {
            btn.classList.add('is-wrong');
            explainEl.className = 'quiz-explain is-warn';
            explainEl.innerHTML = `💡 <strong>Pas tout à fait !</strong> ${q.explanation}`;
          }

          badge.textContent = `${state.quizScore} / ${QUIZ_SCENARIOS.length}`;
          if (state.quizAnswered === QUIZ_SCENARIOS.length && !state.completed.quiz) {
            state.completed.quiz = true;
            setBadgeDone('badge-quiz', `${state.quizScore}/4 ✓`);
            updateGlobalProgress();
          }
        });

        optsWrap.appendChild(btn);
      });

      container.appendChild(card);
    });
  }

  /* ---------- 6. RARITY TIER LIST (PANURE, CINCLE, SITTELLE) ---------- */
  const TIER_BIRDS = [
    {
      id: 'panure',
      name: 'Panure à moustaches',
      latin: 'Panurus biarmicus',
      img: 'assets/images/bird_panure.jpg',
      correctTier: 'S',
      couples: '50 à 70 couples en Suisse',
      statusLabel: 'Liste rouge : Vulnérable (VU)',
      statusClass: 'redlist-vu',
      desc: 'Oiseau emblématique de la Grande Cariçaie, qui abrite presque toute la population suisse ! Strictement dépendante des vastes roselières préservées.',
    },
    {
      id: 'cincle',
      name: 'Cincle plongeur',
      latin: 'Cinclus cinclus',
      img: 'assets/images/bird_cincle.svg',
      correctTier: 'A',
      couples: '3 000 à 7 000 couples en Suisse',
      statusLabel: 'Non menacé (LC) • Spécialiste',
      statusClass: 'redlist-lc-spec',
      desc: 'Seul passereau capable de plonger et marcher sous l’eau ! Peu commun et localisé aux rivières propres et torrents rapides (absent des eaux calmes des marais).',
    },
    {
      id: 'sittelle',
      name: 'Sittelle torchepot',
      latin: 'Sitta europaea',
      img: 'assets/images/bird_sittelle.jpg',
      correctTier: 'B',
      couples: '90 000 à 130 000 couples en Suisse',
      statusLabel: 'Non menacé (LC) • Commun',
      statusClass: 'redlist-lc',
      desc: 'Championne qui descend les troncs la tête en bas ! Très répandue dans les forêts de feuillus, parcs et forêts riveraines autour du lac de Neuchâtel.',
    },
  ];

  function initTierList() {
    const trayEl = document.getElementById('tierTray');
    const slotBtns = document.querySelectorAll('[data-tier-slot]');
    const rows = document.querySelectorAll('.tier-row');
    const checkBtn = document.getElementById('checkTierBtn');
    const resetBtn = document.getElementById('resetTierBtn');
    const feedbackEl = document.getElementById('tierFeedback');
    const factsEl = document.getElementById('tierFacts');

    // Shuffle initial tray order so the answer isn't obvious
    const trayOrder = shuffleArray(TIER_BIRDS);
    const placements = { S: null, A: null, B: null }; // tier -> birdId
    let selectedBirdId = null;
    let verified = false;

    const getBird = (id) => TIER_BIRDS.find((b) => b.id === id);

    const renderTierUI = () => {
      // Update rows & slots
      rows.forEach((row) => {
        const tier = row.dataset.tier;
        const slot = row.querySelector('.tier-slot');
        const birdId = placements[tier];

        row.classList.remove('is-correct', 'is-wrong');
        if (verified && birdId) {
          const b = getBird(birdId);
          row.classList.add(b.correctTier === tier ? 'is-correct' : 'is-wrong');
        }

        slot.classList.toggle('is-targetable', Boolean(selectedBirdId));

        if (birdId) {
          const b = getBird(birdId);
          slot.innerHTML = `
            <div class="placed-bird">
              <img src="${b.img}" alt="${b.name}">
              <div class="placed-bird-text">
                <strong>${b.name}</strong>
                <small>${b.latin}</small>
              </div>
              <span class="remove-chip">Retirer</span>
            </div>
          `;
        } else {
          slot.innerHTML = `<span class="slot-placeholder">${selectedBirdId ? '👆 Touchez ici pour placer' : 'Touchez un oiseau ci-dessous'}</span>`;
        }
      });

      // Update tray
      const placedIds = new Set(Object.values(placements).filter(Boolean));
      trayEl.innerHTML = '';
      trayOrder.forEach((bird) => {
        const isPlaced = placedIds.has(bird.id);
        const isSelected = selectedBirdId === bird.id;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `tier-token${isSelected ? ' is-selected' : ''}${isPlaced ? ' is-placed' : ''}`;
        btn.innerHTML = `
          <img src="${bird.img}" alt="${bird.name}" loading="lazy">
          <strong>${bird.name}</strong>
        `;
        btn.addEventListener('click', () => {
          verified = false;
          feedbackEl.hidden = true;
          if (isPlaced) {
            // Unplace and select it
            Object.keys(placements).forEach((t) => {
              if (placements[t] === bird.id) placements[t] = null;
            });
            selectedBirdId = bird.id;
          } else {
            selectedBirdId = isSelected ? null : bird.id;
          }
          renderTierUI();
        });
        trayEl.appendChild(btn);
      });
    };

    slotBtns.forEach((slot) => {
      slot.addEventListener('click', () => {
        const tier = slot.dataset.tierSlot;
        verified = false;
        feedbackEl.hidden = true;

        if (selectedBirdId) {
          // Remove from any other tier first
          Object.keys(placements).forEach((t) => {
            if (placements[t] === selectedBirdId) placements[t] = null;
          });
          placements[tier] = selectedBirdId;
          selectedBirdId = null;
          renderTierUI();
        } else if (placements[tier]) {
          // Clicking an already placed bird returns it to tray
          placements[tier] = null;
          renderTierUI();
        }
      });
    });

    const renderFacts = () => {
      factsEl.hidden = false;
      factsEl.innerHTML = `
        <h3 class="sub-heading" style="margin-top:4px;">📊 Chiffres officiels en Suisse (Vogelwarte Sempach)</h3>
        ${TIER_BIRDS.map(
          (b) => `
          <article class="tier-fact-card">
            <img src="${b.img}" alt="${b.name}">
            <div>
              <h4>
                <span>Rang ${b.correctTier} • ${b.name}</span>
                <span class="redlist-pill ${b.statusClass}">${b.statusLabel}</span>
              </h4>
              <p><strong>${b.couples}</strong> — ${b.desc}</p>
            </div>
          </article>
        `
        ).join('')}
      `;
    };

    checkBtn.addEventListener('click', () => {
      const filledCount = Object.values(placements).filter(Boolean).length;
      if (filledCount < 3) {
        feedbackEl.hidden = false;
        feedbackEl.className = 'feedback-box is-info';
        feedbackEl.innerHTML = 'Placez les <strong>3 oiseaux</strong> dans les rangs S, A et B avant de vérifier !';
        return;
      }

      verified = true;
      renderTierUI();

      let right = 0;
      Object.entries(placements).forEach(([tier, birdId]) => {
        if (getBird(birdId).correctTier === tier) right++;
      });

      feedbackEl.hidden = false;
      if (right === 3) {
        feedbackEl.className = 'feedback-box is-success';
        feedbackEl.innerHTML = '🏆 <strong>Classement parfait !</strong> La Panure à moustaches est un vrai trésor de la Grande Cariçaie : avec seulement 50 à 70 couples en Suisse, chaque nid compte !';
        renderFacts();
        if (!state.completed.tier) {
          state.completed.tier = true;
          setBadgeDone('badge-tier');
          updateGlobalProgress();
        }
      } else {
        feedbackEl.className = 'feedback-box is-error';
        feedbackEl.innerHTML = `<strong>${right} oiseau${right > 1 ? 'x' : ''} au bon rang sur 3.</strong> Indice : lequel ne vit presque que dans les grandes roselières comme ici, et lequel vit partout en forêt ?`;
      }
    });

    resetBtn.addEventListener('click', () => {
      placements.S = null;
      placements.A = null;
      placements.B = null;
      selectedBirdId = null;
      verified = false;
      feedbackEl.hidden = true;
      factsEl.hidden = true;
      renderTierUI();
    });

    renderTierUI();
  }

  /* ---------- 7. END-OF-WALK BILAN & DOWNLOADABLE DIPLOMA ---------- */
  const BINGO_ITEMS = [
    { id: 'chant', icon: '🎶', label: 'Un chant d’oiseau entendu dans les roseaux' },
    { id: 'eau', icon: '🦆', label: 'Un oiseau observé sur le lac (grèbe, cygne, canard…)' },
    { id: 'carex', icon: '🌾', label: 'Des roseaux ou des laîches (Carex)' },
    { id: 'passerelle', icon: '🪵', label: 'Une passerelle en bois ou un observatoire' },
    { id: 'indice', icon: '🪶', label: 'Une plume ou des empreintes (sans les ramasser)' },
    { id: 'sentier', icon: '🥾', label: 'Nous sommes restés sur les sentiers balisés !' },
  ];

  const PLEDGES = [
    {
      id: 'distance',
      icon: '🔭',
      text: 'Nous protégeons les nids en restant sur les sentiers et en observant les oiseaux à distance.',
    },
    {
      id: 'share',
      icon: '🗣️',
      text: 'Nous raconterons autour de nous pourquoi la Grande Cariçaie est précieuse au printemps.',
    },
    {
      id: 'quiet',
      icon: '🤫',
      text: 'Lors de nos prochaines balades au lac, nous marcherons calmement et tiendrons les chiens en laisse.',
    },
  ];

  function getRankInfo() {
    const done = Object.values(state.completed).filter(Boolean).length;
    const bingo = state.bingoChecked.size;
    if (done >= 5 && bingo >= 3) return { badge: '🥇 Gardien·ne d’Or de la Cariçaie', level: 3 };
    if (done >= 3 || bingo >= 4) return { badge: '🌿 Naturaliste Confirmé·e', level: 2 };
    return { badge: '🌱 Explorateur·trice Curieux·se', level: 1 };
  }

  function getFormattedDate() {
    try {
      return new Intl.DateTimeFormat('fr-CH', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date());
    } catch {
      return new Date().toLocaleDateString();
    }
  }

  function updateDiplomaUI() {
    const done = Object.values(state.completed).filter(Boolean).length;
    const pledgeObj = PLEDGES.find((p) => p.id === state.selectedPledgeId) || PLEDGES[0];
    const rank = getRankInfo();

    document.getElementById('diplomaRecipient').textContent = state.familyName.trim() || 'Équipe Exploratrice';
    document.getElementById('diplomaRank').textContent = rank.badge;
    document.getElementById('diplomaChallenges').textContent = `${done} / 5`;
    document.getElementById('diplomaBingo').textContent = `${state.bingoChecked.size} / ${BINGO_ITEMS.length}`;
    document.getElementById('diplomaDate').textContent = getFormattedDate();
    document.getElementById('diplomaPledge').textContent = `« ${pledgeObj.text} »`;
  }

  function initBilanSection() {
    const bingoGrid = document.getElementById('bingoGrid');
    const pledgeList = document.getElementById('pledgeList');
    const nameInput = document.getElementById('familyNameInput');
    const downloadBtn = document.getElementById('downloadDiplomaBtn');
    const downloadHint = document.getElementById('downloadHint');

    const checkBilanCompletion = () => {
      if (state.bingoChecked.size >= 1 && !state.completed.bilan) {
        state.completed.bilan = true;
        setBadgeDone('badge-bilan', 'Validé ✓');
        updateGlobalProgress();
      } else {
        updateDiplomaUI();
      }
    };

    // Bingo tiles
    BINGO_ITEMS.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bingo-tile';
      btn.setAttribute('aria-pressed', 'false');
      btn.innerHTML = `<span class="bingo-icon" aria-hidden="true">${item.icon}</span><span>${item.label}</span>`;
      btn.addEventListener('click', () => {
        if (state.bingoChecked.has(item.id)) {
          state.bingoChecked.delete(item.id);
          btn.classList.remove('is-checked');
          btn.setAttribute('aria-pressed', 'false');
        } else {
          state.bingoChecked.add(item.id);
          btn.classList.add('is-checked');
          btn.setAttribute('aria-pressed', 'true');
        }
        checkBilanCompletion();
      });
      bingoGrid.appendChild(btn);
    });

    // Pledge selector
    PLEDGES.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pledge-btn${p.id === state.selectedPledgeId ? ' is-selected' : ''}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(p.id === state.selectedPledgeId));
      btn.innerHTML = `<span aria-hidden="true">${p.icon}</span><span>${p.text}</span>`;
      btn.addEventListener('click', () => {
        state.selectedPledgeId = p.id;
        pledgeList.querySelectorAll('.pledge-btn').forEach((other) => {
          other.classList.remove('is-selected');
          other.setAttribute('aria-checked', 'false');
        });
        btn.classList.add('is-selected');
        btn.setAttribute('aria-checked', 'true');
        updateDiplomaUI();
      });
      pledgeList.appendChild(btn);
    });

    // Family name live update
    nameInput.addEventListener('input', () => {
      state.familyName = nameInput.value;
      updateDiplomaUI();
    });

    // Downloadable PNG Diploma via Canvas (portrait 1080x1440)
    downloadBtn.addEventListener('click', () => {
      renderAndDownloadDiploma();
      downloadHint.textContent = '✅ Diplôme téléchargé ! Merci d’avoir protégé les oiseaux de la Grande Cariçaie.';
    });

    updateDiplomaUI();
  }

  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let curY = y;
    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' ';
      if (ctx.measureText(testLine).width > maxWidth && i > 0) {
        ctx.fillText(line.trim(), x, curY);
        line = words[i] + ' ';
        curY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line.trim()) ctx.fillText(line.trim(), x, curY);
  }

  function renderAndDownloadDiploma() {
    const canvas = document.getElementById('diplomaCanvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    // Background gradient (deep reed green to lake teal)
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#1D4434');
    grad.addColorStop(0.55, '#234E3C');
    grad.addColorStop(1, '#215568');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle cream parchment inner card
    const pad = 64;
    ctx.fillStyle = '#FBF8EE';
    ctx.beginPath();
    ctx.roundRect(pad, pad, W - pad * 2, H - pad * 2, 36);
    ctx.fill();

    // Inner gold decorative border
    ctx.strokeStyle = '#C8882F';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(pad + 24, pad + 24, W - (pad + 24) * 2, H - (pad + 24) * 2, 24);
    ctx.stroke();

    ctx.textAlign = 'center';

    // Top header
    ctx.fillStyle = '#27697E';
    ctx.font = '700 28px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText('RÉSERVE NATURELLE DE LA GRANDE CARIÇAIE', W / 2, 175);

    ctx.fillStyle = '#6E7E75';
    ctx.font = '600 24px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText('Lac de Neuchâtel • Suisse', W / 2, 218);

    // Divider leaf emblem
    ctx.fillStyle = '#234E3C';
    ctx.font = '64px serif';
    ctx.fillText('🌿', W / 2, 315);

    // Main title
    ctx.fillStyle = '#193A2C';
    ctx.font = '700 60px Georgia, serif';
    ctx.fillText('Diplôme de Gardien·ne', W / 2, 415);
    ctx.fillText('des Oiseaux', W / 2, 485);

    ctx.fillStyle = '#55655C';
    ctx.font = '500 28px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText('Décerné avec fierté à', W / 2, 565);

    // Recipient name
    const recipient = state.familyName.trim() || 'Équipe Exploratrice';
    ctx.fillStyle = '#B8721E';
    ctx.font = '700 54px Georgia, serif';
    ctx.fillText(recipient, W / 2, 645);

    // Rank pill
    const rank = getRankInfo();
    ctx.fillStyle = '#234E3C';
    ctx.beginPath();
    ctx.roundRect(W / 2 - 310, 695, 620, 74, 37);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 30px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText(rank.badge, W / 2, 743);

    // Metrics boxes
    const done = Object.values(state.completed).filter(Boolean).length;
    const metrics = [
      { v: `${done} / 5`, l: 'Défis réussis' },
      { v: `${state.bingoChecked.size} / 6`, l: 'Indices repérés' },
      { v: getFormattedDate(), l: 'Date de visite' },
    ];
    metrics.forEach((m, i) => {
      const boxW = 250;
      const startX = 140 + i * 275;
      ctx.fillStyle = '#EFECE0';
      ctx.beginPath();
      ctx.roundRect(startX, 835, boxW, 138, 22);
      ctx.fill();

      ctx.fillStyle = '#234E3C';
      ctx.font = '700 38px Georgia, serif';
      ctx.fillText(m.v, startX + boxW / 2, 900);

      ctx.fillStyle = '#4E5E55';
      ctx.font = '600 22px "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillText(m.l, startX + boxW / 2, 944);
    });

    // Pledge quote
    const pledgeObj = PLEDGES.find((p) => p.id === state.selectedPledgeId) || PLEDGES[0];
    ctx.fillStyle = '#234E3C';
    ctx.font = '700 26px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText('NOTRE PROMESSE POUR LA NIDIFICATION', W / 2, 1060);

    ctx.fillStyle = '#384840';
    ctx.font = 'italic 30px Georgia, serif';
    wrapCanvasText(ctx, `« ${pledgeObj.text} »`, W / 2, 1118, 760, 44);

    // Footer credit
    ctx.fillStyle = '#7D8C83';
    ctx.font = '500 22px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText('Merci de protéger le plus grand marais lacustre de Suisse !', W / 2, 1300);

    const link = document.createElement('a');
    link.download = 'diplome-grande-caricaie.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  /* ---------- INIT ALL ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    initScrollProgress();
    initTimeline();
    initHabitats();
    initOrderActivity();
    initSongsActivity();
    initBehaviorQuiz();
    initTierList();
    initBilanSection();
  });
})();
