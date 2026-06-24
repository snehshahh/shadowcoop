export interface Clue {
  id: string;
  label: string;
  emoji: string;
  location: string; // e.g. 'stage', 'bar', 'dossier'
  accessRole: 'player1' | 'player2' | null; // null means anyone
  hint: string;
  requiresBoth?: boolean;
}

export interface Suspect {
  name: string;
  emoji: string;
  guilty: boolean;
  description: string;
}

export interface DialogueLine {
  speaker: string;
  text: string;
}

export interface Stage {
  id: number;
  name: string;
  location: string;
  time: string;
  timerDuration: number;
  openingNarration: string;
  rooms: string[];
  roomAccess: Record<string, ('player1' | 'player2')[]>;
  clues: Record<string, Clue>;
  suspects: Record<string, Suspect>;
  correctAccusation: string[]; // Suspect keys that must be chosen
  solveDialogue: DialogueLine[];
  solveText: string;
}

export const STAGES: Stage[] = [
  {
    id: 0,
    name: "The Velvet Room",
    location: "Velvet Lounge Nightclub",
    time: "11:48 PM",
    timerDuration: 480, // 8 minutes
    openingNarration: "Rain hammers the neon-lit streets of Shadow City. Inside the Velvet Lounge, the bass rattles empty glasses. Diane Cho's legendary Sapphire Brooch is gone. Remy, the analyst, stands near the entry, analyzing security logs. Luna, the undercover agent, has slipped past the velvet ropes to inspect the stage. Working together, you must locate the clues and find the thief...",
    rooms: ['stage', 'bar', 'backstage', 'dressing_room'],
    roomAccess: {
      stage: ['player2'],           // Luna only
      bar: ['player1', 'player2'],
      backstage: ['player1', 'player2'],
      dressing_room: ['player1'],   // Remy only
    },
    clues: {
      c1: {
        id: 'c1', label: 'Sapphire Chip',
        emoji: '💎', location: 'stage',
        accessRole: 'player2',
        hint: "A sapphire chip on the stage floor — part of the brooch broke off during a struggle.",
        requiresBoth: false,
      },
      c2: {
        id: 'c2', label: 'Pawn Shop Receipt',
        emoji: '🧾', location: 'dressing_room',
        accessRole: 'player1',
        hint: "A crumpled receipt found under the dressing table: Pawn Shop 44 — 2 items, dated tonight.",
        requiresBoth: false,
      },
      c3: {
        id: 'c3', label: 'Bourbon Glass',
        emoji: '🥃', location: 'bar',
        accessRole: null,
        hint: "A half-drunk bourbon glass with lipstick on the rim — same dark shade as Diane's. She was at the bar when she claimed to be performing.",
        requiresBoth: true, // Both must be at the bar
      },
      c4: {
        id: 'c4', label: "Marco's Locker",
        emoji: '🔐', location: 'backstage',
        accessRole: null,
        hint: "Luna retrieves the locked chest. Remy cracks the dial combination. Inside: a packet of security bypass codes.",
        requiresBoth: true,
      },
      c5: {
        id: 'c5', label: 'CCTV Gap',
        emoji: '📹', location: 'dossier',
        accessRole: 'player1',
        hint: "A security video log discrepancy: a timestamp gap from 11:31 PM to 11:39 PM. Exactly eight minutes are missing.",
        requiresBoth: false,
      },
    },
    suspects: {
      marco_vidal: { name: 'Marco Vidal', emoji: '🤵', guilty: true, description: "The head bouncer. Has master keys and access to CCTV rooms." },
      diane_cho: { name: 'Diane Cho', emoji: '🎤', guilty: true, description: "The club's lead singer. Claimed she was on stage all night." },
      fingers_fen: { name: '"Fingers" Fen', emoji: '🃏', guilty: false, description: "A local pickpocket seen hovering near the coat check." },
    },
    correctAccusation: ['marco_vidal', 'diane_cho'],
    solveDialogue: [
      { speaker: 'Remy', text: "Marco. You killed the cameras at 11:31. Eight minutes. Just enough time to grab the brooch from the room." },
      { speaker: 'Luna', text: "And Diane — you weren't on stage. You were in the back room planning it. The bourbon glass says it all." },
      { speaker: 'Marco', text: "You can't prove—" },
      { speaker: 'Luna', text: "Pawn Shop 44 opens in twenty minutes. The receipt shows you pawned it together. Want to race?" },
    ],
    solveText: "Marco disabled the CCTV. Diane took the brooch. Case closed.",
  },
  {
    id: 1,
    name: "Pawn Shop 44",
    location: "Industrial District Alleyways",
    time: "12:15 AM",
    timerDuration: 480, // 8 minutes
    openingNarration: "The receipt from the club led you to Pawn Shop 44, a dusty front in the industrial district. Remy logs into the shop's local server from the alley, finding encrypted records. Luna slips inside the shop to examine the showcases and speak with the shady clerk. You must find the broker who is fencing the brooch...",
    rooms: ['counter', 'backroom', 'vault', 'alley'],
    roomAccess: {
      counter: ['player2'],
      backroom: ['player1'],
      vault: ['player1', 'player2'],
      alley: ['player1', 'player2'],
    },
    clues: {
      c1: {
        id: 'c1', label: 'Stolen Brooch',
        emoji: '💎', location: 'counter',
        accessRole: 'player2',
        hint: "Hidden under a stack of old watches. It's Diane's brooch, but it's already been sold to a third party.",
        requiresBoth: false,
      },
      c2: {
        id: 'c2', label: 'Transaction Ledger',
        emoji: '📖', location: 'backroom',
        accessRole: 'player1',
        hint: "Remy retrieves the ledger file: a transaction coded 'Neon Syndicate' signed by someone named 'The Broker'.",
        requiresBoth: false,
      },
      c3: {
        id: 'c3', label: 'Encrypted Safe',
        emoji: '🗄️', location: 'vault',
        accessRole: null,
        hint: "A high-security wall vault. Luna holds the scanner to read magnetic locks while Remy overrides the firmware. Inside is a syndicate contract.",
        requiresBoth: true,
      },
      c4: {
        id: 'c4', label: 'Muddy Bootprints',
        emoji: '👣', location: 'alley',
        accessRole: null,
        hint: "Bootprints outside. Luna measures the stride length; Remy cross-references the heavy rubber soles to Syndicate enforcer uniforms.",
        requiresBoth: true,
      },
      c5: {
        id: 'c5', label: 'Fence Logbook',
        emoji: '💾', location: 'backroom',
        accessRole: 'player1',
        hint: "A digital logbook containing scheduled drop-offs at the Neon Mahjong Parlor later tonight.",
        requiresBoth: false,
      },
    },
    suspects: {
      fingers_fen: { name: '"Fingers" Fen', emoji: '🃏', guilty: true, description: "A pickpocket who served as the runner to bring items from the club." },
      owner_bob: { name: 'Owner Bob', emoji: '👴', guilty: false, description: "The store owner. Claims he has no idea what his clerks do." },
      the_broker: { name: 'The Broker', emoji: '🕴️', guilty: true, description: "The syndicate's primary fence who purchased the brooch." },
    },
    correctAccusation: ['fingers_fen', 'the_broker'],
    solveDialogue: [
      { speaker: 'Luna', text: "Fingers. You were the runner who dropped this off. Your footprints match the alley." },
      { speaker: 'Remy', text: "And we have the digital transfer records from Bob's terminal. It was sent to 'The Broker' at the Mahjong Parlor." },
      { speaker: 'Fingers Fen', text: "Alright! I was just paid to deliver it. The Syndicate runs this whole block anyway." },
    ],
    solveText: "Fingers Fen delivered the brooch to The Broker. Case closed.",
  },
  {
    id: 2,
    name: "The Neon Syndicate",
    location: "The Neon Mahjong Parlor",
    time: "01:05 AM",
    timerDuration: 480,
    openingNarration: "The parlor is thick with cigarette smoke and clacking mahjong tiles. Remy sits in a parked van outside, tapping into the local surveillance feed and building schematics. Luna has disguised herself as a high-roller to gain entry to the tables. A key Syndicate boss is here...",
    rooms: ['lobby', 'mahjong_hall', 'vip_room', 'security_office'],
    roomAccess: {
      lobby: ['player1', 'player2'],
      mahjong_hall: ['player2'],
      security_office: ['player1'],
      vip_room: ['player1', 'player2'],
    },
    clues: {
      c1: {
        id: 'c1', label: 'Marked Tiles',
        emoji: '🀄', location: 'mahjong_hall',
        accessRole: 'player2',
        hint: "Luna notices subtle scrapes on the bamboo tiles. The games are rigged to filter money to the VIP tables.",
        requiresBoth: false,
      },
      c2: {
        id: 'c2', label: 'VIP Guest List',
        emoji: '📋', location: 'security_office',
        accessRole: 'player1',
        hint: "Remy pulls the list. The Broker is here tonight, meeting with Boss Zhao in the back room.",
        requiresBoth: false,
      },
      c3: {
        id: 'c3', label: "Broker's Notebook",
        emoji: '📓', location: 'vip_room',
        accessRole: null,
        hint: "Left behind on the VIP table. Luna creates a distraction while Remy downloads the photos of the hand-written pages.",
        requiresBoth: true,
      },
      c4: {
        id: 'c4', label: 'Security Override Code',
        emoji: '🔑', location: 'security_office',
        accessRole: 'player1',
        hint: "Remy hacks the control terminal, disabling the silent alarms for the server room downstairs.",
        requiresBoth: false,
      },
      c5: {
        id: 'c5', label: 'Syndicate Ledger',
        emoji: '📂', location: 'vip_room',
        accessRole: null,
        hint: "A paper ledger containing coordinates to the main Syndicate database server room.",
        requiresBoth: true,
      },
    },
    suspects: {
      the_broker: { name: 'The Broker', emoji: '🕴️', guilty: true, description: "The Syndicate fence. Meeting with Boss Zhao." },
      boss_zhao: { name: 'Boss Zhao', emoji: '🐉', guilty: true, description: "The ruthless head of the Neon Syndicate." },
      dealer_li: { name: 'Dealer Li', emoji: '🃏', guilty: false, description: "The card dealer. Just works for tips, seemingly clueless." },
    },
    correctAccusation: ['the_broker', 'boss_zhao'],
    solveDialogue: [
      { speaker: 'Luna', text: "Boss Zhao. We found your marked tiles and the transactions under the table." },
      { speaker: 'Remy', text: "Your VIP ledger outlines the entire distribution network. It points directly to your central server room downstairs." },
      { speaker: 'Boss Zhao', text: "You think you can get in there? You will never leave this room." },
    ],
    solveText: "The Broker and Boss Zhao were coordinating the distribution. Case closed.",
  },
  {
    id: 3,
    name: "The Server Room",
    location: "Syndicate HQ Sub-Basement",
    time: "01:42 AM",
    timerDuration: 480,
    openingNarration: "You've slipped into the cold sub-basement. Glowing server racks hum. Luna enters the high-voltage server zone to physically extract hard drives. Remy stays in the control booth, checking cooling vents and overriding firewalls. Watch out — the server room requires specialized tools...",
    rooms: ['hallway', 'server_room', 'control_room', 'generator_room'],
    roomAccess: {
      hallway: ['player1', 'player2'],
      server_room: ['player2'],
      control_room: ['player1'],
      generator_room: ['player1', 'player2'],
    },
    clues: {
      c1: {
        id: 'c1', label: 'Encrypted Drive',
        emoji: '💾', location: 'server_room',
        accessRole: 'player2',
        hint: "A heavy-duty solid-state drive locked in rack C4. Luna needs to pull it.",
        requiresBoth: false,
      },
      c2: {
        id: 'c2', label: 'Network Schematic',
        emoji: '🗺️', location: 'control_room',
        accessRole: 'player1',
        hint: "A paper map showing the ventilation path and electrical overrides.",
        requiresBoth: false,
      },
      c3: {
        id: 'c3', label: 'UV Torch',
        emoji: '🔦', location: 'server_room',
        accessRole: 'player2',
        hint: "Luna finds a specialized UV Torch in the maintenance cabinet. She must transfer it to Remy to scan security logs.",
        requiresBoth: false,
      },
      c4: {
        id: 'c4', label: 'Central Console',
        emoji: '🖥️', location: 'generator_room',
        accessRole: null,
        hint: "Both players must access the generator room together. Remy enters the bypass keys while Luna holds the manual lever.",
        requiresBoth: true,
      },
      c5: {
        id: 'c5', label: 'UV Scanned Log',
        emoji: '📝', location: 'dossier',
        accessRole: 'player1',
        hint: "With the UV Torch transferred from Luna, Remy scans the console printouts to reveal the corrupt mayor's hidden signatures.",
        requiresBoth: false,
      },
    },
    suspects: {
      boss_zhao: { name: 'Boss Zhao', emoji: '🐉', guilty: true, description: "He controls the servers but doesn't know the tech details." },
      engineer_chen: { name: 'Engineer Chen', emoji: '👓', guilty: true, description: "The syndicate's lead systems architect who hid the data." },
      guard_vance: { name: 'Guard Vance', emoji: '👮', guilty: false, description: "On-duty security guard. Fell asleep at his post." },
    },
    correctAccusation: ['boss_zhao', 'engineer_chen'],
    solveDialogue: [
      { speaker: 'Remy', text: "Chen. You encrypted these files using a dual-key system, leaving a backdoor for yourself." },
      { speaker: 'Luna', text: "And we have the drive. The UV scan revealed your hidden access notes on the console." },
      { speaker: 'Engineer Chen', text: "No... I was forced to write that! Zhao would have killed me!" },
    ],
    solveText: "Engineer Chen built the system. Boss Zhao funded it. Case closed.",
  },
  {
    id: 4,
    name: "Rain-Slicked Roof",
    location: "Syndicate HQ Rooftop",
    time: "02:20 AM",
    timerDuration: 480,
    openingNarration: "Alarms blare. A helicopter sits on the helipad, rotors spinning. The corrupt Mayor is trying to flee the country with the Syndicate's ledger. Luna climbs the scaffolding to disable the launch systems. Remy hacks the helicopter's guidance system from the control tower. This is the final showdown...",
    rooms: ['helipad', 'crane', 'control_tower', 'catwalk'],
    roomAccess: {
      helipad: ['player1', 'player2'],
      crane: ['player1'],
      control_tower: ['player1'],
      catwalk: ['player2'],
    },
    clues: {
      c1: {
        id: 'c1', label: 'Flight Plan',
        emoji: '✈️', location: 'control_tower',
        accessRole: 'player1',
        hint: "A flight plan bound for a non-extradition country, signed off by the Mayor's office.",
        requiresBoth: false,
      },
      c2: {
        id: 'c2', label: 'Dropped Briefcase',
        emoji: '💼', location: 'catwalk',
        accessRole: 'player2',
        hint: "A leather briefcase containing bundles of unmarked cash and duplicate syndicate keys.",
        requiresBoth: false,
      },
      c3: {
        id: 'c3', label: 'Crane Override',
        emoji: '🏗️', location: 'crane',
        accessRole: 'player1',
        hint: "Remy overrides the crane to swing a cargo container, blocking the helicopter's takeoff path.",
        requiresBoth: false,
      },
      c4: {
        id: 'c4', label: 'Helipad Gates',
        emoji: '🚧', location: 'helipad',
        accessRole: null,
        hint: "Both players must lock down the helipad gates. Luna secures the physical locks while Remy overrides the electronic door.",
        requiresBoth: true,
      },
      c5: {
        id: 'c5', label: 'Mayor\'s Badge',
        emoji: '🎖️', location: 'helipad',
        accessRole: null,
        hint: "Found dropped near the cockpit. The official seal proves the Mayor's physical presence at the escape attempt.",
        requiresBoth: true,
      },
    },
    suspects: {
      boss_zhao: { name: 'Boss Zhao', emoji: '🐉', guilty: true, description: "Attempting to board the helicopter with the loot." },
      corrupt_mayor: { name: 'Mayor Sterling', emoji: '🏛️', guilty: true, description: "The city's mayor. Deep in the Syndicate's pocket." },
      pilot_vance: { name: 'Pilot Vance', emoji: '🚁', guilty: false, description: "The helicopter pilot. Just hired for a private charter." },
    },
    correctAccusation: ['boss_zhao', 'corrupt_mayor'],
    solveDialogue: [
      { speaker: 'Luna', text: "It's over, Sterling. We blocked the helipad. There's nowhere to go." },
      { speaker: 'Remy', text: "We have your flight plans, the cash, and your signature on the Syndicate's contracts." },
      { speaker: 'Mayor Sterling', text: "Wait! We can strike a deal. I can make all your records disappear..." },
      { speaker: 'Luna', text: "Save it for the judge. Shadow City belongs to the light now." },
    ],
    solveText: "Mayor Sterling and Boss Zhao were arrested at the helipad. Case complete!",
  }
];
