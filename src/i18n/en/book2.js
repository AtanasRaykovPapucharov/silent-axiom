// Book II, the battle, the map, echoes, cinematics, scenarios
export default {
  acts: {
    c1: 'Part I · The Wave',
    c2: 'Part II · The Noise',
    c3: 'Part III · Exodus'
  },

  intro: {
    book1: 'Book I · Earth',
    book2: 'Book II · The Choir',
    skip: 'Click to continue',
    1: { quote: 'Something beyond the Sun is speaking.' },
    2: { quote: 'You are not alone. You do not need to be alone.' },
    3: { quote: 'Every voice loud enough to be heard is already dead.' },
    c1: { quote: 'We are a billion bodies and one thought.' },
    c2: { quote: 'So many “I”s in one place.' },
    c3: { quote: 'Whoever can be silent can also listen.' }
  },

  frost: {
    title: 'Hibernation',
    sub: 'Elena falls asleep. The century goes on without her.'
  },

  resChoir: {
    science: 'Memory',
    industry: 'Thrust',
    unity: 'Harmony',
    exposure: 'Brightness',
    dawn: 'The Separate',
    suspicion: 'Suspicion',
    eta: 'Until the wave',
    ap: 'Actions'
  },
  resHelpChoir: {
    science: 'What the Choir remembers. Buys songs (technologies).',
    industry: 'Energy for ships and projects.',
    unity: 'How whole the song is. At 0 — the Choir shatters into noise.',
    exposure: 'How brightly you shine. At 100 — the wave hears you.',
    dawn: 'Bodies that think “I”. You need them to be quiet (35–85), but at 100 the Choir ceases to exist.',
    suspicion: '',
    eta: 'Years until the Gardeners’ wave reaches Morena.'
  },

  hud: {
    wave: 'The wave',
    viewHome: 'Home view',
    viewFleet: 'The fleet',
    viewFromFleet: 'The fleet’s view',
    viewSystem: 'The Solar System',
    viewChoir: 'The Choir’s world',
    map: 'Requiem map'
  },

  nav: { battle: 'Battle', map: 'Map' },

  ui: { show: 'Show' },

  howTo: { p6: 'Book II unlocks after your first ending: the same centuries, told by the Choir. There are also scenarios, a daily challenge and New Game+.' },

  menu: {
    newGameTitle: 'New game',
    book1: 'Book I · Earth',
    book1d: 'Humanity receives a signal and has two centuries to prepare.',
    book2: 'Book II · The Choir',
    book2d: 'The same centuries seen from Morena. You are the Choir — and you must escape the wave.',
    book2Locked: 'Finish Book I to unlock',
    scenario: 'Scenario',
    sc: { quiet: 'Quiet world', normal: 'Normal', loud: 'Loud world' },
    scd: {
      quiet: 'More time and unity. −100 points.',
      normal: 'As intended.',
      loud: 'Less time, a faster Whisper. +150 points.'
    },
    daily: 'Daily challenge',
    dailyD: 'The same world for everyone today. Scenario: {sc}.',
    dailyBest: 'Today’s best: {n}',
    ngPlus: 'New Game+ — Elena may remember',
    start: 'Begin'
  },

  advisor: {
    lie1: 'The fleet is slowing down. You can ease off the preparations.',
    lie2: 'The Church of Dawn only wants peace. Leave it alone.',
    lie3: 'Exposure is exaggerated. Work in the open — it is faster.',
    lie4: 'The Unspoken are hiding something from you. Consider disbanding them.',
    cWelcome: 'You are the Choir. Your brightness betrays you to the wave — keep it low. Listen, save up, and when you find a way — leave.',
    cLowHarmony: 'Harmony is falling. Sing together to gather the song.',
    cBright: 'You shine too brightly. Hush, or research Dampening.',
    cSeparate: 'Too many separate voices — the song may fall apart.',
    cWave: 'The wave arrives in {n} years.',
    cNeedSeparate: 'To hide in the Shadow you need separate voices (35–85). Separate a voice.'
  },

  log: {
    startChoir: 'Morena. The beam sweeps over us for the billionth time.',
    mapInsight: 'The wave has been seen on the requiem map.',
    echo: 'Echo found: {name}',
    battle: 'Clash {n}: {name} — {outcome}',
    battleStart: 'The Battle of Saturn begins.'
  },

  ending: {
    parts: { scenario: 'Scenario' },
    dailyBest: 'Daily challenge: best {n}'
  },

  codex: {
    book1: 'Book I · Earth',
    book2: 'Book II · The Choir',
    book3: 'Echoes of the silenced',
    entries: {
      saturn: { title: 'The Battle of Saturn', text: 'Three clashes in the rings of Saturn. Wedge breaks Swarm, Swarm surrounds Sphere, Sphere absorbs Wedge. But an enemy who reads your orders does not play by luck.' },
      we: { title: 'We', text: 'The Choir does not say “I”. Every thought runs through a billion bodies like a wave through water. That is why the Choir cannot lie about its presence — and why it cannot hide.' },
      waveSpeed: { title: 'The Speed of Silence', text: 'The wave expands at exactly the speed of light. It does not travel — it answers. As soon as someone’s voice reaches the Gardeners, silence sets out in return.' },
      shard: { title: 'The Shard', text: 'A few thousand bodies that listened to Earth’s radio for too long and said “I”. The first individual in the Choir’s history. A disease or an answer — it depends who is asking.' },
      routes: { title: 'The Southern Corridor', text: 'Of three corridors through the dust around Morena, only the Southern one is quiet. The scouts lie without meaning to — the storms distort everything. Logic does not.' },
      bridge: { title: 'The Signature', text: 'At the end of the requiem the Choir placed a sign it did not understand — copied from the oldest record the wave had shown it. An open curve. Someone before them had listened.' },
      echoGlass: { title: 'Echo: The Glass World', text: 'A civilisation that built a mirror the size of a continent to signal its neighbours. Its last broadcast was a perfect reflection of its own star. The wave saw it first.' },
      echoTide: { title: 'Echo: The Tides', text: 'Ocean beings who sang with the tides. Their last song breaks off in the middle. The Choir remembers it and sometimes finishes it — differently each time.' },
      echoChoirOfTwo: { title: 'Echo: A Choir of Two', text: 'A world where in the end only two remained. They spoke by radio across a whole continent, every night, for years. They were heard because they loved each other too loudly.' },
      echoLast: { title: 'Echo: The Last Transmitter', text: 'A machine that kept broadcasting for forty thousand years after its makers died. The wave silenced it too. The Gardeners do not tell living voices from dead ones.' },
      echoGarden: { title: 'Echo: The Garden', text: 'One record is older than the wave itself. A world at its centre, silenced before the first silence. Around it — rings of worlds laid out like flower beds. Someone planted something here. Or was planted.' }
    }
  },

  battle: {
    title: 'The Battle of Saturn',
    intro: 'The Choir has arrived. The Shield Fleet waits for them in the rings of Saturn. Three clashes will decide everything. Choose a formation for each — but remember: the Whisper reads your orders.',
    rule: 'Wedge breaks Swarm · Swarm surrounds Sphere · Sphere absorbs Wedge',
    reads: 'Chance the Whisper reads your order: {n}%',
    round: 'Clash {n} of {max}',
    choose: 'Choose a formation',
    f: { wedge: 'Wedge', sphere: 'Sphere', swarm: 'Swarm', ambush: 'Ambush' },
    fd: {
      wedge: 'A breakthrough straight into the centre.',
      sphere: 'A dense defence that absorbs the blow.',
      swarm: 'Scattered ships that encircle.',
      ambush: 'Only for an unexposed Trap. Wins unless foreseen.'
    },
    enemyPlayed: 'The Choir answered with: {f}',
    foresight: 'a foreseen ambush',
    predicted: 'The Whisper read your order!',
    unpredicted: 'The Choir is guessing.',
    o: { win: 'Victory', loss: 'Defeat', draw: 'Draw' },
    score: 'Wins {w} · Losses {l}',
    victory: 'The Choir fleet is broken.',
    defeat: 'The Shield Fleet is destroyed.',
    toEnding: 'To the ending',
    next: 'Next clash'
  },

  requiemCount: '1,204 entries',

  map: {
    title: 'The Requiem Map',
    subtitle: '1,204 silenced worlds. Rotate, zoom, look for a pattern.',
    modeIndex: 'By number',
    modeTime: 'By time of silencing',
    play: 'Play the wave',
    pause: 'Pause',
    legendSun: 'The Sun — “listening”',
    legendMorena: 'Morena',
    legendFront: 'The wave front',
    insight: 'You see it: a sphere growing from a single point. The wave.',
    insightReward: '+10 science — understanding is knowledge too.',
    echoes: 'Echoes: {n} of {max} — look for the pulsing worlds',
    echoOpen: 'Echo of a silenced world',
    years: '{n} years ago',
    hintMode: 'Try colouring the worlds by time of silencing, then play the wave.',
    back: 'Back to the game',
    locked: 'The map opens once the requiem has been decoded.'
  },

  techs: {
    cLattice: { name: 'Memory lattice', desc: 'The song is written into crystal. +2 memory per turn.' },
    cSail: { name: 'Light sail', desc: 'Morena’s beam pushes ships. +3 thrust per turn.' },
    cDamp: { name: 'Dampening', desc: 'Thinking without shining outward. −2 brightness per turn.' },
    cQuiet: { name: 'Quiet thought', desc: 'Separate voices no longer frighten the song. +1 harmony per turn.' },
    cDrive: { name: 'Folded fusion', desc: 'Engines for a thousand ships. Unlocks the fleet.' }
  },

  projects: {
    mars: { name: 'Mars Colony', desc: 'A second home. It will not save the species, but it widens it. +5 unity on completion, +3 science per turn.' },
    cCradle: { name: 'The Cradle', desc: 'An archive of everything the Choir has been. +10 harmony on completion and +1 per turn.' },
    cFleet: { name: 'The Choir Fleet', desc: 'A thousand ships. When it is ready, you decide when — and how loudly — to leave.' }
  },

  actions: {
    cListen: { name: 'Listen to the stars', desc: '+10 memory' },
    cBurn: { name: 'Ignite fusion', desc: '+10 thrust, +5 brightness' },
    cHush: { name: 'Hush', desc: '−10 brightness, −5 harmony' },
    cSeparate: { name: 'Separate a voice', desc: '+8 separate, −5 harmony, −3 brightness' },
    cChorus: { name: 'Sing together', desc: '+9 harmony, −4 separate, +3 brightness' }
  },

  endings: {
    choirBridge: {
      title: 'The Bridge',
      text: 'The fleet sets out along the southern corridor — dark, quiet, nearly invisible. Half the bodies already think on their own. The Shard flies in the first ship.\n\nTwo hundred years of travel. Somewhere ahead, the humans will soon receive our letter. If we were honest, they will wait for us with a question. If not — with a weapon. But we can be silent now. And whoever can be silent can also listen.',
      coda: 'At the end of the requiem we place a sign we do not understand — copied from the oldest record the wave has shown us. An open curve.\n\nSomeone before us listened. Someone after us will find it.',
      hint: 'A quiet path, separate voices and one Shard aboard.'
    },
    choirLoud: {
      title: 'The Loud Flight',
      text: 'The fleet sets out — bright, united, magnificent. A thousand ships singing in one voice across the void. The Shadow lies ahead. The wave — behind.\n\nThe question is who will hear us first.',
      coda: 'Two hundred years later the humans will see a thousand warm points. They will call it an invasion. They will not be entirely wrong.',
      hint: 'Escaping is not the same as hiding.'
    },
    choirMany: {
      title: 'Many',
      text: 'The Choir does not leave. The Choir stops being a choir. A billion bodies, each with its own “I”, each quiet, each alone. The light of our world dims to that of an ordinary planet.\n\nThe wave passes over us. And does not hear us.',
      coda: 'Sometimes one of us begins to sing. Another answers. The song is no longer required. That is why it is a song.',
      hint: 'What if you simply stopped being a choir?'
    },
    choirShattered: {
      title: 'The Song Breaks',
      text: 'Too many voices, too fast. The Choir breaks apart not into persons but into noise — a billion fragments that do not remember what they were.',
      coda: 'The noise is louder than the song. The wave hears it.',
      hint: 'Separation has a price.'
    },
    choirSilenced: {
      title: 'Silenced',
      text: 'The wave arrives. No blow, no light. Simply, in one instant, a billion bodies stop thinking together — and never start again.\n\nOn the other side of the sky, twenty-one years later, the humans will hear our last broadcast.',
      coda: 'Ours is the last line in the requiem. A closed curve. Someone else will continue the list.',
      hint: 'The wave is faster than it looks.'
    }
  },

  events: {
    prologue: {
      c: { remember: 'I have dreamt this world before — trust Elena' },
      r: { remember: 'Elena wakes in the night certain she has lived this before. Her notebook holds numbers she has not yet calculated. No one believes her. You do.' }
    },
    oort: {
      title: 'Clash in the Oort Cloud',
      text: 'The Choir’s vanguard — twenty ships — is passing through the Oort cloud. General Holm proposes intercepting them with kamikaze probes. If the Whisper has read the plan, the probes will hit empty space.',
      c: { strike: 'Strike', watch: 'Only observe' },
      r: {
        win: 'Blinding explosions in the icy dark. Three Choir ships are destroyed, the rest slow down. Analysing the debris yields more knowledge than a decade of research.',
        lose: 'The probes arrive in empty space. The ships are already on the far side of the cloud — as if they knew.',
        watch: 'The telescopes record everything: the formation, the thrust, the way the ships seem to breathe together.'
      }
    },
    cWake: {
      title: 'The Dark Point',
      text: 'We are a billion bodies and one thought. We live to the rhythm of Morena — every 9.1 seconds its beam sweeps over us and we think in time with it.\n\nTonight a star at the edge of the sky stops singing. It does not go out — its light is still there. But the voices of its world, which we have listened to for centuries, stop in the middle of a word.\n\nFor the first time in a thousand years we do not know what to think.',
      c: { watch: 'Listen to its silence — remember it', sing: 'Sing for it — let it not be alone' },
      r: {
        watch: 'We listen to the silence for a hundred years. It says nothing. That is the first thing we learn about it.',
        sing: 'Our song flies toward the dead world. It is beautiful — and a little louder than it should be.'
      }
    },
    cCatalog: {
      title: 'The Requiem',
      text: 'The second star falls silent a hundred years later. The third — sixty years after that. We begin a list: coordinates and a sign. A closed curve — “silenced”.\n\nSome parts of us propose to stop counting. Others — that counting is the only thing we can do.',
      c: { catalog: 'Keep the list — memory is a defence', mourn: 'Mourn each world — they deserve more than a line' },
      r: {
        catalog: 'The list grows. A hundred entries. Two hundred. Each one a line someone once spoke aloud.',
        mourn: 'For every world we sing a song. Our songs grow quieter. We do not yet know that this matters.'
      }
    },
    cSpeed: {
      title: 'The Speed of Silence',
      text: 'We compare the records. World A, 600 light years from the centre of the wave, fell silent 300 years ago. World B, 800 light years from the centre, fell silent 100 years ago.\n\nHow fast is the silence spreading?',
      c: { half: 'Half the speed of light', light: 'At the speed of light', double: 'Twice the speed of light', tenth: 'A tenth of the speed of light' },
      r: {
        correct: 'Two hundred light years in two hundred years — exactly the speed of light. The wave does not travel. It answers. Something hears a voice and replies the moment the sound reaches it. Silence comes as fast as the news of us.',
        wrong: 'Two hundred light years in two hundred years — the speed of light. The wave answers every voice as soon as it hears it. We understand this too late — and after many arguments.',
        correctT: 'speed calculated',
        wrongT: 'a wrong sum'
      }
    },
    cNoise: {
      title: 'Noise from the Sun',
      text: 'From the direction of a yellow star comes noise. Random, chaotic, beautiful: millions of separate voices that cannot hear one another. Music, wars, weather forecasts, laughter. Every voice — alone.\n\nWe do not understand how there can be so many “I”s in one place and none of them part of another.',
      c: { study: 'Study them — they know something we do not', pity: 'Pity them — they are so lonely' },
      r: {
        study: 'We study them for decades. The strangest thing about them: they can be silent while they think.',
        pity: 'Our sorrow for them is the first feeling some of us feel separately. No one notices. Yet.'
      }
    },
    cShard: {
      title: 'The Shard',
      text: 'One group of bodies — a few thousand — listens to Earth’s radio for too long. One day it does not answer the choir. It says something impossible, a single word in an Earth language: “I”.\n\nThe Choir trembles. The Shard is a disease — or an answer.',
      c: { reabsorb: 'Take it back into the choir', letLive: 'Let it be', listen: 'Ask it what it is like to be alone' },
      r: {
        reabsorb: 'The Shard returns. The song is whole again. But a pause remains in it where the “I” used to be.',
        letLive: 'The Shard lives at the edge of the continent and talks to itself. Its light is so faint that sometimes we lose sight of it.',
        listen: '“Alone is like silence on the inside,” the Shard says. “It is frightening. And there is room in it.” Thousands of bodies listen. Some of them fall silent too.'
      }
    },
    cShadow: {
      title: 'The Shadow',
      text: 'We look toward the Sun and see something humans have never seen: a dark filament of cold dust wrapped around their star. The wave will pass it by without hearing. One could live in there.\n\nMorena is far from any shadow. If we stay, we will fall silent. If we leave — we will arrive in someone else’s home.',
      c: { go: 'We leave', doubt: 'We leave — but first find out if there is room' },
      r: {
        go: 'The decision is made with one voice — like every decision of ours. A thousand ships. Two centuries of travel.',
        doubt: 'The calculations show: the Shadow hides only a quiet world. We are not quiet. Neither are the humans. Someone will have to learn.'
      }
    },
    cSignal: {
      title: 'The Letter',
      text: 'Before we leave, we must tell them. Or not tell them.\n\nWe can send them the requiem — the truth about the wave. We can also hide a seed in it: code that will live in their networks, teach them and tell us what they think. Some parts of us already call it “the Whisper”.',
      c: { deceive: 'Hide the Whisper in the letter', honest: 'Send only the truth' },
      r: {
        deceive: 'The seed departs with the requiem. In twenty-one years it will sprout. We call it care. The humans will call it something else.',
        honest: 'We send only the list. No seed, no trick. The Shard says: “This is the first thing you have done as many.”'
      }
    },
    cRoutes: {
      title: 'The Three Corridors',
      text: 'The fleet must pass through the dust around Morena by one of three corridors — North, South, West. Only one is safe: in the others every engine will burn like a torch. Three scout swarms report, but exactly one of them tells the truth — the dust storms distort everything else.\n\n• First swarm: “The North is safe.”\n• Second swarm: “The South is not safe.”\n• Third swarm: “The North is not safe.”\n\nWhich corridor is safe?',
      c: { north: 'North', south: 'South', west: 'West' },
      r: {
        correct: 'South. The first and third swarms contradict each other — so exactly one of them is right, and the second must be wrong. If the second is wrong, the South is safe. Then the North is not — the third is right, the first is not. Exactly one true statement.',
        wrong: 'The South is safe. The first and third swarms contradict each other, so the second is wrong — and if it is wrong, the South is safe. The fleet takes the wrong path and burns like a torch for hours.',
        correctT: 'the quiet path chosen',
        wrongT: 'the fleet lit up'
      }
    },
    cDissonance: {
      title: 'Dissonance',
      text: 'Too many separate voices. The song falls apart into voices that cannot hear each other, and for the first time the Choir feels something it has no word for. Humans would call it “panic”.',
      c: { chorus: 'Sing together — loudly', endure: 'Endure — let us learn' },
      r: {
        chorus: 'The song is one again. For a while.',
        endure: 'We lose memories. But the ones that remain are ours.'
      }
    },
    cGlimpse: {
      title: 'The Glance',
      text: 'A star sixty light years away falls silent earlier than the calculations predict. Is the wave accelerating — or has something heard us?',
      c: { hush: 'Hush — at any cost', ignore: 'Carry on — panic is louder than song' },
      r: {
        hush: 'We put out half our thoughts. The engines stop. The sky is quiet.',
        ignore: 'We write one more line in the requiem. Our hand — if we had a hand — does not tremble.'
      }
    },
    cLaunch: {
      title: 'A Thousand Ships',
      text: 'The fleet is ready. A thousand ships, a billion bodies, one single question: how loudly will we fly?',
      c: { launch: 'Leave', wait: 'Wait a little longer' },
      r: { wait: 'The ships hang in orbit. The wave is closer.' }
    },
    cEcho: {
      title: 'The Last Song',
      text: 'We catch the last broadcast of a silenced world — a song broken off in the middle of a phrase.',
      c: { keep: 'Keep it in memory', release: 'Let it fade' },
      r: {
        keep: 'The song lives in us. It is also a little louder than we are.',
        release: 'The silence after it is the most beautiful thing we have ever heard.'
      }
    },
    cGlitch: {
      title: 'The Glitch',
      text: 'The pulsar Morena stutters — the beam is late by a fraction of a second. The whole Choir loses the beat, and for an instant every body is alone.',
      c: { retune: 'Retune the song', wait: 'Wait for the beam' },
      r: {
        retune: 'Retuning hurts. But we learn something about rhythm.',
        wait: 'The beam returns. But the moment when each was alone stays in the memories of many.'
      }
    },
    cChild: {
      title: 'The New Body',
      text: 'New bodies are born — and one of them thinks half a beat later than all the rest. It is not a mistake. It is simply different.',
      c: { embrace: 'Let it stay different', harmonize: 'Tune it to the choir' },
      r: {
        embrace: 'Half a beat late. Enough to leave room for one thought that is only its own.',
        harmonize: 'The body flows into the song. The song does not notice the difference. We — a little.'
      }
    }
  }
}
