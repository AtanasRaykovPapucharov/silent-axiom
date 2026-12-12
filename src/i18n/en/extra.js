// Additions: random events, advisor, effects, scores, ending hints
export default {
  nav: { ending: 'Ending' },

  hud: {
    keyHint: 'Space — end turn · 1–5 — decrees',
    turnFlash: 'Five years have passed',
    fleetTrack: 'The Choir fleet',
    morena: 'Morena',
    earth: 'Earth',
    danger: 'Danger'
  },

  ui: {
    skip: 'Click or press space to read it all at once',
    consequences: 'Consequences',
    needScience: 'More science needed',
    needIndustry: 'More industry needed',
    needAp: 'No actions left — end the turn',
    needReq: 'Discover the required technologies first',
    random: 'Random event',
    key: 'Key {k}'
  },

  advisor: {
    title: 'Advisor',
    welcome: 'Welcome, Coordinator. You have 3 actions per turn. Start with Academy or a research project, then press End turn.',
    research: 'You can research “{name}” — open the Science tab.',
    build: 'There is a project you can build: “{name}”.',
    endTurn: 'Your actions for this turn are spent. Press End turn (or space).',
    lowUnity: 'Unity is dangerously low. Address the world to lift it.',
    highDawn: 'The Church of Dawn is growing. Counter-intelligence and Cognitive immunity hold it back.',
    highExposure: 'The Whisper is reading too much. Counter-intelligence or Analogue protocols.',
    highSuspicion: 'The enemy is close to your secret plan. Build something else or use Deception.',
    arrivalSoon: 'The fleet arrives in {n} years. Whatever is not ready now never will be.',
    beaconWaiting: 'The Beacon is ready and silent. Choose when you are ready.',
    saveUp: 'Save up for the next technology, or build Deep shelters.',
    quiet: 'Every voice loud enough to be heard is already dead.'
  },

  ending: {
    score: 'Score',
    rank: 'Rank',
    newBest: 'New personal best!',
    best: 'Best for this ending: {n}',
    runs: 'Games played: {n}',
    otherEndings: 'Undiscovered endings',
    tryHint: 'Hint',
    parts: {
      ending: 'Ending',
      unity: 'Unity',
      puzzles: 'Puzzles',
      truth: 'Truth',
      secrecy: 'Exposure and Dawn'
    }
  },

  settings: {
    sfx: 'Sound effects',
    volume: 'Volume',
    test: 'Test'
  },

  endings: {
    twoChoirs: { hint: 'Two quiet voices can share one shadow — if one teaches the other silence.' },
    deterrence: { hint: 'A weapon that is never used can stop a fleet.' },
    exodus: { hint: 'Sometimes surviving means leaving.' },
    trap: { hint: 'A fleet that looks like cargo, and a plan nobody has read.' },
    silence: { hint: 'What happens if you simply wait?' },
    lastStand: { hint: 'An open battle against an enemy that reads everything.' },
    requiem: { hint: 'There is a button that must not be pressed.' },
    dawn: { hint: 'The embrace is open to all who want it.' },
    collapse: { hint: 'Fear is faster than any fleet.' }
  },

  events: {
    flare: {
      title: 'Solar Flare',
      text: 'The strongest flare in two centuries strikes the magnetosphere. Auroras over the Sahara. Transformers burn on three continents. Astrophysicists ask for one thing: leave the sensors on — data like this comes once in a lifetime.',
      c: { shield: 'Shut down the grids and protect people', study: 'Keep the sensors on — science first' },
      r: {
        shield: 'Three nights of darkness, but no one dies. People light candles and watch the auroras.',
        study: 'The data is priceless. The price is paid in hospitals without power — and people remember.'
      }
    },
    prodigy: {
      title: 'The Girl from Plovdiv',
      text: 'A twelve-year-old schoolgirl sends the Council a solution to a problem three institutes have worked on for years. Handwritten, on squared paper, with a coffee stain in the corner.',
      c: { fund: 'Build her a laboratory', free: 'Let her grow freely' },
      r: {
        fund: 'Five years later a whole team works around her. She still writes on squared paper.',
        free: 'She keeps sending you letters. Every other one contains something useful.'
      }
    },
    quake: {
      title: 'The Fault',
      text: 'A magnitude 8.4 earthquake destroys three cities. The fleet is a century away; this disaster is here, now. The Council must decide what matters more.',
      c: { aid: 'Turn the factories to rescue work', minimal: 'Minimal aid — preparation continues' },
      r: {
        aid: 'The world sees that the Council still cares for the living, not only for the future.',
        minimal: '“They are saving humanity,” one newspaper writes. “Just not humans.”'
      }
    },
    comet: {
      title: 'The Tailed Star',
      text: 'A bright comet passes Earth, visible in broad daylight. Children call it “the ship that came back”.',
      c: { festival: 'A festival for the whole world', probe: 'Send a probe' },
      r: {
        festival: 'For one night humanity looks up without fear.',
        probe: 'The probe returns four-billion-year-old ice — older than any secret.'
      }
    },
    strike: {
      title: 'Strike at the Docks',
      text: 'Workers at the orbital shipyards walk out. “We build ships none of us will ever board,” reads the banner.',
      c: { concede: 'Meet their demands', break: 'Break the strike' },
      r: {
        concede: 'Wages rise, the pace drops. But the dockers sing on shift.',
        break: 'Work resumes. The silence in the docks is the bad kind.'
      }
    },
    ghost: {
      title: 'The Message of Peace',
      text: 'A “second message from Morena” appears across every network: a promise of peace and a shared future. Scientists are almost certain the Whisper made it. Almost.',
      c: { debunk: 'Debunk it publicly', allow: 'Let people hope' },
      r: {
        debunk: 'The truth is uncomfortable but sturdy. Some people will never forgive you.',
        allow: 'Hope is good medicine. And excellent bait.'
      }
    },
    defector: {
      title: 'The Repentant Preacher',
      text: 'A former deacon of the Church of Dawn asks for a meeting. He brings a list of names. He claims he heard the Whisper lie — something the Choir supposedly cannot do.',
      c: { trust: 'Believe him', reject: 'Send him away — it may be bait' },
      r: {
        trust: 'Half the names are real. The other half are people the Whisper wants you to arrest.',
        reject: 'He leaves. Three weeks later he is preaching again — this time against Dawn.'
      }
    },
    notebook: {
      title: 'The Lost Notebook',
      text: 'An aide to the Unspoken has lost a notebook on the Tokyo metro. Paper. No one knows how much of the plan was written in it.',
      c: { search: 'Search the city', ignore: 'Do not draw attention' },
      r: {
        search: 'The notebook turns up at a lost-property office. It contains a moussaka recipe and three pages of numbers.',
        ignore: 'No one finds it. Or at least — no one says they did.'
      }
    },
    symphony: {
      title: 'A Symphony for Silence',
      text: 'A composer from Buenos Aires writes a symphony in which the orchestra plays only the rests. The premiere is next week. The networks want to broadcast it worldwide.',
      c: { broadcast: 'Broadcast it everywhere', private: 'Keep it in the hall' },
      r: {
        broadcast: 'A billion people listen to forty minutes of silence. No one speaks. The Whisper listens too.',
        private: 'Two thousand people in the hall weep. Everyone else hears of it by rumour — and that is enough.'
      }
    }
  }
}
