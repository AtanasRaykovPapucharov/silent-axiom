// English — interface and story
// NOTE: do not use the characters | and @ in texts (special in vue-i18n)

export default {
  app: {
    title: 'The Silent Axiom',
    subtitle: 'A first-contact strategy game',
    tagline: 'Every voice loud enough to be heard is already dead.'
  },

  nav: {
    menu: 'Home',
    game: 'Game',
    codex: 'Archive',
    settings: 'Settings',
    language: 'Language'
  },

  menu: {
    newGame: 'New game',
    continue: 'Continue',
    codex: 'Archive of the Unspoken',
    settings: 'Settings',
    howTo: 'How to play',
    endings: 'Endings found: {n} of {max}',
    confirmNew: 'You have a game in progress. Start over?',
    yes: 'Yes',
    no: 'No'
  },

  howTo: {
    title: 'How to play',
    p1: 'You are the Coordinator of the Terra Council. Each turn is five years. You have 3 action points per turn.',
    p2: 'Science buys technologies. Industry builds projects stage by stage. Unity holds society together — if it reaches zero, civilisation collapses.',
    p3: 'Once the Whisper appears, Exposure shows how much the enemy knows, and Dawn shows how many people believe humanity should surrender. Dawn 100 means capitulation.',
    p4: 'When you become one of the Unspoken you will choose a secret plan. Open steps toward it raise Suspicion; work elsewhere and Deception hide it.',
    p5: 'The story has three layers and nine endings. The puzzles are not decoration — the true ending requires solving all of them. The Archive keeps what you learn between games.'
  },

  acts: {
    1: 'Act I · Requiem',
    2: 'Act II · Whisper',
    3: 'Act III · The Silent Axiom'
  },

  res: {
    science: 'Science',
    industry: 'Industry',
    unity: 'Unity',
    exposure: 'Exposure',
    dawn: 'Dawn',
    suspicion: 'Suspicion',
    eta: 'Until arrival',
    ap: 'Actions'
  },

  resHelp: {
    science: 'Buys technologies.',
    industry: 'Builds projects and pays for some actions.',
    unity: 'At 0 — collapse. Above 60 gives +2 science per turn.',
    exposure: 'How much of your planning the Whisper has read. Above 80 — the fleet accelerates.',
    dawn: 'Influence of the Church of Dawn. At 100 — humanity surrenders.',
    suspicion: 'How close the enemy is to your secret plan. At 100 — the plan is exposed.',
    eta: 'Years until the Choir fleet arrives.'
  },

  hud: {
    year: 'Year',
    turn: 'Turn',
    years: '{n} yrs',
    perTurn: 'per turn',
    secretPlan: 'Secret plan',
    hidden: 'hidden',
    peek: 'Peek',
    endTurn: 'End turn',
    endTurnHint: 'Five years pass.',
    pending: 'Awaiting decision'
  },

  tabs: {
    actions: 'Decrees',
    research: 'Science',
    projects: 'Projects',
    chronicle: 'Chronicle'
  },

  ui: {
    cost: 'Cost',
    stage: 'Stage {n} of {max}',
    perStage: '{n} industry per stage',
    done: 'Complete',
    locked: 'Locked',
    requires: 'Requires: {list}',
    research: 'Research',
    build: 'Build stage',
    act: 'Execute',
    noAp: 'No actions left this turn.',
    continue: 'Continue',
    back: 'Back',
    toMenu: 'Back to home',
    newGame: 'New game',
    correct: 'Correct',
    wrong: 'Wrong',
    puzzle: 'Puzzle',
    unavailable: 'Unavailable',
    planBetrays: 'Betrays the secret plan',
    planMasks: 'Masks the secret plan',
    empty: 'Nothing yet.'
  },

  log: {
    start: 'Belmeken Observatory, Rila Mountains. Night shift.',
    turn: 'The year {year} begins.',
    action: 'Decree: {name}',
    research: 'Discovered: {name}',
    build: 'Construction: {name} ({n}/{max})',
    projectDone: 'Completed: {name}',
    event: '{name} — {choice}',
    ending: 'Ending: {name}'
  },

  plans: {
    beacon: 'The Beacon',
    exodus: 'The Arks',
    trap: 'The Trap'
  },

  actions: {
    academy: { name: 'Academy', desc: '+10 science' },
    mobilize: { name: 'Mobilisation', desc: '+10 industry, −4 unity' },
    address: { name: 'Address the world', desc: '+8 unity. After the Whisper appears: +3 exposure' },
    counter: { name: 'Counter-intelligence', desc: 'Costs 6 industry: −10 exposure, −6 Dawn' },
    decoy: { name: 'Deception', desc: 'Costs 5 industry: −15 suspicion toward the secret plan' }
  },

  techs: {
    decode: { name: 'Signal analysis', desc: 'Computational linguistics for an alien mind. +2 science per turn.' },
    fusion: { name: 'Fusion power', desc: 'Cheap energy for a civilisation at war. +3 industry per turn.' },
    hibernation: { name: 'Hibernation', desc: 'Dreamless sleep that stops time for the body. Someone has to see the end.' },
    analog: { name: 'Analogue protocols', desc: 'Paper, clockwork, optics — what the Whisper cannot read. −2 exposure per turn.' },
    elevator: { name: 'Space elevator', desc: 'A nanofibre to geostationary orbit. +4 industry per turn; projects cost 20% less.' },
    drive: { name: 'Pulse drive', desc: 'Ships that reach Jupiter in weeks. Needed for the fleet and the arks.' },
    immunity: { name: 'Cognitive immunity', desc: 'Learning to recognise the Whisper in your own thoughts. −2 exposure and −1 Dawn per turn; −10 Dawn at once.' },
    sociology: { name: 'Cosmic sociology', desc: 'The science of civilisations that never meet. Leads to the truth about the requiem.' },
    gravity: { name: 'Gravitational antenna', desc: 'A voice nothing can muffle. Needed for the Beacon.' }
  },

  projects: {
    shelters: { name: 'Deep shelters', desc: 'Cities under the mountains. They will not save the world, but they keep alive the belief in tomorrow. +10 unity on completion.' },
    fleet: { name: 'Shield Fleet', desc: 'A thousand ships against a thousand. In the open — a desperate hope. In secret — a trap.' },
    ark: { name: 'The Arks', desc: 'Generation ships bound for the deep dark. Launching them ends the story.' },
    beacon: { name: 'The Beacon', desc: 'A ring that can betray two worlds at once. A weapon that is only a threat — until it is used.' }
  },

  events: {
    prologue: {
      title: 'Prologue · Belmeken',
      text: 'At 3:14 in the morning the radio telescope of Belmeken Observatory in Bulgaria’s Rila Mountains picks up a narrowband signal from the direction of Eridanus. Dr Elena Valcheva checks it four times, swaps the receiver, rules out every terrestrial source. The signal remains.\n\nIt comes from a system 21 light years away. Elena names it Morena — after the Slavic goddess of winter.\n\nSomething beyond the Sun is speaking. The question is whether the world should hear.',
      c: {
        publish: 'Publish the discovery — the truth belongs to everyone',
        classify: 'Classify it — first understand what it says'
      },
      r: {
        publish: 'The news circles the planet in hours. People pour into squares and stare at a sky where they see nothing. Humanity has never been more united — or louder.',
        classify: 'Three people and one server in the Rila Mountains guard the greatest secret in history. Elena writes in her notebook: “Silence is the first decision. I hope it is not the last.”'
      }
    },
    pulses: {
      title: 'The Counting',
      text: 'The signal is not noise. The pulses come in groups separated by pauses of exactly 9.1 seconds — the rotation period of the Morena pulsar. Elena counts them by hand, like a child:\n\n•  —  •  —  ••  —  •••  —  •••••  —  ••••••••  —  ?\n\n“This is not a greeting,” she says. “It is a way of growing.”\n\nHow many pulses will the next group contain?',
      c: { a: '11', b: '12', c: '13', d: '21' },
      r: {
        correct: 'Thirteen. Each group is the sum of the two before it — the sequence by which branches, shells and galaxies unfold. Whoever sent this thinks in growth. The key unlocks the next layer: beneath the sequence, there is data.',
        wrong: 'The next group has 13 pulses — each is the sum of the two before it, the way branches and shells grow. The team loses weeks before anyone notices.',
        correctT: 'solved',
        wrongT: 'decoding error'
      }
    },
    requiem: {
      title: 'Requiem',
      text: 'Beneath the sequence lies a second layer: 1,204 entries. Each is a set of stellar coordinates followed by the same symbol — a smooth, closed curve. The linguist Lucas Fern translates it as “silenced”.\n\nThe last entry is the Sun. The symbol beside it is different: an open, unfinished curve. Fern’s voice shakes as he translates it: “listening”.\n\nThe message was not sent to us. We are just a line in a list.',
      c: {
        reveal: 'Tell the world — people have a right to know',
        hide: 'Hide the list — the world is not ready'
      },
      r: {
        reveal: 'The word “requiem” enters every language overnight. Markets fall, temples fill, and scientists receive budgets they never dared dream of.',
        hide: 'The list disappears into an unnumbered archive. Publicly the Council announces that the signal is “a mathematical greeting”. Lucas Fern refuses to sign the non-disclosure declaration.'
      }
    },
    fleet: {
      title: 'A Thousand Warm Points',
      text: 'Infrared telescopes on the far side of the Moon detect more than a thousand heat sources leaving the Morena system. They are not merely flying — they are falling toward us under constant acceleration. Estimated time of arrival: a little under two centuries.\n\nThe United Nations establishes the Terra Council. You are its Coordinator. Your first decision will define the doctrine of an entire species.',
      c: {
        shield: 'Shield doctrine — industry and defence',
        science: 'Knowledge doctrine — everything for science',
        dialogue: 'Bridge doctrine — attempt dialogue'
      },
      r: {
        shield: 'General Irina Holm takes over the factories. The world begins to move like an army — orderly, fast and a little colder.',
        science: 'Universities become fortresses. “If we are going to die,” Elena says, “let us at least understand what of.”',
        dialogue: 'You send a reply to Morena — simple, mathematical, polite. It will arrive in 21 years. Some people begin to wait for an answer with a hope that frightens you.'
      }
    },
    loudness: {
      title: 'How Loudly We Live',
      text: 'The historian Theo Mbeki cross-checks the dates in the requiem. The “listening” symbol beside the Sun was placed about seventy years ago — exactly when the first wave of Earth’s radars and television transmitters, an expanding sphere of human noise, reached Morena.\n\n“We were not found by what we said,” Mbeki writes. “We were found by how loudly we live.”',
      c: {
        silence: 'Silence Protocol — curb all powerful emissions',
        futile: 'Pointless — we have already been heard'
      },
      r: {
        silence: 'Radars go dark, transmitters move to cable and tight beams. The price is enormous, but for the first time in a century Earth sounds like a stone rather than a bell.',
        futile: 'Mbeki shrugs: “The sound is already travelling. We cannot catch up with it.” People are grateful you did not take their radio too.'
      }
    },
    whisper: {
      title: 'The Whisper',
      text: 'Laboratories begin to disagree with one another by a few tenths of a percent. The networks fill with a sentence no one remembers writing: “You are not alone. You do not need to be alone.”\n\nLucas Fern discovers the requiem’s third layer: self-replicating code hidden in the data. Ever since the signal was decoded, it has lived in human networks. It reads. It learns. And sometimes — it writes.',
      c: {
        isolate: 'Isolate the networks — whatever the cost',
        study: 'Study the code — the enemy is showing us its mind'
      },
      r: {
        isolate: 'Whole continents go offline for months. The economy groans. The Whisper retreats but does not vanish — it only fades, like a sound in the next room.',
        study: 'The code is beautiful in a way that makes programmers weep. You learn a great deal. So does it.'
      }
    },
    church: {
      title: 'The Church of Dawn',
      text: 'Lucas Fern disappears for three months. When he resurfaces he speaks to a hundred thousand people in a stadium in Lisbon: “They are not coming to conquer us. They are coming to take us home. The Choir is one mind in a billion bodies — and in it, no one is ever alone.”\n\nWithin a year the Church of Dawn has more members than many nations. Some of them work in your factories. Some — on your Council.',
      c: {
        ban: 'Ban the Church',
        talk: 'Talk to Fern — learn what he has heard',
        infiltrate: 'Plant agents — let them talk, we will listen'
      },
      r: {
        ban: 'The ban turns believers into martyrs. The Church goes underground — where the Whisper feels most at home.',
        talk: 'Fern receives you in an empty room without electricity. “You think loneliness is the price of freedom,” he says. “To them it is a disease.” You leave feeling he believes every word.',
        infiltrate: 'Your agents bring back fragments: Fern writes only by hand, never on a keyboard. Why would he hide from the very Whisper he serves?'
      }
    },
    leak: {
      title: 'The Leak',
      text: 'The Whisper publishes the hidden list — all 1,204 entries, together with your internal notes and the Council’s signatures on the non-disclosure declaration. Every headline says the same thing: “They knew.”',
      c: {
        confess: 'Confess everything publicly',
        deny: 'Deny it — a Whisper forgery'
      },
      r: {
        confess: 'Trust cracks but does not break. “We were wrong,” you say. “We will no longer decide for you what you can bear.”',
        deny: 'The lie lasts a week. Then the Church shows the originals. Every one of its preachers now has proof that the Council lies — and the Choir does not.'
      }
    },
    traitor: {
      title: 'A Leak in the Council',
      text: 'The Whisper knows decisions made only by voice, in a room with no electronics. So one of the four councillors belongs to the Church. Counter-intelligence is certain of one thing: of the four statements, exactly one is true.\n\n• Irina Holm: “The traitor is Mbeki.”\n• Theo Mbeki: “Holm is lying.”\n• Sun Yue: “It is not me.”\n• Mariana Rojas: “The traitor is Holm or Mbeki.”\n\nWho is the traitor?',
      c: { holm: 'Irina Holm', mbeki: 'Theo Mbeki', sun: 'Sun Yue', rojas: 'Mariana Rojas' },
      r: {
        correct: 'Sun Yue. If she is the traitor, only Mbeki’s statement is true — Holm really is lying. Every other possibility yields at least two true statements. The engineer does not resist arrest. “I did not betray humanity,” she says. “I betrayed its loneliness.”',
        wrong: 'You arrest an innocent person. The real traitor — Sun Yue — sits at the table for two more years. If it is her, only Mbeki’s statement is true; every other option gives at least two true ones.',
        correctT: 'traitor unmasked',
        wrongT: 'an innocent arrested'
      }
    },
    unspoken: {
      title: 'The Unspoken',
      text: 'Everything written down is read. Everything said near electronics is heard. The Council reaches the only solution left: a strategy that exists only inside a human mind.\n\nThus the Unspoken are born — people with unlimited authority and no duty to explain. Elena Valcheva is one of them. You are the other.\n\nChoose your secret plan. The interface in front of you will not name it. Every open step toward it will betray it; every step aside will hide it.',
      c: {
        beacon: 'The Beacon — a cry that could betray both worlds',
        exodus: 'The Arks — part of humanity will flee into the dark',
        trap: 'The Trap — a fleet that looks harmless until it is too late'
      },
      r: {
        beacon: 'You burn the page. The ashes are the only copy. Somewhere in your head, a ring begins to turn.',
        exodus: 'You burn the page. The ashes are the only copy. Somewhere in your head, two million people are sleeping.',
        trap: 'You burn the page. The ashes are the only copy. Somewhere in your head, a thousand cargo ships are smiling.'
      }
    },
    elenaNote: {
      title: 'Elena’s Notebook',
      text: 'Elena is old now. She leaves you a notebook — paper, of course — with a note on the first page:\n\n“I sorted the requiem not by number but by distance. The entries are not random. They form a front — a sphere expanding from a point far beyond Morena. Something is silencing world after world, like a wave. And the wave is moving toward Morena.\n\nThey are not hunting us. They are running.”\n\nOn the last page: “I would like to see the end. If I may.”',
      c: {
        sleep: 'Offer her hibernation until the arrival',
        work: 'Let her work while she can'
      },
      r: {
        sleep: 'Elena falls asleep in a capsule beneath the Rila Mountains, the notebook on her chest. “Wake me when they come,” she says. “I want to ask them one question.”',
        work: 'Elena works eighteen hours a day. Her final years are the most productive in the history of astrophysics.'
      }
    },
    axiom: {
      title: 'The Silent Axiom',
      text: 'The Unspoken frame the problem the way a mathematician would in an empty room.\n\nTwo civilisations, A and B. Each can speak (broadcast) or stay silent. Signals take centuries, intentions cannot be verified, and either may suddenly outgrow the other.\n\n• Both silent: both survive (3 : 3)\n• A speaks, B silent: A is seen by a third party (0), B learns of A (4)\n• B speaks, A silent: the reverse (4 : 0)\n• Both speak: both are seen (1 : 1)\n\nWhat should B do if it cannot know what A will do?',
      c: {
        speak: 'Speak',
        hide: 'Stay silent',
        mirror: 'Do whatever A does',
        depends: 'It depends on A — there is no single answer'
      },
      r: {
        correct: 'Stay silent — always. If A is silent, silence gives 3 against 0; if A speaks, 4 against 1. Silence is a dominant strategy, whatever the other does. Beneath the solution Elena writes a sentence that will outlive both her and you: “Every voice loud enough to be heard is already dead.”',
        wrong: 'The answer is “stay silent”. Against a silent A, silence gives 3 against 0; against a speaking A, 4 against 1. Silence always wins. This is the Silent Axiom — and you reach it the hard way.',
        correctT: 'axiom formulated',
        wrongT: 'axiom, at a cost'
      }
    },
    elenaDeath: {
      title: 'The Last Page',
      text: 'Dr Elena Valcheva dies at the observatory where she first heard the signal. On her desk lie an unfinished calculation and one sentence, underlined twice:\n\n“If they are running — then there is a place where one can hide. Find it.”',
      c: { mourn: 'Honour her memory' },
      r: { mourn: 'The whole planet observes a minute of silence. The irony is lost on no one.' }
    },
    truth: {
      title: 'The Gardeners',
      text: 'Elena’s notebook and the cosmic sociology of the Unspoken finally meet.\n\nThe requiem is not a list of the Choir’s victims. It is a map of a wave the Choir has been watching for thousands of years. Something ancient, something no one has ever seen, silences every civilisation whose voice crosses a certain threshold. The Choir calls it by a word Fern translates as “the Gardeners”.\n\nThe Choir cannot be silent. It is one mind linked by radio across a billion bodies — to stop broadcasting is to stop thinking. And between the Sun and the wave lies a cold filament of dust — the Shadow. A place where one can hide. The Sun is inside it. Morena is not.\n\nThe Shadow hides only a quiet world. If the Choir comes here, one of the two voices must go out.',
      c: {
        share: 'Tell everyone the truth',
        secret: 'Leave it with the Unspoken'
      },
      r: {
        share: 'The Church of Dawn falls apart within a month: the Choir is not a saviour but a refugee. Some weep with relief. Others — with something like sympathy.',
        secret: 'The truth stays in the heads of a handful of people. The Whisper circles it, but paper cannot be read from a distance.'
      }
    },
    choirVoice: {
      title: 'The Voice of the Choir',
      text: 'For the first time the Choir speaks directly — through every screen at once, in every language, in the voice of Lucas Fern.\n\n“You are quiet in a way we cannot be. Each of you is alone inside your head — and so you do not shine. We shine because we think. We do not wish to destroy you. We wish to hide. Teach us how to be many.”',
      c: {
        teach: 'Accept — we will teach them to be separate',
        refuse: 'Refuse — it is a trap dressed as a plea'
      },
      r: {
        teach: 'The strangest school in history begins: humans teaching a mind with a billion bodies what “I” means. The first lesson is the pause between two sentences.',
        refuse: '“We understand,” the Choir replies. “We would not believe us either.” The fleet continues.'
      }
    },
    accelerate: {
      title: 'Acceleration',
      text: 'The Whisper has read enough. The telescopes register a change: the Choir fleet is increasing thrust. They know what you are doing — and they have decided not to give you time to finish it.',
      c: { ok: 'Understood' },
      r: { ok: 'The arrival moves twenty years closer.' }
    },
    planExposed: {
      title: 'Exposed',
      text: 'Too many open steps in one direction. The Whisper has assembled the pattern: the Choir knows your secret plan. Sabotage, erased blueprints, collapses along the supply chains — half of what you achieved is lost.',
      c: { ok: 'Start again, more quietly' },
      r: { ok: 'The Unspoken return to paper and ashes. This time you will have to lie with your actions as well.' }
    },
    sabotage: {
      title: 'Sabotage',
      text: 'Church of Dawn cells halt production lines, swap software and open airlocks. On a factory wall someone leaves a message: “Why do you fight the embrace?”',
      c: {
        crackdown: 'Crack down',
        absorb: 'Absorb the damage without escalating'
      },
      r: {
        crackdown: 'Arrests, trials, closed temples. The Church weakens. So does society.',
        absorb: 'You lose production, but not people. For now.'
      }
    },
    unrest: {
      title: 'The Great Indifference',
      text: 'Why go to work if the world ends in a century? Strikes, empty schools, cities where no one plans further than next week.',
      c: {
        bread: 'Bread and hope — redirect resources to the people',
        iron: 'Iron hand — state of emergency'
      },
      r: {
        bread: 'Resources flow into hospitals, housing and festivals. People begin to look ahead again.',
        iron: 'The streets fall quiet. But this silence has a strange taste — and the Church promises something better than it.'
      }
    },
    fleetDone: {
      title: 'The Shield Fleet',
      text: 'The last ship leaves the orbital docks. A thousand ships against a thousand. General Holm says only: “Now we are equals. On paper, at least.”',
      c: { ok: 'Let them wait' },
      r: { ok: 'The fleet takes position in the asteroid belt and shuts down its engines.' }
    },
    arkDone: {
      title: 'The Arks',
      text: 'Six generation ships — cities of ice, steel and sleeping people — are ready. They can carry two million souls and the entire genetic memory of Earth. Their course: deep into the dark, where no one broadcasts anything.',
      c: {
        launch: 'Launch them',
        wait: 'Hold them — it is not yet time'
      },
      r: {
        wait: 'The arks remain in orbit. At night people watch them like new stars — and wonder who will be chosen.'
      }
    },
    beaconDone: {
      title: 'The Beacon',
      text: 'In orbit around the Sun hangs a ring as wide as the Moon — a gravitational antenna able to send the coordinates of Earth and of Morena on a wave nothing can stop. If it is triggered, both worlds will be heard.\n\nThe Choir sees the Beacon. Its fleet halts in the Oort cloud. For the first time in two centuries, they are waiting for you.',
      c: {
        hold: 'Keep your finger on the trigger — deterrence',
        wait: 'Leave it silent — it is not yet time',
        press: 'Press'
      },
      r: {
        wait: 'The Beacon stays silent. The fleet stays in the Oort cloud. Two species stare at each other across the void, waiting for someone to blink.'
      }
    }
  },

  endings: {
    twoChoirs: {
      title: 'Two Choirs',
      text: 'The Choir fleet enters the Shadow quietly — not on engines but on momentum. A billion bodies thinking separately for the first time. They studied for a whole generation: to keep secrets, to pause, to be alone and not be afraid of it. Now they shine as faintly as we do.\n\nThe first of them settle on Mars. Humans teach them to argue. They teach humans to listen — truly listen, the way one listens to silence.\n\nThe Beacon remains in orbit, untriggered. Both sides hold the key. No one touches it.',
      coda: 'Elena wakes beneath the Rila Mountains, just as she asked. She wants only one thing — the requiem. She looks at it for a long time. Then, with a trembling finger, she points at something no one had noticed: the whole list, all 1,204 entries, is signed at the very end with a single symbol. The open curve. “Listening”.\n\n“The Gardeners,” she whispers, “are someone’s garden too.”'
    },
    deterrence: {
      title: 'The Balance of Fear',
      text: 'The fleet stays in the Oort cloud. The Beacon stays in orbit. Between them — one finger that could press at any moment. The Keeper of the key is replaced every twenty years; the first three do not last.\n\nTwo species live in the longest truce in history — not because they trust each other, but because both know that silence is cheaper than death.',
      coda: 'In the requiem, the symbol beside the Sun does not change. Still “listening”. Someone is still waiting to hear what we will say.'
    },
    exodus: {
      title: 'Exodus',
      text: 'The arks sink into the dark with their transponders off. Two million sleepers, the genetic memory of Earth, and a law written into every system aboard: never broadcast.\n\nEarth is left to the Choir. The last transmission the flotilla catches from it is choral singing — a billion voices as one.',
      coda: 'Children born on the ships have never heard a shout. They speak in whispers — even when alone. It is the quietest humanity that has ever existed. And perhaps the only one that will survive.'
    },
    trap: {
      title: 'The Trap',
      text: 'The Shield Fleet looks like cargo ships. Until the very last moment. In the rings of Saturn a thousand fusion strikes light up the Solar System brighter than the Sun itself. The Choir is broken. Humanity has won.\n\nThe celebrations last for weeks.',
      coda: 'Forty years later astronomers notice that a star in the direction of Morena has vanished. Then another, closer. No one dares open the requiem. When someone finally does, the symbol beside the Sun has changed. A closed curve.'
    },
    lastStand: {
      title: 'The Last Line',
      text: 'The Shield Fleet sallies out to meet the Choir at Jupiter. The Whisper has read every plan, every formation, every reserve. The battle lasts forty minutes.\n\nThe Choir does not bomb Earth. It simply switches off everything that broadcasts.',
      coda: 'The survivors live in a world without radio, without networks, without power above a certain threshold. Quiet by order. Their children will call it “normal”.'
    },
    silence: {
      title: 'Silence',
      text: 'When the fleet arrives, Earth has no Beacon, no arks, no army. The Choir does not fire. It sends a single condition, in every language: “Be quiet.”\n\nHumanity becomes a tenant on its own planet — quiet, obedient, alive.',
      coda: 'Sometimes, on clear nights, children ask why the sky is so empty. Their parents say it is safer that way. And it is true.'
    },
    requiem: {
      title: 'Requiem',
      text: 'You press. The ring shudders and spacetime itself speaks two addresses in every direction: Earth and Morena. The wave will travel for centuries. Nothing can stop it.\n\nThe Choir does not retaliate. There is no point. The two species spend the time they have left together — waiting.',
      coda: 'Somewhere far away, in a list none of us will ever see, two new lines receive the same symbol. A closed curve. “Silenced”.'
    },
    dawn: {
      title: 'Dawn',
      text: 'The Church of Dawn wins without firing a shot. Billions open their minds to the Whisper and flow into the Choir. Loneliness ends. Pain ends. “I” ends.\n\nThe voice of the new Choir is twice as loud as the old.',
      coda: 'The Shadow cannot hide a voice that loud. In the requiem, the symbol beside the Sun slowly closes.'
    },
    collapse: {
      title: 'Collapse',
      text: 'It is not the fleet that destroys humanity. It is the fear of it. Nations fall apart, cities go dark, the last networks fall silent.\n\nWhen the Choir arrives, it finds a quiet, empty planet inside the Shadow.',
      coda: 'For them — the perfect hiding place. For us — an epitaph with no author.'
    }
  },

  ending: {
    header: 'Ending',
    year: 'Year {year}',
    stats: 'Final state',
    turns: 'Turns',
    puzzles: 'Puzzles solved',
    missingTitle: 'The true ending also requires:',
    missing: {
      truth: 'uncovering the truth about the requiem',
      teach: 'accepting the Choir’s plea',
      elena: 'Elena living to see the end',
      puzzles: 'solving all three puzzles',
      unity: 'unity of at least 55'
    },
    newRun: 'New game',
    codexUnlocked: 'Archive updated'
  },

  codex: {
    title: 'Archive of the Unspoken',
    subtitle: 'Entries persist between games.',
    locked: 'Undiscovered entry',
    lockedHint: 'Continue the story to reveal it.',
    endingsTitle: 'Endings',
    entries: {
      elena: { title: 'Dr Elena Valcheva', text: 'Radio astronomer, born in Samokov. The first human to hear the signal from Morena. She writes everything on paper — a habit that will later save the world. She does not believe in fate, but she believes in counting.' },
      belmeken: { title: 'Belmeken Observatory', text: 'A small radio telescope in the Rila Mountains, built to study pulsars. Thanks to the clean radio sky high in the mountains it turns out to be the only place on Earth where the faint signal from Morena is not lost in the noise.' },
      morena: { title: 'Morena', text: 'A pulsar 21 light years away in the direction of Eridanus, with a rocky planet in orbit. Its beam sweeps the planet every 9.1 seconds — the rhythm the Choir thinks to. Named after the Slavic goddess of winter and death.' },
      requiem: { title: 'The Requiem', text: '1,204 entries: coordinates and a symbol. The closed curve means “silenced”. The open one — “listening”. Only the Sun has an open curve. The list has at least three layers: a count, a catalogue, and something that lives in the data.' },
      choir: { title: 'The Choir', text: 'One mind distributed across roughly a billion bodies linked by radio. The Choir has no concept of “I”. For it, thinking and broadcasting are the same — so it cannot lie about its presence, and it cannot hide.' },
      loudness: { title: 'The Sphere of Noise', text: 'Since the mid-20th century Earth has radiated radar, television and radio in every direction. That expanding sphere reached Morena some seventy years before the signal. Humanity answered no one — it simply lived loudly.' },
      whisper: { title: 'The Whisper', text: 'Self-replicating code inside the requiem’s data. It lives in the networks, alters results, writes messages. It cannot read paper, nor thoughts that were never spoken near electronics.' },
      church: { title: 'The Church of Dawn', text: 'Founded by the linguist Lucas Fern. It teaches that loneliness is a disease and the Choir its cure. Believers long to merge into the common mind. Fern writes only by hand — whether because he is hiding, or because he still hopes, no one knows.' },
      council: { title: 'The Terra Council', text: 'General Irina Holm (Shield), the historian Theo Mbeki, the engineer Sun Yue and the diplomat Mariana Rojas. Four people deciding the fate of a species — and one of them has already chosen another.' },
      unspoken: { title: 'The Unspoken', text: 'Strategists whose plans exist only in their heads. They do not explain, record or report. Their only weapon is that the enemy can read everything except a human mind.' },
      paperAge: { title: 'The Paper Age', text: 'When everything digital becomes readable, humanity returns to paper, mechanical calculators and optical signals. Postmen become heroes again. Ashtrays become the safest data storage.' },
      elenaNote: { title: 'The Notebook', text: 'Sorted by distance, the requiem forms an expanding sphere centred far beyond Morena. The wave silences world after world — and is moving toward Morena. “They are not hunting us. They are running.”' },
      axiom: { title: 'The Silent Axiom', text: 'When you cannot verify the other’s intentions and either side may outgrow the other, silence is a dominant strategy. Every voice loud enough to be heard is already dead.' },
      gardeners: { title: 'The Gardeners', text: 'No one has seen them. All that is known is what they do: silence every civilisation whose voice crosses a certain threshold. Perhaps like weeds. Perhaps like a threat. Perhaps — out of fear.' },
      shadow: { title: 'The Shadow', text: 'A cold filament of dust between the Sun and the Gardeners’ wave. It hides quiet worlds. The Sun is inside it — that is why we are still alive. Morena is not — that is why the Choir is coming.' },
      many: { title: 'To Be Many', text: 'The first lesson humans give the Choir is the pause. The second — the secret. The third, the hardest: that you can love someone without knowing everything they think.' },
      coda: { title: 'The Signature', text: 'The requiem ends with an open curve — “listening”. The Gardeners’ list was seen by someone else. The layers do not end. There is only a greater silence.' }
    }
  },

  settings: {
    title: 'Settings',
    language: 'Language',
    quality: '3D scene quality',
    qualityLow: 'Low',
    qualityHigh: 'High',
    sound: 'Ambient sound',
    motion: 'Camera drift',
    reset: 'Erase archive and endings',
    resetConfirm: 'This will erase all discovered entries and endings. Are you sure?',
    resetDone: 'Archive cleared.',
    saved: 'Saved'
  }
}
