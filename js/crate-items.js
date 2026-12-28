// The things that can't be bought: what comes out of crates, and what challenges unlock.
// First the crates and their contents, then how each item looks.

const CRATES = {
  meadow: {
    name: 'Meadow crate',
    col: '#6cbf45',
    trim: '#ffd23a',
    crate: 10,
    key: 15,
    from: 'Clear day 2',
    items: `hat.daisy=Daisy=common face.round=Round glasses=common coat.clover=Clover=common
      coat.buttercup=Buttercup=common trail.leaves=Leaves=common wings.leaf=Leaf wings=common
      hat.toadstool=Toadstool=rare hat.frog=Frog hat=rare wings.ladybird=Ladybird wings=rare
      trail.dandelion=Dandelion=rare hat.flowerpot=Flowerpot=epic wings.butterfly=Butterfly wings=epic
      coat.blossom=Cherry blossom=epic hat.nest=Bird's nest=legendary wings.glass=Stained glass wings=mythic`,
  },
  sunshine: {
    name: 'Sunshine crate',
    col: '#3fb4d8',
    trim: '#ffe27a',
    crate: 10,
    key: 15,
    from: 'Clear day 4',
    items: `face.sun=Sunglasses=common hat.cap=Beach cap=common coat.lemon=Lemon=common
      coat.melon=Watermelon=common trail.drops=Water drops=common hat.bucket=Bucket hat=rare
      face.snorkel=Snorkel=rare trail.popcorn=Popcorn=rare wings.surf=Surf wings=rare
      hat.pineapple=Pineapple=epic coat.tropical=Tropical=epic hat.icecream=Dropped ice cream=legendary
      trail.sunbeam=Sunbeam=mythic`,
  },
  beach: {
    name: 'Neon beach crate',
    col: '#ff4f9a',
    trim: '#2ee6d6',
    planks: ['#ff9a4a', '#ff4f8f', '#8a3fc4'], // a sunset, from the bottom up
    scene: 'beach', // what is behind it while it opens
    crate: 12,
    key: 18,
    from: 'Clear day 6',
    items: `hat.sunvisor=Sun visor=common face.aviator=Aviators=common coat.flamingo=Flamingo pink=common
      trail.shells=Seashells=common trail.palms=Palm leaves=common
      hat.waffles=Breakfast=rare hat.phones=Headphones=rare hat.shaggy=Shaggy cut=rare hat.mailbox=Mailbox=rare
      wings.sunset=Sunset wings=rare trail.tapes=Cassette tapes=rare
      face.amber=Amber shades=epic hat.flamingo=Pool flamingo=epic hat.palm=Palm island=epic
      hat.gator=Lazy gator=epic coat.barry=Barry Buzzetti=epic trail.neon=Neon strip=epic
      hat.afro=Big afro=legendary coat.chrome=Rainbow chrome=legendary hat.skyline=Neon skyline=legendary
      hat.hauler=Honey hauler=mythic`,
  },
  nights: {
    name: 'Neon nights crate',
    col: '#8a3fe0',
    trim: '#ff3fa4',
    planks: ['#2a1a5e', '#3d2486', '#5a35b0'],
    lid: ['#231650', '#17102e'],
    scene: 'nights',
    crate: 13,
    key: 19,
    from: 'Clear day 8',
    items: `face.hearts=Heart shades=common hat.snapback=Backwards cap=common coat.leopard=Leopard print=common
      trail.notes=Music notes=common trail.confetti=Confetti=common hat.pro=The Pro=rare
      hat.boombox=Boombox=rare wings.laser=Laser wings=rare coat.tiger=White tiger=rare
      hat.hot=Hot 2gether=epic hat.disco=Disco ball=epic face.chrome=Chrome visor=epic trail.bolts=Lightning=epic
      hat.stone=Irredeemabee=legendary coat.blackgold=Black and gold=legendary hat.yacht=Party yacht=mythic`,
  },
  spooky: {
    name: 'Spooky crate',
    col: '#f07a2c',
    trim: '#7a4fc0',
    crate: 12,
    key: 18,
    from: 'Clear day 7',
    items: `hat.acorn=Acorn cap=common hat.beanie=Beanie=common face.patch=Eye patch=common
      coat.rust=Rust=common coat.pumpkin=Pumpkin spice=common trail.autumn=Autumn leaves=common
      wings.cobweb=Cobweb wings=common hat.pumpkin=Jack-o'-lantern=rare face.monocle=Monocle=rare
      wings.bat=Bat wings=rare trail.bats=Bats=rare coat.bones=Bones=rare
      hat.cauldron=Cauldron=epic coat.franken=Frankenbee=epic trail.ghosts=Ghosts=epic
      wings.phoenix=Phoenix wings=legendary coat.ghost=Ghost=mythic`,
  },
  starlight: {
    name: 'Starlight crate',
    col: '#5a5fd8',
    trim: '#7ff0e4',
    crate: 12,
    key: 18,
    from: 'Clear day 9',
    items: `hat.nightcap=Night cap=common hat.boppers=Star boppers=common face.stars=Star shades=common
      wings.frost=Frost wings=common coat.dusk=Dusk=common coat.teal=Deep teal=common
      trail.moons=Moons=common trail.fireflies=Fireflies=common hat.moon=Crescent moon=rare
      face.visor=Visor=rare wings.neon=Neon wings=rare coat.neon=Neon=rare trail.comets=Comets=rare
      hat.space=Space helmet=epic hat.ufo=Flying saucer=epic coat.nebula=Nebula=epic
      trail.planets=Planets=epic wings.aurora=Aurora wings=legendary coat.galaxy=Galaxy=mythic`,
  },
  royal: {
    name: 'Royal crate',
    col: '#c22a6e',
    trim: '#ffc021',
    crate: 15,
    key: 22,
    from: 'Beat the boss on day 5 or 10',
    keyed: true,
    items: `hat.feather=Feather cap=common hat.bow=Bow=common face.gold=Golden glasses=common
      wings.silk=Silk wings=common coat.ruby=Ruby=common coat.sapphire=Sapphire=common
      coat.emerald=Emerald=common coat.amethyst=Amethyst=common trail.gold=Gold dust=common
      hat.knight=Knight helmet=rare hat.jester=Jester hat=rare face.mask=Masquerade mask=rare
      wings.dragonfly=Dragonfly wings=rare coat.chess=Chessboard=rare trail.rubies=Rubies=rare
      hat.tiara=Tiara=epic hat.horns=Dragon horns=epic wings.angel=Angel wings=epic
      trail.fireworks=Fireworks=epic coat.gold=Solid gold=legendary hat.diamond=Diamond crown=mythic`,
  },
  boss: {
    name: 'Boss crate',
    col: '#b9302a',
    trim: '#ffc021',
    crate: 14,
    key: 20,
    from: 'Beat a boss in its lair',
    keyed: true, // whoever drops it drops the key too
    items: `hat.headband=Snip's headband=common hat.lily=Lily pad=common face.plaster=Plaster=common
      face.fangs=Fangs=common coat.toad=Toad skin=common trail.stingers=Stingers=common
      hat.captain=Captain's cap=rare face.tash=Sarge's moustache=rare coat.cloak=King's cloak=rare
      wings.mantis=Mantis wings=rare trail.tongue=Long tongue=rare hat.bear=Bear hat=epic
      hat.spider=Grand arachnid=epic coat.vespera=Vespera's colours=epic wings.rime=Frost moth wings=epic
      hat.barnaby=Baby Barnaby=legendary hat.trophy=Golden trophy=mythic`,
  },
  frost: {
    name: 'Frost crate',
    col: '#8ecdf0',
    trim: '#f4fbff',
    crate: 15,
    key: 22,
    from: 'Clear day 12 or 14, or beat Rime on day 15,',
    north: true, // nobody can buy one before they have been to the Frozen north
    items: `hat.muffs=Earmuffs=common hat.bobble=Bobble hat=common face.goggles=Ski goggles=common
      coat.glacier=Glacier=common trail.snowballs=Snowballs=common trail.skates=Ice skates=common
      hat.trapper=Trapper hat=rare hat.penguin=Penguin=rare coat.tux=Penguin suit=rare
      wings.flake=Snowy wings=rare hat.snowman=Little snowman=epic wings.icicle=Icicle wings=epic
      coat.jumper=Knitted jumper=epic hat.igloo=Igloo=legendary hat.campfire=Campfire=mythic`,
  },
};
// Challenge skins. js/quests.js says how each one is won
const QUEST_ITEMS = `hat.flowers=Flower crown=rare hat.horn=Beetle horn=rare trail.honey=Honey drops=rare
  coat.china=Porcelain=epic face.granny=Granny glasses=epic trail.flames=Flames=epic
  wings.gold=Golden wings=legendary hat.vespera=Vespera's crown=legendary trail.aurora=Northern lights=legendary
  face.keith=Breakfast moustache=epic trail.crumbs=Toast crumbs=epic hat.veil=Beekeeper's hat=legendary
  hat.pip=Mum's bobble hat=rare hat.sweat=Dare headband=rare hat.rock=A rock=epic
  coat.prism=Prism=mythic coat.nightmare=Nightmare coat=mythic hat.nightmare=Nightmare horns=mythic
  face.nightmare=Nightmare eyes=mythic wings.nightmare=Nightmare wings=mythic`;

(() => {
  const { SHOP, HATS, FACES, WINGS, COATS, TRAILS, OPEN, tools } = OUTFITS,
    { both, brim, star, shape } = tools,
    { crown } = MODELS.parts,
    FRONT = Math.PI / 2; // turns a flat shape to face the way the bee is looking

  // Adds a list of items to the shop's data, and turns the text into a list of ids
  const add = (text, from) =>
    text
      .replace(/\s+(?=(hat|face|wings|coat|trail)\.)/g, '\n')
      .split('\n')
      .map((line) => {
        const [id, name, tier] = line.trim().split('='),
          [slot, k] = id.split('.');
        SHOP[slot].items[k] = [name, null, tier, from];
        return id;
      });
  for (const k in CRATES) CRATES[k].items = add(CRATES[k].items, k);
  add(QUEST_ITEMS, 'quest');

  // ==== Hats. y = 0 is the top of the head, the head has radius 1, and x points forward ====
  const duo = (a, b) => (i, j) => ((i + j) % 2 ? a : b),
    sides = (a, b) => (_, j) => (j % 2 ? a : b);
  // a small flower facing forward
  function flower(m, r, petals, col, heart = '#ffc021') {
    for (let i = 0; i < petals; i++)
      m.at({ rz: (i / petals) * 2 * Math.PI }, () =>
        m.gem(
          [
            [0, 0.1 * r],
            [0.32 * r, 0.6 * r],
            [0, r],
            [-0.32 * r, 0.6 * r],
          ],
          col,
          { h: 0.08 * r, thick: 0.04, mid: [0, 0.55 * r] },
        ),
      );
    m.at({ z: 0.08 * r }, () => m.ball(r * 0.3, r * 0.3, r * 0.2, 6, 4, heart));
  }
  const dome = (m, rows, col, seg = 9) => m.lathe(rows, seg, col);
  const shadeOf = (hex) =>
    '#' +
    SCENERY.rgb(hex)
      .map((v) =>
        Math.round(v * 0.8)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('');
  // a shape seen from the side, made half as thick as half says on each side of z
  const slab = (m, pts, half, col, z = 0) => m.at({ z, rx: -FRONT }, () => m.plate(pts, half, col));
  // a box with a lighter top
  const sides6 = (col) => (i) => (i === 2 ? col : i < 2 ? col : shadeOf(col));
  // the outline of a heart, about r high and wide
  const heart = (r, n = 16) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i / n) * 2 * Math.PI;
      return [
        ((16 * Math.sin(t) ** 3) / 17) * r,
        ((13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17) * r,
      ];
    });
  // a tongue of fire
  const flame = (m, x, z, h, r, col, low = 0) =>
    m.at({ x, z, y: low, rz: -x * 0.35, rx: z * 0.35 }, () =>
      m.lathe(
        [
          [0, r * 0.55],
          [h * 0.3, r],
          [h * 0.66, r * 0.52],
          [h, 0.01],
        ],
        6,
        col,
      ),
    );
  // a leaning palm tree, standing at y 0.25
  function PALM(m) {
    m.tube(
      [
        [-0.1, 0.22, 0],
        [-0.2, 0.7, 0],
        [-0.08, 1.16, 0],
        [0.14, 1.5, 0],
      ],
      [0.14, 0.11, 0.09, 0.08],
      6,
      (i) => (i % 2 ? '#b57a48' : '#9a6236'),
    );
    for (let i = 0; i < 7; i++)
      m.at({ x: 0.14, y: 1.5, ry: i * 0.898 + 0.3 }, () =>
        m.tube(
          [
            [0, 0, 0],
            [0.4, 0.2, 0],
            [0.74, 0.02, 0],
            [0.92, -0.32, 0],
          ],
          [0.05, 0.15, 0.12, 0.005],
          4,
          i % 2 ? '#3fae58' : '#5ccb62',
        ),
      );
    for (const [x, z] of [
      [0.24, 0.08],
      [0.08, -0.1],
      [0.06, 0.1],
    ])
      m.at({ x, y: 1.38, z }, () => m.ball(0.1, 0.1, 0.1, 6, 4, '#7a4524'));
  }
  Object.assign(HATS, {
    headband(m) {
      m.at({ y: -0.62, rx: Math.PI / 2 }, () => m.hoop(0.98, 0.98, 0.13, 4, '#e2342f'));
      m.at({ x: 0.98, y: -0.62, ry: FRONT }, () =>
        m.gem(
          [
            [-0.32, 0.17],
            [0.32, 0.17],
            [0.32, -0.17],
            [-0.32, -0.17],
          ],
          '#dfe6ec',
          { h: 0.05, thick: 0.13, flat: 0.75 },
        ),
      );
      for (const [a, z] of [
        [0.35, 0.12],
        [-0.1, -0.14],
      ])
        m.at({ x: -0.95, y: -0.6, z, rz: a }, () =>
          m.plate(
            [
              [0, -0.12],
              [0, 0.12],
              [-0.95, 0.2],
              [-0.78, 0],
              [-0.98, -0.16],
            ],
            0.03,
            '#c42a30',
          ),
        );
    },
    lily(m) {
      m.at({ rz: 0.1 }, () => {
        dome(
          m,
          [
            [-0.02, 1.16],
            [0.1, 1.22],
            [0.18, 0.06],
          ],
          sides('#3f9a4a', '#57b454'),
          11,
        );
        m.at({ x: -0.25, y: 0.3 }, () => {
          for (let i = 0; i < 7; i++)
            m.at({ ry: i * 0.898 }, () =>
              m.tube(
                [
                  [0, -0.12, 0],
                  [0.26, 0.1, 0],
                  [0.42, 0.42, 0],
                ],
                [0.06, 0.16, 0.006],
                4,
                i % 2 ? '#ffb3d4' : '#ff8fc0',
              ),
            );
          m.ball(0.16, 0.18, 0.16, 6, 4, '#ffd23a');
        });
      });
    },
    captain(m) {
      dome(
        m,
        [
          [-0.18, 0.99],
          [0.2, 1.0],
        ],
        '#23304f',
        10,
      );
      dome(
        m,
        [
          [0.2, 1.02],
          [0.52, 1.4],
          [0.7, 1.15],
          [0.78, 0.05],
        ],
        sides('#3a5190', '#2f4270'),
        10,
      );
      m.at({ x: 0.72, y: -0.12, rz: -0.26 }, () =>
        m.plate(
          [
            [0, -0.8],
            [0.55, -0.56],
            [0.74, 0],
            [0.55, 0.56],
            [0, 0.8],
          ],
          0.04,
          '#17100f',
        ),
      );
      m.at({ x: 1.06, y: 0.28, ry: FRONT }, () => m.gem(star(0.32), '#ffd23a', { h: 0.1, thick: 0.04 }));
    },
    bear(m) {
      const fur = sides('#8a5632', '#754524');
      dome(
        m,
        [
          [-0.72, 1.04],
          [-0.2, 1.1],
          [0.24, 0.92],
          [0.44, 0.05],
        ],
        fur,
        10,
      );
      both((s) =>
        m.at({ x: -0.05, y: 0.34, z: s * 0.68 }, () => {
          m.ball(0.34, 0.36, 0.22, 8, 5, fur);
          m.at({ x: 0.12 }, () => m.ball(0.2, 0.22, 0.18, 6, 4, '#d99a72'));
        }),
      );
      // his face looks out over yours, still with honey on it
      both((s) => m.at({ x: 0.92, y: 0.08, z: s * 0.32 }, () => m.ball(0.1, 0.12, 0.1, 6, 4, '#17100f')));
      m.at({ x: 1.02, y: -0.16 }, () => {
        m.ball(0.3, 0.22, 0.32, 7, 5, '#e6b985');
        m.at({ x: 0.26, y: 0.1 }, () => m.ball(0.1, 0.08, 0.12, 6, 4, '#24140c'));
        m.at({ x: 0.04, y: -0.1 }, () => m.ball(0.29, 0.14, 0.31, 7, 4, '#ffc021'));
      });
    },
    spider(m) {
      m.at({ y: 0.42 }, () => {
        m.at({ x: -0.32, y: 0.12 }, () => m.ball(0.42, 0.36, 0.38, 7, 5, sides('#7a3fb0', '#5b2a86')));
        m.at({ x: 0.24, y: 0.04 }, () => {
          m.ball(0.32, 0.29, 0.31, 7, 5, '#8a4fc0');
          both((s) =>
            m.at({ x: 0.2, y: 0.08, z: s * 0.14 }, () => {
              m.ball(0.12, 0.13, 0.12, 6, 4, '#ffffff');
              m.at({ x: 0.09 }, () => m.ball(0.05, 0.07, 0.06, 5, 3, '#17100f'));
            }),
          );
          // a bow, tied by her grandmother
          both((s) =>
            m.at({ x: -0.05, y: 0.34, z: s * 0.13 }, () => m.ball(0.09, 0.1, 0.14, 5, 3, '#ff8fb8')),
          );
        });
        for (let i = 0; i < 4; i++)
          both((s) => {
            const a = 0.75 - i * 0.5;
            m.tube(
              [
                [a * 0.15, 0, s * 0.2],
                [a * 0.6, 0.4, s * 0.56],
                [a * 0.95, -0.42, s * 0.86],
              ],
              [0.06, 0.055, 0.03],
              4,
              '#4a2070',
            );
          });
      });
    },
    barnaby(m) {
      // the king himself, when he was small
      m.at({ x: -0.42, y: 0.42, s: 0.62 }, () => {
        m.at({ x: -0.3 }, () =>
          m.ball(0.75, 0.55, 0.62, 10, 6, (i, j) =>
            Math.min(j, 9 - j) < 3 && i < 5 ? '#e2342f' : '#7a5fd0',
          ),
        );
        m.at({ x: 0.62, y: 0.2 }, () => {
          m.ball(0.45, 0.42, 0.45, 7, 5, '#a08cf0');
          MODELS.parts.bigEyes(m, 0.45);
          crown(m, 0.52, 0.72, '#ffd23a', '#5cb4f0', 5);
        });
        for (const x of [-0.6, -0.1])
          both((s) => m.at({ x, y: -0.5, z: s * 0.42 }, () => m.ball(0.17, 0.2, 0.14, 5, 4, '#ffd23a')));
      });
      m.at({ x: 0.52, y: 0.4 }, () =>
        m.ball(0.46, 0.46, 0.46, 9, 7, (i, j) => ['#ffffff', '#dfeef8', '#bcd9eb'][(i * 2 + j) % 3]),
      );
    },
    trophy(m) {
      const gold = sides('#ffd84a', '#ffb81f');
      dome(
        m,
        [
          [0, 0.6],
          [0.18, 0.56],
          [0.24, 0.2],
          [0.56, 0.15],
          [0.66, 0.34],
          [1.02, 0.66],
          [1.5, 0.72],
          [1.54, 0.62],
        ],
        (i, j) => (i < 1 ? '#5a3a22' : gold(i, j)),
        10,
      );
      dome(
        m,
        [
          [1.42, 0.6],
          [1.46, 0.04],
        ],
        '#e08a10',
        10,
      );
      both((s) => m.at({ y: 1.12, z: s * 0.78, ry: FRONT }, () => m.hoop(0.26, 0.32, 0.075, 5, '#ffc93a')));
      m.at({ x: 0.69, y: 1.1, ry: FRONT }, () => m.gem(star(0.3), '#fff3b0', { h: 0.1, thick: 0.05 }));
    },
    sunvisor(m) {
      dome(
        m,
        [
          [-0.22, 1.0],
          [0.1, 0.99],
        ],
        sides('#ffffff', '#e6f4f4'),
        12,
      );
      m.at({ y: -0.12, rz: -0.14 }, () =>
        m.plate(
          [
            [0.55, -0.92],
            [1.3, -0.74],
            [1.72, 0],
            [1.3, 0.74],
            [0.55, 0.92],
          ],
          0.05,
          '#ff5fa8cc',
        ),
      );
    },
    shaggy(m) {
      // long layers round the back and sides, a shorter layer on top, and a fringe parted in the middle
      const lock = (a, col, out, low, from = 0.05, wide = 0.27) => {
        const c = Math.cos(a),
          z = Math.sin(a),
          flick = Math.sin(a * 7.3) * 0.1;
        m.tube(
          [
            [c * from - 0.04, 0.1, z * from],
            [c * 0.72 - 0.04, 0.02, z * 0.74],
            [c * out - 0.04, low * 0.46, z * out],
            [c * (out + 0.03) - 0.04, low * 0.86, z * (out + 0.03)],
            [c * (out + 0.2 + flick) - 0.04, low, z * (out + 0.2 + flick)],
          ],
          [wide * 0.7, wide, wide, wide * 0.72, 0.01],
          5,
          (i, j) => ((i + j) % 2 ? col : shadeOf(col)),
        );
      };
      for (let i = 0; i < 13; i++) lock(1.08 + (i / 12) * 4.12, '#8a5630', 1.04, -1.5 - (i % 3) * 0.12);
      for (let i = 0; i < 11; i++) lock(0.92 + (i / 10) * 4.44, i % 2 ? '#a86c3e' : '#b97c4a', 1.12, -0.86);
      for (const s of [-1, 1])
        for (const [a, low, col] of [
          [0.26, -0.42, '#b97c4a'],
          [0.56, -0.46, '#a86c3e'],
          [0.98, -0.8, '#b97c4a'],
        ])
          m.tube(
            [
              [-0.1, 0.16, s * 0.04],
              [Math.cos(a) * 0.68, 0.14, s * Math.sin(a) * 0.8],
              [Math.cos(a) * 1.02, low * 0.4, s * (Math.sin(a) * 1.05 + 0.06)],
              [Math.cos(a) * 1.04, low, s * (Math.sin(a) * 1.1 + 0.26)],
            ],
            [0.18, 0.24, 0.2, 0.01],
            5,
            (i, j) => ((i + j) % 2 ? col : shadeOf(col)),
          );
    },
    afro(m) {
      // one big ball of curls, with a gap for the face
      const n = 74;
      m.at({ x: -0.26, y: -0.62 }, () => m.ball(1.14, 1.2, 1.2, 9, 7, '#2a1628'));
      for (let i = 0; i < n; i++) {
        const y = 1 - ((i + 0.5) / n) * 1.86,
          r = Math.sqrt(1 - y * y),
          a = i * 2.39996,
          x = Math.cos(a) * r,
          z = Math.sin(a) * r;
        if (x > 0.42 && y < 0.36) continue;
        const k = 0.3 + 0.07 * Math.sin(i * 5.1);
        m.at({ x: -0.26 + x * 1.2, y: -0.56 + y * 1.3, z: z * 1.34, ry: i, rx: i * 2 }, () =>
          m.ball(k, k, k, 5, 4, ['#3a2038', '#2e1a2e', '#4a2846', '#6a3460'][(i * 7) % 11 ? i % 3 : 3]),
        );
      }
    },
    mailbox(m) {
      m.box([-0.13, -0.1, -0.13], [0.13, 0.5, 0.13], sides6('#a5673a'));
      const paint = '#2fc4c4';
      m.at({ x: 0.04 }, () => {
        m.box([-0.68, 0.48, -0.36], [0.62, 0.86, 0.36], sides6(paint));
        m.tube(
          [
            [-0.68, 0.86, 0],
            [0.62, 0.86, 0],
          ],
          0.36,
          8,
          (_, j) => (j % 2 ? paint : '#28b2b6'),
        );
        // left open, because there is post
        m.at({ x: 0.63, y: 0.5, rz: -1.05 }, () => {
          m.box([0, 0, -0.36], [0.06, 0.36, 0.36], '#ff6fb0');
          m.at({ y: 0.36, ry: 0 }, () =>
            m.tube(
              [
                [0, 0, 0],
                [0.06, 0, 0],
              ],
              0.36,
              8,
              '#ff6fb0',
            ),
          );
        });
        m.at({ x: 0.63, y: 0.86, ry: FRONT }, () =>
          m.gem(SCENERY.ring(8, 0.3), '#123c48', { h: 0.002, thick: 0.01 }),
        );
        m.box([0.62, 0.54, -0.28], [0.645, 0.88, 0.28], '#123c48');
        for (const [y, z, a, col] of [
          [0.66, -0.06, 0.16, '#fff3dc'],
          [0.8, 0.05, -0.2, '#ffe0ea'],
        ])
          m.at({ x: 0.62, y, z, ry: a, rz: 0.1 }, () => {
            m.box([-0.1, -0.02, -0.2], [0.36, 0.03, 0.2], col);
            m.at({ x: 0.2, y: 0.03 }, () => m.ball(0.06, 0.03, 0.06, 6, 3, '#e2342f'));
          });
        // the flag is up
        m.box([0.1, 0.78, 0.36], [0.18, 1.42, 0.41], '#e2342f');
        m.box([-0.2, 1.2, 0.36], [0.18, 1.44, 0.42], '#e2342f');
      });
    },
    waffles(m) {
      // three waffles, not stacked very carefully
      const grill = '#c97a2a',
        dough = '#f2b659';
      [
        [0, 0, 0, 0.98],
        [0.08, 0.24, -0.06, 0.95],
        [-0.04, 0.48, 0.05, 0.92],
      ].forEach(([x, y, z, R], n) =>
        m.at({ x, y: y - 0.06, z, ry: n * 0.7 + 0.2 }, () => {
          dome(
            m,
            [
              [0, R * 0.93],
              [0.05, R],
              [0.16, R],
              [0.17, R * 0.93],
            ],
            (i, j) => (i === 1 ? (j % 2 ? dough : '#e6a344') : grill),
            14,
          );
          for (let i = -2; i <= 2; i++) {
            const o = i * R * 0.36,
              l = Math.sqrt(R * R - o * o) * 0.97;
            m.box([-l, 0.15, o - 0.055], [l, 0.225, o + 0.055], dough);
            m.box([o - 0.055, 0.15, -l], [o + 0.055, 0.22, l], dough);
          }
        }),
      );
      // honey over the top, running down the sides
      m.at({ y: 0.62 }, () => {
        const pool = Array.from({ length: 12 }, (_, i) => {
          const r = 0.56 + 0.13 * Math.sin(i * 2.6);
          return [Math.cos((i / 12) * 6.283) * r, Math.sin((i / 12) * 6.283) * r];
        });
        m.plate(pool, 0.05, '#ff9f1c');
        for (const [a, low] of [
          [0.3, -0.42],
          [1.25, -0.62],
          [2.5, -0.3],
          [3.7, -0.55],
          [5.2, -0.34],
        ]) {
          const c = Math.cos(a),
            z = Math.sin(a);
          m.tube(
            [
              [c * 0.5, 0.02, z * 0.5],
              [c * 0.93, 0.02, z * 0.93],
              [c * 1.03, -0.14, z * 1.03],
              [c * 1.03, low, z * 1.03],
            ],
            [0.13, 0.12, 0.09, 0.1],
            6,
            '#ffa726',
          );
        }
        m.at({ x: -0.04, y: 0.05, ry: 0.5, rz: 0.06 }, () =>
          m.box([-0.24, 0, -0.24], [0.24, 0.17, 0.24], sides6('#fff2a8')),
        );
        m.at({ x: 0.46, y: 0.17, z: 0.2 }, () => m.ball(0.17, 0.2, 0.17, 7, 5, '#e2342f'));
        m.at({ x: 0.46, y: 0.35, z: 0.2 }, () => m.ball(0.12, 0.05, 0.12, 5, 3, '#4f9a3e'));
        for (const [x, z] of [
          [0.24, 0.5],
          [-0.42, 0.34],
          [0.3, -0.42],
        ])
          m.at({ x, y: 0.12, z }, () => m.ball(0.11, 0.11, 0.11, 6, 4, '#4a5fc4'));
      });
    },
    snapback(m) {
      dome(
        m,
        [
          [-0.16, 0.97],
          [0.24, 0.93],
          [0.56, 0.62],
          [0.7, 0.05],
        ],
        sides('#4b2a9a', '#3b2080'),
        8,
      );
      m.at({ y: -0.08, rz: 0.2 }, () =>
        m.plate(
          [
            [-0.6, -0.7],
            [-1.4, -0.56],
            [-1.62, 0],
            [-1.4, 0.56],
            [-0.6, 0.7],
          ],
          0.05,
          '#ff3fa4',
        ),
      );
      m.at({ y: 0.72 }, () => m.ball(0.1, 0.07, 0.1, 6, 3, '#ff3fa4'));
      m.at({ x: 0.9, y: 0.22, ry: FRONT, rx: -0.3 }, () =>
        m.gem(SCENERY.ring(6, 0.26), '#2ee6d6', { h: 0.05, thick: 0.03 }),
      );
    },
    pro(m) {
      // has seen it all, won it all, and would like to go to bed
      m.at({ y: 0.74 }, () => {
        m.ball(0.74, 0.7, 0.74, 9, 7, sides('#ffe19a', '#f8d280'));
        both((s) => {
          m.tube(
            [
              [0.06, 0.5, s * 0.46],
              [0.02, 0.86, s * 0.7],
              [0.16, 1.08, s * 0.6],
            ],
            [0.2, 0.13, 0.006],
            6,
            sides('#ff8a4a', '#f0743a'),
          );
          // eyes that can't be bothered
          m.at({ x: 0.67, y: 0.12, z: s * 0.27, ry: FRONT - s * 0.36 }, () => {
            m.gem(
              [
                [-0.17, 0.05],
                [0.17, 0.05],
                [0.13, -0.08],
                [0, -0.13],
                [-0.13, -0.08],
              ],
              '#2b2033',
              { h: 0.01, thick: 0.04 },
            );
            m.box([-0.19, 0.045, -0.02], [0.19, 0.1, 0.08], '#e0b45e');
          });
          // a headset, for giving orders
          m.at({ y: 0.02, z: s * 0.76, rx: FRONT * s }, () =>
            m.lathe(
              [
                [-0.06, 0.24],
                [0.08, 0.27],
                [0.14, 0.12],
              ],
              8,
              sides('#3d2486', '#2a1a5e'),
            ),
          );
        });
        m.at({ y: 0.02, ry: FRONT }, () => m.hoop(0.8, 0.78, 0.06, 5, '#2a1a5e', 0, 0.5));
        m.tube(
          [
            [0.05, -0.08, 0.82],
            [0.5, -0.32, 0.7],
            [0.76, -0.3, 0.3],
          ],
          [0.04, 0.035, 0.075],
          5,
          '#2a1a5e',
        );
        m.tube(
          [
            [0.7, -0.24, -0.2],
            [0.73, -0.24, 0],
            [0.7, -0.2, 0.16],
          ],
          0.035,
          4,
          '#2b2033',
        );
      });
    },
    hot(m) {
      // two hearts that got a little too close
      m.at({ x: 0.02, y: 0.94, ry: FRONT }, () => {
        m.at({ x: 0.16, rz: -0.12 }, () =>
          m.gem(heart(0.76), (i) => (i % 2 ? '#ff5fb0' : '#ff3f9c'), { h: 0.24, thick: 0.13, flat: 0.45 }),
        );
        m.at({ x: -0.5, y: -0.16, z: 0.2, rz: 0.24 }, () =>
          m.gem(heart(0.46), (i) => (i % 2 ? '#ff8ac6' : '#ff6fb6'), { h: 0.18, thick: 0.1, flat: 0.4 }),
        );
        m.at({ x: 0.52, y: 0.5, z: 0.26 }, () =>
          m.gem(
            SCENERY.ring(8, 1).map(([a, b], i) => [a * (i % 2 ? 0.05 : 0.17), b * (i % 2 ? 0.05 : 0.17)]),
            '#fff6c0',
            { h: 0.04, thick: 0.02 },
          ),
        );
      });
      for (const [x, z, h, r, col] of [
        [0.34, -0.36, 0.92, 0.25, '#ff7a2b'],
        [0.4, 0.3, 0.84, 0.24, '#ff7a2b'],
        [0.46, -0.02, 0.7, 0.24, '#ffa62b'],
        [0.52, -0.24, 0.52, 0.17, '#ffd23a'],
        [0.56, 0.18, 0.46, 0.16, '#ffd23a'],
        [-0.3, -0.34, 0.8, 0.24, '#f0552b'],
        [-0.3, 0.36, 0.72, 0.24, '#f0552b'],
        [-0.36, 0, 0.62, 0.24, '#ff8a2b'],
      ])
        flame(m, x, z, h, r, col, -0.06);
    },
    disco(m) {
      dome(
        m,
        [
          [-0.1, 0.62],
          [0.04, 0.6],
          [0.1, 0.16],
          [0.3, 0.1],
        ],
        sides('#4b2a9a', '#3b2080'),
        9,
      );
      m.at({ y: 0.92, rz: 0.2 }, () =>
        m.ball(
          0.68,
          0.68,
          0.68,
          14,
          11,
          (i, j) => ['~#dfe6f6', '~~#ffffff', '~#aeb8d4', '~#f4f8ff'][(i * 3 + j * 5) % 4],
        ),
      );
      for (const [x, y, z, r, col] of [
        [0.5, 1.6, 0.4, 0.17, '#ff6fc0'],
        [0.7, 0.6, -0.62, 0.13, '#2ee6d6'],
        [-0.3, 1.62, -0.5, 0.14, '#ffe06a'],
      ])
        m.at({ x, y, z, ry: FRONT }, () =>
          m.gem(
            SCENERY.ring(8, 1).map(([a, b], i) => [a * (i % 2 ? r * 0.3 : r), b * (i % 2 ? r * 0.3 : r)]),
            col,
            { h: 0.03, thick: 0.02 },
          ),
        );
    },
    boombox(m) {
      m.at({ y: 0.04 }, () => {
        m.box([-0.26, 0, -0.96], [0.26, 0.8, 0.96], sides6('#4b2a9a'));
        m.box([0.24, 0.62, -0.88], [0.3, 0.74, 0.88], '#2a1a5e');
        [-0.72, -0.5, -0.28, -0.06].forEach((z, i) =>
          m.box([0.29, 0.645, z], [0.34, 0.715, z + 0.14], ['#ff3fa4', '#ffd23a', '#2ee6d6', '#ffffff'][i]),
        );
        both((s) => {
          m.at({ x: 0.26, y: 0.31, z: s * 0.6, ry: FRONT }, () => {
            m.gem(SCENERY.ring(12, 0.29), '#17102e', { h: 0.01, thick: 0.04, flat: 0.9, side: '~#e8eefa' });
            m.at({ z: 0.05 }, () =>
              m.gem(SCENERY.ring(10, 0.2), s > 0 ? '#ff3fa4' : '#2ee6d6', { h: -0.05, thick: 0.03 }),
            );
            m.at({ z: 0.07 }, () => m.ball(0.075, 0.075, 0.05, 6, 3, '#fff6e6'));
          });
          m.tube(
            [
              [0, 0.78, s * 0.8],
              [0, 1.04, s * 0.72],
              [0, 1.04, 0],
            ],
            0.06,
            5,
            '~#cfd6ea',
          );
        });
        m.box([0.25, 0.12, -0.24], [0.3, 0.52, 0.24], '#17102e');
        m.box([0.29, 0.24, -0.17], [0.31, 0.42, 0.17], '#ffc64a');
        m.tube(
          [
            [-0.16, 0.78, -0.86],
            [-0.3, 1.62, -1.12],
          ],
          [0.03, 0.015],
          4,
          '~#cfd6ea',
        );
        m.at({ x: -0.3, y: 1.64, z: -1.12 }, () => m.ball(0.06, 0.06, 0.06, 6, 4, '#ff3fa4'));
      });
    },
    stone(m) {
      // as hard as a rock, inside and out. The daisy is not up for discussion
      const rock = (i, j) => ['#7286a4', '#64789a', '#7f93b0', '#5a6c8c'][(i * 3 + j * 2) % 4],
        glow = '#ff3fa4';
      m.at({ y: 0.76 }, () => {
        m.ball(0.8, 0.74, 0.8, 9, 7, rock);
        both((s) => {
          m.tube(
            [
              [0.04, 0.46, s * 0.56],
              [-0.04, 0.82, s * 0.92],
              [0.14, 1.2, s * 0.82],
            ],
            [0.25, 0.17, 0.006],
            6,
            rock,
          );
          m.at({ x: 0.7, y: 0.08, z: s * 0.3, ry: FRONT - s * 0.4 }, () => {
            const eye = [
              [-0.24 * s, 0.17],
              [0.2 * s, -0.02],
              [0.1 * s, -0.16],
              [-0.12 * s, -0.12],
            ];
            m.gem(eye, '#0d0a18', { h: 0.005, thick: 0.05 });
            m.at({ z: 0.06, y: 0.0 }, () =>
              m.gem(
                eye.map(([x, y]) => [x * 0.5, y * 0.5]),
                glow,
                { h: 0.01, thick: 0.01 },
              ),
            );
          });
        });
        // the cracks go all the way in
        const at = (a, b) => [
          Math.cos(b) * Math.cos(a) * 0.815,
          Math.sin(b) * 0.755,
          Math.cos(b) * Math.sin(a) * 0.815,
        ];
        for (const line of [
          [
            [0, 1.45],
            [0.22, 1.0],
            [-0.06, 0.7],
            [0.14, 0.42],
          ],
          [
            [0.22, 1.0],
            [0.8, 0.82],
            [1.2, 0.94],
          ],
          [
            [0.02, -0.34],
            [0.12, -0.62],
            [-0.1, -0.9],
          ],
          [
            [1.0, -0.1],
            [1.3, 0.2],
            [1.75, 0.12],
          ],
          [
            [1.3, 0.2],
            [1.24, 0.56],
          ],
        ])
          m.tube(
            line.map(([a, b]) => at(a, b)),
            0.028,
            4,
            glow,
          );
        m.tube(
          [
            [-0.12, 0.66, 0.2],
            [-0.16, 0.98, 0.24],
          ],
          0.03,
          4,
          '#5cb84a',
        );
        m.at({ x: -0.14, y: 1.06, z: 0.26, ry: FRONT, rx: -0.4 }, () => flower(m, 0.2, 7, '#ffffff'));
      });
    },
    yacht(m) {
      // open all night
      const deck = (k) =>
        [
          [1.36, 0],
          [0.86, 0.38],
          [0.1, 0.52],
          [-1.1, 0.46],
          [-1.1, -0.46],
          [0.1, -0.52],
          [0.86, -0.38],
        ].map(([x, z]) => [x * k, z * k]);
      m.at({ y: 0.02 }, () => {
        m.at({ y: -0.02 }, () => m.plate(deck(0.9), 0.05, '#2ee6ff'));
        m.at({ y: 0.12 }, () => m.plate(deck(0.88), 0.1, '#3d2486'));
        m.at({ y: 0.26 }, () => m.plate(deck(0.96), 0.06, '#ff3fa4'));
        m.at({ y: 0.4 }, () => m.plate(deck(1), 0.09, '#ffffff'));
        m.at({ y: 0.5 }, () => m.plate(deck(0.92), 0.015, '#c98a4f'));
        m.box([-0.74, 0.5, -0.34], [0.46, 0.78, 0.34], (i) => (i === 2 ? '#ffffff' : '#f0ecfa'));
        m.box([-0.66, 0.57, -0.352], [0.38, 0.7, 0.352], '#241a4a');
        m.box([0.4, 0.57, -0.28], [0.472, 0.7, 0.28], '#241a4a');
        m.box([-0.82, 0.78, -0.4], [0.5, 0.83, 0.4], '#ffffff');
        m.box([-0.6, 0.83, -0.24], [0.1, 1.05, 0.24], '#f0ecfa');
        m.box([-0.54, 0.89, -0.25], [0.112, 1.0, 0.25], '#241a4a');
        m.box([-0.66, 1.05, -0.3], [0.16, 1.09, 0.3], '#ff3fa4');
        // the dance floor
        m.tube(
          [
            [-0.24, 1.08, 0],
            [-0.24, 1.4, 0],
          ],
          0.035,
          4,
          '~#cfd6ea',
        );
        m.at({ x: -0.24, y: 1.52 }, () =>
          m.ball(0.19, 0.19, 0.19, 9, 7, (i, j) => ((i + j) % 2 ? '~~#ffffff' : '~#dfe6f6')),
        );
        for (let i = 0; i < 6; i++)
          both((s) =>
            m.at({ x: -0.92 + i * 0.36, y: 0.55, z: s * (0.45 - Math.max(0, i - 3) * 0.07) }, () =>
              m.ball(0.045, 0.045, 0.045, 5, 3, ['#ffe06a', '#2ee6d6', '#ff7ac0'][i % 3]),
            ),
          );
        m.at({ x: -0.96, y: 0.42, z: 0, s: 0.42 }, () => PALM(m));
        m.at({ x: 0.78, y: 0.66, z: 0 }, () => {
          m.ball(0.17, 0.17, 0.17, 7, 5, '#ffc93a');
          m.box([0.11, 0, -0.15], [0.2, 0.08, 0.15], '#2c2a3c');
        });
      });
    },
    hauler(m) {
      // an old muscle pickup, painted like the bees it works for, with the day's honey in the back
      const gold = '#ffbe1f',
        ink = '#241a24',
        chrome = '~#f4f8ff';
      m.at({ x: -0.02, y: 0.2 }, () => {
        slab(
          m,
          [
            [-1.24, 0.24],
            [-1.2, 0.52],
            [0.9, 0.54],
            [1.2, 0.44],
            [1.22, 0.2],
            [1.08, 0.12],
            [-1.14, 0.12],
          ],
          0.5,
          gold,
        );
        // the bed, and its sides sweeping up to the roof
        m.box([-1.12, 0.5, -0.4], [-0.36, 0.545, 0.4], '#5a3a1c');
        both((s) => {
          slab(
            m,
            [
              [-1.2, 0.5],
              [-1.2, 0.62],
              [-0.72, 0.62],
              [-0.4, 0.5],
            ],
            0.045,
            gold,
            s * 0.455,
          );
          slab(
            m,
            [
              [-0.74, 0.58],
              [-0.3, 0.93],
              [-0.2, 0.5],
              [-0.6, 0.5],
            ],
            0.045,
            gold,
            s * 0.43,
          );
        });
        m.box([-1.24, 0.5, -0.46], [-1.14, 0.62, 0.46], gold);
        slab(
          m,
          [
            [-0.34, 0.5],
            [-0.28, 0.95],
            [0.24, 0.97],
            [0.6, 0.52],
          ],
          0.43,
          gold,
        );
        both((s) =>
          slab(
            m,
            [
              [-0.22, 0.58],
              [-0.18, 0.87],
              [0.18, 0.89],
              [0.42, 0.58],
            ],
            0.01,
            '#2c4a66',
            s * 0.436,
          ),
        );
        m.at({ x: 0.425, y: 0.752, rz: -0.93 }, () =>
          m.box([-0.23, 0, -0.38], [0.22, 0.012, 0.38], '#7fc8e4'),
        );
        // stripes, front to back over the top and leaning on the doors
        for (const z of [-0.17, 0.17]) {
          m.at({ x: 0.9, y: 0.54, rz: -0.322 }, () => m.box([0, 0, z - 0.09], [0.31, 0.014, z + 0.09], ink));
          m.box([0.58, 0.53, z - 0.09], [0.91, 0.554, z + 0.09], ink);
          m.box([-0.29, 0.95, z - 0.09], [0.25, 0.984, z + 0.09], ink);
        }
        both((s) => {
          for (const x of [-0.98, -0.72, -0.46])
            slab(
              m,
              [
                [x - 0.06, 0.16],
                [x + 0.06, 0.5],
                [x + 0.2, 0.5],
                [x + 0.08, 0.16],
              ],
              0.008,
              ink,
              s * 0.502,
            );
          m.box([-0.32, 0.135, s * 0.505 - 0.012], [0.42, 0.175, s * 0.505 + 0.012], chrome);
          for (const x of [-0.76, 0.74])
            m.at({ x, y: 0.12, z: s * 0.46, rx: FRONT * s }, () => {
              m.lathe(
                [
                  [-0.1, 0.29],
                  [0.15, 0.29],
                  [0.16, 0.18],
                ],
                11,
                '#221c2c',
              );
              m.lathe(
                [
                  [0.14, 0.2],
                  [0.2, 0.14],
                  [0.21, 0.02],
                ],
                6,
                chrome,
              );
            });
          // honeycomb headlights
          m.at({ x: 1.21, y: 0.32, z: s * 0.34, ry: FRONT }, () =>
            m.gem(SCENERY.ring(6, 0.115), '#fff6c8', { h: 0.03, thick: 0.03, flat: 0.6, side: chrome }),
          );
          m.box([-1.27, 0.3, s * 0.36 - 0.08], [-1.23, 0.42, s * 0.36 + 0.08], '#ff3f4f');
        });
        m.box([1.19, 0.26, -0.21], [1.235, 0.38, 0.21], chrome);
        m.at({ x: 1.235, y: 0.32, ry: FRONT }, () =>
          m.gem(SCENERY.ring(6, 0.075), gold, { h: 0.02, thick: 0.01 }),
        );
        m.box([1.12, 0.1, -0.52], [1.29, 0.21, 0.52], chrome);
        m.box([-1.31, 0.1, -0.52], [-1.16, 0.21, 0.52], chrome);
        // jars of honey, and somebody keeping an eye on them
        for (const [x, z] of [
          [-0.98, -0.22],
          [-0.98, 0.2],
          [-0.56, 0.2],
        ])
          m.at({ x, y: 0.54, z }, () => {
            m.lathe(
              [
                [0, 0.15],
                [0.05, 0.18],
                [0.22, 0.18],
                [0.28, 0.13],
              ],
              8,
              (_, j) => (j % 2 ? '#ff9f1c' : '#ffb63a'),
            );
            m.lathe(
              [
                [0.27, 0.155],
                [0.35, 0.155],
              ],
              8,
              '#e2553d',
            );
          });
        m.at({ x: -0.6, y: 0.8, z: -0.2 }, () => {
          m.ball(0.21, 0.21, 0.21, 7, 5, '#ffc93a');
          m.box([0.13, 0, -0.18], [0.24, 0.1, 0.18], '#2c2a3c');
          both((s) =>
            m.tube(
              [
                [0, 0.16, s * 0.06],
                [0.06, 0.36, s * 0.13],
              ],
              [0.025, 0.045],
              4,
              ink,
            ),
          );
        });
      });
    },
    phones(m) {
      m.at({ y: -0.98, ry: FRONT }, () => m.hoop(1.12, 1.16, 0.1, 5, '#2c2450', 0, 0.5));
      both((s) =>
        m.at({ y: -0.95, z: s * 1.08, rx: FRONT * s }, () => {
          m.lathe(
            [
              [-0.12, 0.42],
              [0.1, 0.47],
              [0.22, 0.34],
            ],
            9,
            sides('#ff5fa8', '#e83f8c'),
          );
          m.lathe(
            [
              [0.18, 0.24],
              [0.3, 0.2],
              [0.31, 0.02],
            ],
            9,
            '#2ee6d6',
          );
        }),
      );
    },
    flamingo(m) {
      // a pool ring that got a bit too comfortable
      m.at({ y: 0.02, rx: FRONT }, () => m.hoop(0.98, 0.98, 0.29, 6, (i) => (i % 2 ? '#ff7ab8' : '#ff94c8')));
      m.tube(
        [
          [0.92, 0.1, 0],
          [1.3, 0.52, 0],
          [1.0, 0.98, 0],
          [1.12, 1.36, 0],
        ],
        [0.26, 0.2, 0.17, 0.17],
        7,
        sides('#ff7ab8', '#ff94c8'),
      );
      m.at({ x: 1.2, y: 1.44 }, () => {
        m.ball(0.3, 0.26, 0.25, 7, 5, '#ff94c8');
        both((s) => {
          m.at({ x: 0.1, y: 0.07, z: s * 0.2 }, () => m.ball(0.09, 0.1, 0.07, 6, 4, '#ffffff'));
          m.at({ x: 0.14, y: 0.07, z: s * 0.26 }, () => m.ball(0.045, 0.06, 0.03, 5, 3, '#17100f'));
        });
        m.tube(
          [
            [0.22, 0, 0],
            [0.46, -0.06, 0],
          ],
          [0.14, 0.12],
          6,
          '#fff0dc',
        );
        m.tube(
          [
            [0.44, -0.05, 0],
            [0.56, -0.24, 0],
          ],
          [0.12, 0.01],
          6,
          '#2a2036',
        );
      });
      for (const a of [-0.35, 0, 0.35])
        m.at({ x: -1.1, y: 0.16, z: a * 0.5, ry: Math.PI - a, rz: 0.75 }, () =>
          m.tube(
            [
              [0, 0, 0],
              [0.52, 0, 0],
            ],
            [0.17, 0.01],
            4,
            a ? '#ff94c8' : '#ff7ab8',
          ),
        );
    },
    palm(m) {
      dome(
        m,
        [
          [-0.14, 1.12],
          [-0.02, 1.16],
          [0.04, 0.9],
        ],
        sides('#4fdcd8', '#33c4cc'),
        12,
      );
      dome(
        m,
        [
          [-0.02, 0.84],
          [0.2, 0.66],
          [0.34, 0.05],
        ],
        sides('#ffe2a0', '#f5cf80'),
        10,
      );
      PALM(m, 1);
      m.at({ x: 0.42, y: 0.24, z: 0.3 }, () => m.ball(0.13, 0.13, 0.13, 6, 4, sides('#ff5f7e', '#ffffff')));
    },
    gator(m) {
      const skin = sides('#5fbf5a', '#4aa84a');
      m.at({ y: 0.3, x: -0.1 }, () => {
        m.at({ x: -0.18 }, () => m.ball(0.72, 0.32, 0.46, 9, 5, skin));
        m.tube(
          [
            [-0.72, 0.02, 0],
            [-1.12, 0, 0.12],
            [-1.4, -0.2, 0.42],
          ],
          [0.26, 0.16, 0.01],
          6,
          skin,
        );
        m.at({ x: 0.58, y: 0.08 }, () => m.ball(0.4, 0.28, 0.36, 8, 5, skin));
        // the long smile
        m.box([0.66, 0.02, -0.25], [1.42, 0.2, 0.25], (i) => (i === 2 ? '#6fd068' : '#5fbf5a'));
        m.box([0.66, -0.12, -0.23], [1.36, 0.01, 0.23], '#d8f0b0');
        both((s) => {
          for (let i = 0; i < 4; i++)
            m.at({ x: 0.8 + i * 0.17, y: 0.03, z: s * 0.255 }, () =>
              m.tube(
                [
                  [0, 0, 0],
                  [0, -0.12, 0],
                ],
                [0.05, 0.004],
                4,
                '#ffffff',
              ),
            );
          m.at({ x: 0.56, y: 0.34, z: s * 0.2 }, () => {
            m.ball(0.17, 0.18, 0.15, 7, 5, '#ffffff');
            m.at({ x: 0.12, y: 0.01 }, () => m.ball(0.06, 0.1, 0.07, 5, 4, '#17100f'));
            // half asleep
            m.at({ x: 0.01, y: 0.08 }, () => m.ball(0.19, 0.12, 0.17, 7, 3, '#4aa84a'));
          });
          m.at({ x: 1.34, y: 0.22, z: s * 0.1 }, () => m.ball(0.07, 0.05, 0.06, 5, 3, '#4aa84a'));
          for (const x of [-0.55, 0.22])
            m.at({ x, y: -0.2, z: s * 0.46 }, () => m.ball(0.2, 0.12, 0.14, 6, 3, '#4aa84a'));
        });
        for (let i = 0; i < 4; i++)
          m.at({ x: -0.72 + i * 0.3, y: 0.27 - Math.abs(i - 1.8) * 0.045 }, () =>
            m.tube(
              [
                [0, 0, 0],
                [-0.06, 0.2, 0],
              ],
              [0.12, 0.01],
              4,
              '#3a8f40',
            ),
          );
      });
    },
    skyline(m) {
      // the sun goes down behind the towers, in strips
      m.at({ x: -0.42, y: 0.92, ry: FRONT }, () => {
        const n = 7;
        for (let i = 0; i < n; i++) {
          const lo = -0.62 + (i * 1.5) / n + (n - i) * 0.012,
            hi = -0.62 + ((i + 1) * 1.5) / n - (n - i) * 0.012,
            wide = (y) => Math.sqrt(Math.max(0.004, 0.9 * 0.9 - y * y));
          m.gem(
            [
              [-wide(lo), lo],
              [wide(lo), lo],
              [wide(hi), hi],
              [-wide(hi), hi],
            ],
            ['#ff3f8f', '#ff4f86', '#ff6a72', '#ff8a5c', '#ffa84a', '#ffc64a', '#ffe06a'][i],
            { h: 0.02, thick: 0.1, flat: 0.9 },
          );
        }
      });
      dome(
        m,
        [
          [-0.16, 1.14],
          [0.0, 1.16],
          [0.08, 0.05],
        ],
        sides('#3a2478', '#4a2f94'),
        12,
      );
      m.at({ y: 0.04, rx: FRONT }, () => m.hoop(1.15, 1.15, 0.055, 4, '#2ee6d6'));
      for (const [x, z, h, w, col, lit] of [
        [0.02, -0.62, 0.72, 0.17, '#5a35b0', '#ff7ac0'],
        [0.12, -0.26, 1.12, 0.18, '#43298c', '#2ee6d6'],
        [0.3, 0.1, 0.66, 0.16, '#6a3fc4', '#ffe06a'],
        [0.02, 0.38, 0.94, 0.17, '#4c2f9c', '#ff7ac0'],
        [-0.1, 0.72, 0.52, 0.15, '#5a35b0', '#2ee6d6'],
      ]) {
        m.box([x - w, 0.02, z - w], [x + w, h, z + w], (i) => (i === 2 ? lit : i % 2 ? col : shadeOf(col)));
        for (let r = 0; r < Math.floor((h - 0.16) / 0.2); r++)
          for (const o of [-0.5, 0.5]) {
            m.box(
              [x + w, 0.16 + r * 0.2, z + o * w - 0.035],
              [x + w + 0.02, 0.27 + r * 0.2, z + o * w + 0.035],
              lit,
            );
            m.box(
              [x + o * w - 0.035, 0.16 + r * 0.2, z + w],
              [x + o * w + 0.035, 0.27 + r * 0.2, z + w + 0.02],
              lit,
            );
          }
      }
      m.at({ x: 0.72, y: -0.12, z: 0.42, s: 0.5 }, () => PALM(m, 1));
    },
    muffs(m) {
      m.at({ y: -0.98, ry: FRONT }, () => m.hoop(1.1, 1.1, 0.09, 5, '#e2553d', 0, 0.5));
      both((s) =>
        m.at({ y: -0.95, z: s * 1.12 }, () => {
          m.ball(0.42, 0.42, 0.26, 8, 5, sides('#ffffff', '#e8f1f8'));
        }),
      );
    },
    bobble(m) {
      dome(
        m,
        [
          [-0.34, 1.0],
          [-0.28, 1.12],
          [-0.02, 1.1],
          [0.04, 0.98],
        ],
        sides('#ffffff', '#dcebf5'),
        10,
      );
      dome(
        m,
        [
          [0, 0.98],
          [0.3, 0.88],
          [0.56, 0.6],
          [0.72, 0.05],
        ],
        (i, j) => (i === 1 ? (j % 2 ? '#ffffff' : '#2f6fb8') : j % 2 ? '#3f86d0' : '#2f6fb8'),
        10,
      );
      m.at({ y: 0.88 }, () => m.ball(0.3, 0.3, 0.3, 8, 5, sides('#ffffff', '#dcebf5')));
    },
    trapper(m) {
      dome(
        m,
        [
          [-0.2, 0.99],
          [0.24, 0.92],
          [0.5, 0.62],
          [0.62, 0.05],
        ],
        sides('#8a5a36', '#744826'),
      );
      m.tube(
        [
          [0.86, -0.28, -0.62],
          [1.06, 0, 0],
          [0.86, -0.28, 0.62],
        ],
        [0.2, 0.3, 0.2],
        6,
        sides('#f3e6cf', '#dfcba8'),
      );
      both((s) =>
        m.tube(
          [
            [0, -0.2, s * 0.98],
            [-0.02, -0.72, s * 1.16],
            [0.02, -1.24, s * 1.12],
          ],
          [0.36, 0.38, 0.16],
          6,
          sides('#f3e6cf', '#dfcba8'),
        ),
      );
    },
    penguin(m) {
      m.at({ y: 0.62 }, () => {
        m.ball(0.5, 0.66, 0.5, 8, 6, sides('#2f3550', '#262b43'));
        m.at({ x: 0.13, y: -0.08 }, () => m.ball(0.42, 0.5, 0.4, 8, 6, '#ffffff'));
        both((s) => {
          m.at({ x: 0.4, y: 0.32, z: s * 0.2 }, () => {
            m.ball(0.12, 0.13, 0.12, 6, 4, '#ffffff');
            m.at({ x: 0.09 }, () => m.ball(0.05, 0.07, 0.06, 5, 3, '#17100f'));
          });
          m.at({ y: 0, z: s * 0.52, rx: s * 0.5 }, () =>
            m.ball(0.2, 0.42, 0.08, 6, 4, sides('#2f3550', '#262b43')),
          );
          m.at({ x: 0.3, y: -0.64, z: s * 0.22 }, () => m.ball(0.24, 0.08, 0.15, 6, 3, '#ff9a2b'));
        });
        m.tube(
          [
            [0.44, 0.17, 0],
            [0.78, 0.1, 0],
          ],
          [0.12, 0.006],
          5,
          '#ff9a2b',
        );
      });
    },
    snowman(m) {
      const snow = sides('#ffffff', '#e4f0f8');
      m.at({ y: 0.38 }, () => m.ball(0.56, 0.46, 0.56, 8, 6, snow));
      m.at({ y: 1.02 }, () => {
        m.ball(0.38, 0.35, 0.38, 8, 6, snow);
        both((s) => m.at({ x: 0.33, y: 0.08, z: s * 0.14 }, () => m.ball(0.05, 0.07, 0.06, 5, 3, '#24191c')));
        m.tube(
          [
            [0.33, -0.02, 0],
            [0.78, -0.05, 0],
          ],
          [0.085, 0.005],
          5,
          '#f58a2c',
        );
      });
      dome(
        m,
        [
          [0.68, 0.4],
          [0.78, 0.44],
          [0.86, 0.36],
        ],
        '#2f8a4a',
      );
      for (const y of [0.3, 0.52]) m.at({ x: 0.52, y }, () => m.ball(0.06, 0.06, 0.06, 5, 3, '#24191c'));
      m.at({ y: 1.32, rz: 0.14 }, () => {
        brim(m, 0.44, '#3a3162', 0, 0.07);
        dome(
          m,
          [
            [0.05, 0.27],
            [0.44, 0.3],
          ],
          '#4a3f78',
          8,
        );
      });
      both((s) =>
        m.tube(
          [
            [0, 0.5, s * 0.48],
            [0.08, 0.78, s * 0.86],
          ],
          [0.05, 0.03],
          4,
          '#7a4a2a',
        ),
      );
    },
    igloo(m) {
      const block = (i, j) => ((i + j) % 2 ? '#ffffff' : '#cfe4f0'),
        R = (y) => Math.sqrt(Math.max(0, 1 - (y / 1.02) ** 2)) * 1.12;
      for (let i = 0; i < 4; i++)
        m.at({ y: -0.14, ry: i * 0.28 }, () =>
          dome(
            m,
            [
              [i * 0.25, R(i * 0.25)],
              [i * 0.25 + 0.235, R(Math.min(1.01, i * 0.25 + 0.25))],
            ],
            (_, j) => block(i, j),
            11,
          ),
        );
      m.tube(
        [
          [0.7, 0.05, 0],
          [1.36, 0.05, 0],
        ],
        0.46,
        9,
        block,
      );
      m.at({ x: 1.37, y: 0.07, ry: FRONT }, () =>
        m.gem(SCENERY.ring(9, 0.33), '#ffce5a', { h: 0.01, thick: 0.02 }),
      );
    },
    campfire(m) {
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * 2 * Math.PI;
        m.at({ x: Math.cos(a) * 0.74, y: 0.02, z: Math.sin(a) * 0.74, ry: a }, () =>
          m.ball(0.22, 0.17, 0.2, 5, 4, sides('#9aa6b4', '#7d8a9a')),
        );
      }
      for (let i = 0; i < 4; i++)
        m.at({ y: 0.14, ry: i * 0.785 + 0.3, rz: 0.16 }, () =>
          m.tube(
            [
              [-0.6, 0, 0],
              [0.6, 0, 0],
            ],
            0.1,
            5,
            sides('#8a5530', '#6b3d1e'),
          ),
        );
      for (const [x, z, h, r2, col] of [
        [0, 0, 1.5, 0.4, '#ff6a2c'],
        [0.22, 0.2, 1.05, 0.27, '#ff8a2b'],
        [-0.24, 0.12, 1.12, 0.27, '#f0552b'],
        [0.05, -0.26, 1.0, 0.26, '#ff8a2b'],
        [0.12, 0.3, 0.72, 0.19, '#ffd23a'],
        [0.3, -0.06, 0.8, 0.2, '#ffd23a'],
      ])
        m.at({ x, z, rz: -x * 0.4 }, () =>
          dome(
            m,
            [
              [0.12, r2 * 0.6],
              [h * 0.36, r2],
              [h * 0.7, r2 * 0.5],
              [h, 0.01],
            ],
            col,
            6,
          ),
        );
    },
    daisy(m) {
      m.tube(
        [
          [0, -0.1, 0],
          [0.1, 0.35, 0.1],
          [0.3, 0.7, 0.05],
        ],
        0.06,
        5,
        '#4f9a3e',
      );
      m.at({ x: 0.36, y: 0.78, ry: FRONT, rx: -0.5 }, () => flower(m, 0.72, 9, '#ffffff'));
    },
    toadstool(m) {
      dome(
        m,
        [
          [-0.12, 0.6],
          [-0.06, 1.18],
          [0.3, 1.08],
          [0.72, 0.6],
          [0.88, 0.05],
        ],
        sides('#e8503a', '#d43f2e'),
        10,
      );
      for (const [a, y, r] of [
        [0.3, 0.42, 0.98],
        [1.7, 0.36, 1.02],
        [2.9, 0.44, 0.98],
        [4.4, 0.38, 1],
        [5.5, 0.72, 0.6],
        [2.2, 0.74, 0.58],
      ])
        m.at({ x: Math.cos(a) * r, y, z: Math.sin(a) * r }, () => m.ball(0.15, 0.13, 0.15, 6, 3, '#fff4e0'));
    },
    frog(m) {
      dome(
        m,
        [
          [-0.2, 1.02],
          [0.15, 1],
          [0.5, 0.7],
          [0.66, 0.05],
        ],
        sides('#7fce4e', '#6cbf45'),
      );
      both((s) =>
        m.at({ x: 0.36, y: 0.6, z: s * 0.5 }, () => {
          m.ball(0.32, 0.32, 0.32, 7, 5, '#7fce4e');
          m.at({ x: 0.16, y: 0.05 }, () => m.ball(0.23, 0.23, 0.23, 7, 5, '#fbf8ee'));
          m.at({ x: 0.35, y: 0.05 }, () => m.ball(0.07, 0.12, 0.1, 6, 4, '#17100f'));
        }),
      );
    },
    flowerpot(m) {
      dome(
        m,
        [
          [-0.05, 0.52],
          [0.62, 0.72],
        ],
        sides('#d6794a', '#c4683a'),
        8,
      );
      dome(
        m,
        [
          [0.58, 0.82],
          [0.82, 0.84],
        ],
        '#e08a58',
        8,
      );
      dome(
        m,
        [
          [0.76, 0.7],
          [0.86, 0.66],
        ],
        '#4a2a18',
        8,
      );
      m.tube(
        [
          [0, 0.8, 0],
          [0.06, 1.5, 0],
        ],
        0.07,
        5,
        '#4f9a3e',
      );
      both((s) =>
        m.at({ y: 1.05, rx: s * 0.9 }, () =>
          m.gem(
            [
              [0, 0],
              [0.16, 0.3],
              [0, 0.6],
              [-0.16, 0.3],
            ],
            '#5cb84a',
            { h: 0.05, thick: 0.03, mid: [0, 0.3] },
          ),
        ),
      );
      m.at({ x: 0.1, y: 1.62, ry: FRONT }, () => flower(m, 0.56, 6, '#ff8fb8'));
    },
    nest(m) {
      dome(
        m,
        [
          [-0.1, 0.6],
          [0.1, 0.98],
          [0.42, 1.02],
          [0.46, 0.7],
          [0.24, 0.2],
        ],
        duo('#9a6a3a', '#7a4f28'),
        11,
      );
      for (let i = 0; i < 11; i++) {
        const a = i * 0.571;
        m.tube(
          [
            [Math.cos(a) * 0.86, 0.12 + (i % 3) * 0.12, Math.sin(a) * 0.86],
            [Math.cos(a + 0.75) * 1.16, 0.3 + (i % 2) * 0.16, Math.sin(a + 0.75) * 1.16],
          ],
          [0.05, 0.02],
          4,
          i % 2 ? '#b5844a' : '#8a5c30',
        );
      }
      for (const [x, z] of [
        [-0.3, 0.32],
        [-0.34, -0.26],
      ])
        m.at({ x, y: 0.55, z, rz: 0.4 }, () => m.ball(0.25, 0.21, 0.21, 7, 5, '#a5e2ea'));
      m.at({ x: 0.26, y: 0.68 }, () => {
        m.ball(0.33, 0.34, 0.33, 8, 6, '#ffe04a');
        m.tube(
          [
            [0.28, 0, 0],
            [0.52, -0.02, 0],
          ],
          [0.12, 0.01],
          4,
          '#ff8a2b',
        );
        both((s) => m.at({ x: 0.25, y: 0.13, z: s * 0.15 }, () => m.ball(0.06, 0.06, 0.05, 5, 3, '#17100f')));
      });
    },
    cap(m) {
      dome(
        m,
        [
          [-0.12, 0.96],
          [0.25, 0.92],
          [0.58, 0.6],
          [0.72, 0.05],
        ],
        sides('#4ab8e8', '#ffffff'),
        8,
      );
      m.at({ y: -0.02, rz: -0.12 }, () =>
        m.plate(
          [
            [0.6, -0.72],
            [1.45, -0.56],
            [1.72, 0],
            [1.45, 0.56],
            [0.6, 0.72],
          ],
          0.06,
          '#ff7a5c',
        ),
      );
      m.at({ y: 0.74 }, () => m.ball(0.1, 0.08, 0.1, 6, 3, '#ff7a5c'));
    },
    bucket: (m) => {
      dome(
        m,
        [
          [-0.24, 1.34],
          [-0.2, 1.36],
          [0.12, 0.92],
        ],
        sides('#ffb04a', '#ffc46e'),
        10,
      );
      dome(
        m,
        [
          [0.1, 0.92],
          [0.68, 0.74],
          [0.74, 0.5],
        ],
        sides('#ffc46e', '#ffb04a'),
        10,
      );
      dome(
        m,
        [
          [0.12, 0.95],
          [0.3, 0.9],
        ],
        '#2ec4b6',
        10,
      );
    },
    pineapple(m) {
      m.at({ y: 0.6, rz: FRONT }, () => m.ball(0.82, 0.58, 0.58, 9, 7, duo('#f2b632', '#d99322')));
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          r = 0.08 + (i % 3) * 0.09;
        m.tube(
          [
            [Math.cos(a) * r, 1.25, Math.sin(a) * r],
            [Math.cos(a) * r * 3.4, 1.95 - (i % 3) * 0.2, Math.sin(a) * r * 3.4],
          ],
          [0.13, 0.005],
          4,
          i % 2 ? '#4f9a3e' : '#6cbf45',
        );
      }
    },
    icecream(m) {
      m.at({ y: 0.32 }, () => m.ball(0.86, 0.62, 0.86, 9, 6, duo('#ffb3cf', '#ff9fc4')));
      m.at({ x: -0.18, y: 0.5, rz: 0.22 }, () =>
        m.lathe(
          [
            [0.1, 0.66],
            [1.55, 0.03],
          ],
          9,
          duo('#e0a862', '#c98a46'),
        ),
      );
      for (const [a, l] of [
        [0.4, 0.5],
        [1.5, 0.34],
        [2.6, 0.55],
        [3.9, 0.4],
        [5.2, 0.62],
      ])
        m.tube(
          [
            [Math.cos(a) * 0.8, 0.2, Math.sin(a) * 0.8],
            [Math.cos(a) * 1.02, 0.1 - l, Math.sin(a) * 1.02],
          ],
          [0.16, 0.1],
          6,
          '#ff9fc4',
        );
      m.at({ x: 0.62, y: 0.72, z: 0.3 }, () => m.ball(0.17, 0.17, 0.17, 6, 4, '#e2342f'));
    },
    acorn(m) {
      dome(
        m,
        [
          [-0.2, 1],
          [0.05, 1.08],
          [0.4, 0.84],
          [0.66, 0.3],
          [0.7, 0.05],
        ],
        duo('#a5673a', '#7f4a26'),
        12,
      );
      m.tube(
        [
          [0, 0.62, 0],
          [-0.12, 1.05, 0],
        ],
        [0.12, 0.08],
        5,
        '#6e3f1f',
      );
    },
    beanie(m) {
      dome(
        m,
        [
          [-0.24, 1],
          [0.08, 1.02],
        ],
        sides('#f4ead2', '#e0d2b0'),
        12,
      );
      dome(
        m,
        [
          [0.06, 0.96],
          [0.34, 0.86],
          [0.6, 0.54],
          [0.74, 0.05],
        ],
        (i) => ['#d8402c', '#f4ead2', '#d8402c'][i],
        10,
      );
      m.at({ y: 0.88 }, () => m.ball(0.27, 0.27, 0.27, 7, 5, '#f4ead2'));
    },
    pumpkin(m) {
      m.at({ y: 0.52, rz: FRONT }, () =>
        m.ball(
          0.66,
          0.92,
          0.92,
          12,
          6,
          (_, j) => (j % 2 ? '#f07a1c' : '#d95f0e'),
          (t) => Math.pow(Math.sin(t * Math.PI), 0.7),
        ),
      );
      m.tube(
        [
          [0, 1.05, 0],
          [-0.1, 1.42, 0],
        ],
        [0.15, 0.1],
        5,
        '#5c8a34',
      );
      both((s) =>
        m.at({ x: 0.86, y: 0.66, z: s * 0.32, ry: FRONT }, () =>
          m.gem(
            [
              [-0.17, -0.12],
              [0.17, -0.12],
              [0, 0.18],
            ],
            '#ffe27a',
            { h: 0.03, thick: 0.06 },
          ),
        ),
      );
      m.at({ x: 0.88, y: 0.32, ry: FRONT }, () =>
        m.gem(
          [
            [-0.42, 0.1],
            [-0.2, -0.08],
            [-0.08, 0.02],
            [0.08, -0.1],
            [0.2, 0],
            [0.42, 0.1],
            [0, -0.22],
          ],
          '#ffe27a',
          { h: 0.03, thick: 0.06 },
        ),
      );
    },
    cauldron(m) {
      const iron = sides('#4a4660', '#383450');
      dome(
        m,
        [
          [-0.1, 0.5],
          [0.12, 0.92],
          [0.5, 1],
          [0.78, 0.8],
        ],
        iron,
        10,
      );
      dome(
        m,
        [
          [0.76, 0.94],
          [0.92, 0.94],
        ],
        '#5c5876',
        10,
      );
      dome(
        m,
        [
          [0.84, 0.82],
          [0.92, 0.78],
        ],
        '#7ed63a',
        10,
      );
      for (const [x, y, z, r] of [
        [0.3, 1, 0.2, 0.26],
        [-0.32, 1.02, 0.1, 0.32],
        [0.05, 0.98, -0.4, 0.22],
        [-0.1, 1.34, 0.12, 0.17],
        [0.3, 1.5, 0, 0.11],
      ])
        m.at({ x, y, z }, () => m.ball(r, r, r, 7, 5, r > 0.25 ? '#97e452' : '#b8f07a'));
      both((s) => m.at({ y: 0.42, z: s * 1.02 }, () => m.hoop(0.2, 0.2, 0.06, 4, '#5c5876')));
    },
    nightcap(m) {
      m.tube(
        [
          [0, 0, 0],
          [-0.1, 0.62, 0],
          [-0.6, 1.06, -0.12],
          [-1.12, 0.72, -0.35],
        ],
        [0.82, 0.6, 0.32, 0.1],
        8,
        (i) => (i % 2 ? '#8fb4f0' : '#5a7ad8'),
      );
      dome(
        m,
        [
          [-0.18, 0.96],
          [0.12, 0.96],
        ],
        '#f4f7fa',
      );
      m.at({ x: -1.18, y: 0.6, z: -0.38 }, () => m.gem(star(0.34), '#ffd23a', { h: 0.1, thick: 0.05 }));
    },
    boppers(m) {
      m.tube(
        [
          [0, -0.1, -0.72],
          [0, 0.08, 0],
          [0, -0.1, 0.72],
        ],
        0.08,
        5,
        '#7a4fc0',
      );
      both((s) => {
        m.tube(
          [
            [0, 0, s * 0.3],
            [0.1, 0.32, s * 0.38],
            [0, 0.6, s * 0.46],
            [0.1, 0.9, s * 0.54],
          ],
          0.045,
          4,
          '#c9b6ff',
        );
        m.at({ x: 0.12, y: 1.18, z: s * 0.58, ry: FRONT }, () =>
          m.gem(star(0.36), s > 0 ? '#ffd23a' : '#ff6fa3', { h: 0.12, thick: 0.06 }),
        );
      });
    },
    moon(m) {
      const arc = Array.from({ length: 9 }, (_, i) => {
        const a = -2.2 + i * 0.55;
        return [0, 0.92 - Math.cos(a) * 0.62, Math.sin(a) * 0.62];
      });
      m.tube(arc, [0.01, 0.12, 0.22, 0.29, 0.32, 0.29, 0.22, 0.12, 0.01], 6, duo('#fff0b0', '#ffe27a'));
      m.at({ y: 1.02, ry: FRONT }, () => m.gem(star(0.22), '#ffffff', { h: 0.08, thick: 0.03 }));
    },
    space(m) {
      m.at({ x: 0.12, y: -0.74 }, () => {
        m.ball(1.52, 1.46, 1.46, 11, 8, '#c4ecff48');
        m.at({ x: -0.3, y: -1.02 }, () =>
          m.lathe(
            [
              [-0.18, 1],
              [0.12, 1.12],
              [0.3, 1],
            ],
            11,
            sides('#ffffff', '#dfe6ee'),
          ),
        );
        both((s) => m.at({ z: s * 1.42 }, () => m.ball(0.24, 0.24, 0.13, 7, 4, '#ff7a5c')));
      });
      m.tube(
        [
          [-0.5, 0.42, 0.5],
          [-0.62, 1.1, 0.6],
        ],
        0.04,
        4,
        '#dfe6ee',
      );
      m.at({ x: -0.62, y: 1.14, z: 0.6 }, () => m.ball(0.12, 0.12, 0.12, 6, 4, '#ff4f6a'));
    },
    ufo(m) {
      m.at({ y: 0.34, rx: 0.08 }, () => {
        m.lathe(
          [
            [-0.28, 0.42],
            [0, 1.32],
            [0.12, 1.34],
            [0.36, 0.6],
          ],
          12,
          sides('#c9d2e4', '#a9b4cc'),
        );
        m.at({ y: 0.32 }, () => m.ball(0.58, 0.55, 0.58, 9, 6, '#7ff0b8a0'));
        m.at({ y: 0.48 }, () => m.ball(0.2, 0.26, 0.2, 6, 4, '#7ed63a'));
        for (let i = 0; i < 8; i++)
          m.at({ x: Math.cos(i * 0.785) * 1.22, y: 0.1, z: Math.sin(i * 0.785) * 1.22 }, () =>
            m.ball(0.12, 0.1, 0.12, 6, 3, i % 2 ? '#ffd23a' : '#ff6fa3'),
          );
      });
    },
    feather(m) {
      m.at({ rz: 0.1 }, () => {
        m.tube(
          [
            [-1.1, 0.12, 0],
            [-0.3, 0.3, 0],
            [0.7, 0.05, 0],
            [1.4, -0.12, 0],
          ],
          [0.3, 0.76, 0.6, 0.02],
          7,
          sides('#4f9a3e', '#3f8433'),
        );
        m.at({ x: -0.2, y: 0.4, z: 0.62, rz: 0.75, ry: 0.35 }, () =>
          m.gem(
            [
              [0, 0],
              [0.18, 0.5],
              [0.14, 1.2],
              [0, 1.5],
              [-0.14, 1.1],
              [-0.12, 0.4],
            ],
            (i) => (i < 3 ? '#ef5236' : '#c93824'),
            { h: 0.05, thick: 0.03, mid: [0, 0.75] },
          ),
        );
      });
    },
    bow(m) {
      m.at({ x: 0.1, y: 0.42, ry: FRONT }, () => {
        both((s) =>
          m.gem(
            [
              [s * 0.1, 0],
              [s * 0.95, 0.52],
              [s * 1.02, 0],
              [s * 0.95, -0.42],
            ],
            '#ff5f9a',
            { h: 0.2, thick: 0.14, mid: [s * 0.6, 0.03], side: '#d63d78' },
          ),
        );
        m.ball(0.24, 0.27, 0.27, 7, 5, '#ff8fb8');
      });
    },
    knight(m) {
      const steel = sides('#d0d8e0', '#b0bac4');
      dome(
        m,
        [
          [-0.2, 1.02],
          [0.25, 0.96],
          [0.6, 0.62],
          [0.78, 0.05],
        ],
        steel,
        10,
      );
      dome(
        m,
        [
          [-0.28, 1.06],
          [-0.1, 1.06],
        ],
        '#ffc021',
        10,
      );
      m.box([0.92, -0.78, -0.09], [1.1, 0, 0.09], '#ffc021');
      for (let i = 0; i < 7; i++)
        m.tube(
          [
            [0.42 - i * 0.2, 0.62 - Math.abs(i - 2) * 0.07, 0],
            [0.12 - i * 0.24, 1.32 - Math.abs(i - 2) * 0.12, 0],
          ],
          [0.16, 0.03],
          5,
          i % 2 ? '#e2342f' : '#c42822',
        );
    },
    jester(m) {
      dome(
        m,
        [
          [-0.14, 0.98],
          [0.2, 0.92],
          [0.4, 0.7],
        ],
        (_, j) => ['#7a4fc0', '#ffc021', '#2ec4b6'][j % 3],
        9,
      );
      for (const [x, z, a] of [
        [0, 1, '#7a4fc0'],
        [0, -1, '#2ec4b6'],
        [-1, 0, '#e2342f'],
      ]) {
        m.tube(
          [
            [x * 0.1, 0.25, z * 0.1],
            [x * 0.5, 0.92, z * 0.5],
            [x * 1.12, 0.82, z * 1.12],
            [x * 1.38, 0.32, z * 1.38],
          ],
          [0.62, 0.42, 0.24, 0.08],
          7,
          a,
        );
        m.at({ x: x * 1.42, y: 0.2, z: z * 1.42 }, () => m.ball(0.17, 0.17, 0.17, 7, 5, '#ffd23a'));
      }
    },
    tiara(m) {
      const at = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
      for (let i = -4; i < 4; i++)
        m.tube([at(i * 0.34, 0.92, 0.02), at((i + 1) * 0.34, 0.92, 0.02)], 0.09, 4, '#fff0c4');
      for (let i = -3; i <= 3; i++)
        m.tube(
          [at(i * 0.36, 0.92, 0.04), at(i * 0.36, 1.02, 1 - Math.abs(i) * 0.21)],
          [0.13, 0.01],
          4,
          '#ffe9a8',
        );
      m.at({ x: 1.02, y: 0.34, ry: FRONT }, () =>
        m.gem(
          [
            [0, 0.3],
            [0.2, 0.06],
            [0, -0.24],
            [-0.2, 0.06],
          ],
          '#7fe4ff',
          { h: 0.14, thick: 0.04 },
        ),
      );
      both((s) => {
        const [x, y, z] = at(s * 0.72, 1, 0.24);
        m.at({ x, y, z }, () => m.ball(0.12, 0.12, 0.12, 6, 4, '#ff8fb8'));
      });
    },
    horns(m) {
      both((s) =>
        m.tube(
          [
            [0.15, -0.1, s * 0.6],
            [0, 0.55, s * 0.95],
            [-0.55, 1.05, s * 1.05],
            [-1.2, 1.12, s * 0.82],
          ],
          [0.32, 0.26, 0.16, 0.005],
          6,
          (i) => (i % 2 ? '#e8503a' : '#b3241a'),
        ),
      );
      for (let i = 0; i < 4; i++)
        m.tube(
          [
            [0.35 - i * 0.36, 0.05 - i * 0.04, 0],
            [0.12 - i * 0.4, 0.55 - i * 0.07, 0],
          ],
          [0.18, 0.005],
          4,
          '#ffb02a',
        );
    },
    diamond(m) {
      crown(m, 1.75, 0, '#a5ecff', '#ffffff', 7);
      m.lathe(
        [
          [-0.12, 0.96],
          [0.12, 0.96],
        ],
        12,
        '#ffd23a',
      );
      m.at({ x: 0.98, y: 0.24, ry: FRONT }, () =>
        m.gem(
          [
            [0, 0.42],
            [0.28, 0.14],
            [0, -0.28],
            [-0.28, 0.14],
          ],
          '#ff7ac0',
          { h: 0.2, thick: 0.06 },
        ),
      );
    },
    flowers(m) {
      for (let i = 0; i < 8; i++) {
        const a = i * 0.785;
        m.at({ x: Math.cos(a) * 0.8, y: 0.06, z: Math.sin(a) * 0.8, ry: FRONT - a }, () =>
          m.at({ rx: -0.7 }, () =>
            flower(m, 0.46, 5, ['#ff8fb8', '#ffffff', '#c9a4ff', '#ffd84a'][i % 4], '#ff9a2b'),
          ),
        );
      }
    },
    horn(m) {
      dome(
        m,
        [
          [-0.2, 1],
          [0.1, 0.98],
          [0.42, 0.62],
          [0.54, 0.05],
        ],
        sides('#2bb39c', '#1c8f80'),
        8,
      );
      m.tube(
        [
          [0.35, 0.3, 0],
          [0.98, 0.62, 0],
          [1.06, 1.62, 0],
        ],
        [0.36, 0.26, 0.006],
        6,
        '#ffe2a8',
      );
    },
    // two horns that bend forwards, and a row of spikes
    nightmare(m) {
      both((s) =>
        m.tube(
          [
            [0.1, -0.16, s * 0.5],
            [-0.12, 0.42, s * 0.98],
            [0.02, 0.92, s * 1.06],
            [0.42, 1.2, s * 0.82],
          ],
          [0.25, 0.2, 0.12, 0.005],
          6,
          (i) => ['#f1e6cf', '#d8c6a6', '#a88f74'][i],
        ),
      );
      for (let i = 0; i < 3; i++)
        m.tube(
          [
            [0.1 - i * 0.4, 0.04 - i * 0.08, 0],
            [-0.12 - i * 0.44, 0.5 - i * 0.12, 0],
          ],
          [0.16, 0.005],
          4,
          '#e8302a',
        );
    },
    // his hat, in a size that fits
    veil(m) {
      m.lathe(
        [
          [-1.3, 1.46],
          [-0.7, 1.62],
          [0.16, 1.5],
        ],
        14,
        (i, j) => (j % 2 ? '#2a2620a8' : '#4a443aa8'),
      );
      m.lathe(
        [
          [0.14, 1.98],
          [0.2, 2.02],
          [0.32, 1.06],
          [0.58, 1.0],
          [0.98, 0.84],
          [1.12, 0.6],
          [1.14, 0.01],
        ],
        14,
        (i, j) => (i === 3 ? '#8a2f22' : (i + j) % 2 ? '#e0c386' : '#cbac6c'),
      );
      m.at({ x: 1.5, y: -0.5, rz: -0.12 }, () =>
        m.gem(
          [
            [-0.3, 0.2],
            [0.06, 0.34],
            [0.34, 0.06],
            [0.18, -0.3],
            [-0.22, -0.24],
          ],
          '#ffb52a',
          { h: 0.02, thick: 0.03, side: '#c98a10' },
        ),
      );
    },
    // from the visitors
    pip(m) {
      m.at({ y: -0.12, rz: 0.12, s: 1.02 }, () => VISIT_MODELS.bobbleHat(m));
    },
    sweat(m) {
      m.at({ y: -0.5, rz: 0.08 }, () => VISIT_MODELS.sweatband(m, 1.04));
    },
    rock(m) {
      // with eyes drawn on, so it looks less lonely
      m.at({ y: -0.1, s: 0.72 }, () => VISIT_MODELS.rockOn(m, true));
    },
    vespera(m) {
      crown(m, 1.7, 0, '#d62f7c', '#ffd23a', 8);
      m.lathe(
        [
          [-0.14, 0.94],
          [0.12, 0.94],
        ],
        10,
        sides('#4a1040', '#5e1652'),
      );
    },
  });
  OPEN.push('flowers', 'space', 'tiara');

  // ==== Glasses. The eyes sit at x 1.08, y 0.24, z -0.47 and 0.47 ====
  const lens = (m, fn) => both((s) => m.at({ x: 1.1, y: 0.24, z: s * 0.47, ry: FRONT }, () => fn(s)));
  const bridge = (m, col, r = 0.05) => {
    m.tube(
      [
        [1.12, 0.3, -0.12],
        [1.15, 0.33, 0],
        [1.12, 0.3, 0.12],
      ],
      r,
      4,
      col,
    );
    both((s) =>
      m.tube(
        [
          [1.05, 0.3, s * 0.86],
          [0.2, 0.34, s * 1.02],
        ],
        r,
        4,
        col,
      ),
    );
  };
  const rims = (m, col, r = 0.4, w = 0.06) => {
    lens(m, () => m.hoop(r, r, w, 5, col));
    bridge(m, col, w);
  };
  const shades = (m, pts, col, frame) => {
    lens(m, (s) =>
      m.gem(
        pts.map(([x, y]) => [x * s, y]),
        col,
        { h: 0.05, thick: 0.05, side: frame },
      ),
    );
    bridge(m, frame);
  };
  Object.assign(FACES, {
    // eyes like hot coals, under a frown, and far too many teeth
    nightmare(m) {
      both((s) => {
        m.at({ x: 0.76, y: 0.22, z: s * 0.48 }, () => m.ball(0.42, 0.4, 0.42, 8, 6, '#ff3218'));
        m.at({ x: 1.1, y: 0.2, z: s * 0.53 }, () => m.ball(0.12, 0.25, 0.1, 6, 5, '#ffe58a'));
        m.tube(
          [
            [1.14, 0.4, s * 0.08],
            [1.1, 0.62, s * 0.52],
            [0.76, 0.84, s * 0.98],
          ],
          [0.13, 0.15, 0.03],
          5,
          '#12081c',
        );
      });
      for (const z of [-0.27, -0.09, 0.09, 0.27])
        m.tube(
          [
            [0.93, -0.2, z],
            [1.04, -0.56, z * 1.05],
          ],
          [0.09, 0.005],
          4,
          '#fff4dc',
        );
    },
    hearts: (m) => shades(m, heart(0.5), '#ff4f9a', '#ffe06a'),
    chrome(m) {
      const arc = Array.from({ length: 13 }, (_, i) => {
        const a = -1.26 + i * 0.21;
        return [Math.cos(a) * 1.22, 0.25, Math.sin(a) * 1.13];
      });
      m.tube(arc, 0.27, 8, '~~#ffffff');
      both((s) => m.at({ x: 0.34, y: 0.26, z: s * 1.07 }, () => m.ball(0.2, 0.28, 0.12, 6, 4, '~#8c93ad')));
    },
    amber(m) {
      // square lenses you can see through, in a thin gold frame
      lens(m, () => {
        m.gem(
          [
            [-0.44, 0.24],
            [0.46, 0.27],
            [0.46, -0.12],
            [0.36, -0.25],
            [-0.38, -0.25],
            [-0.44, -0.14],
          ],
          '#ff7a1ed8',
          { h: 0.02, thick: 0.03, flat: 0.9 },
        );
        const rim = [
          [-0.46, 0.25, 0.05],
          [0.48, 0.28, 0.05],
          [0.48, -0.13, 0.05],
          [0.37, -0.27, 0.05],
          [-0.39, -0.27, 0.05],
          [-0.46, -0.15, 0.05],
          [-0.46, 0.25, 0.05],
        ];
        for (let i = 1; i < rim.length; i++) m.tube([rim[i - 1], rim[i]], 0.042, 4, '#ffd23a');
      });
      bridge(m, '#ffd23a', 0.045);
    },
    aviator: (m) =>
      shades(
        m,
        [
          [-0.34, 0.3],
          [0.1, 0.36],
          [0.46, 0.28],
          [0.46, 0.02],
          [0.24, -0.36],
          [-0.04, -0.4],
          [-0.3, -0.14],
        ],
        (i) => ['#ff8a5c', '#ff5f9a', '#ffb04a'][(i + 9) % 3],
        '#ffd23a',
      ),
    plaster(m) {
      m.at({ x: 0.82, y: 0.62, z: 0.2, ry: 1.25, rx: -0.62 }, () => {
        for (const a of [0.62, -0.7])
          m.at({ rz: a, z: a > 0 ? 0 : 0.03 }, () => {
            m.box([-0.4, -0.11, 0], [0.4, 0.11, 0.08], '#ffd9b8');
            m.box([-0.13, -0.11, 0.08], [0.13, 0.11, 0.11], '#ffffff');
          });
      });
    },
    fangs(m) {
      both((s) =>
        m.tube(
          [
            [0.94, -0.3, s * 0.24],
            [1.05, -0.78, s * 0.2],
          ],
          [0.12, 0.005],
          4,
          '#fff8e6',
        ),
      );
    },
    tash(m) {
      both((s) => {
        m.tube(
          [
            [1.08, -0.16, 0],
            [1.14, -0.28, s * 0.36],
            [0.98, -0.1, s * 0.78],
            [0.86, 0.14, s * 0.9],
          ],
          [0.16, 0.17, 0.1, 0.006],
          6,
          sides('#8a5530', '#6b3d1e'),
        );
      });
    },
    goggles(m) {
      m.at({ x: 1.1, y: 0.26, ry: FRONT }, () =>
        m.gem(
          [
            [-1.02, 0.34],
            [-0.6, 0.48],
            [0.6, 0.48],
            [1.02, 0.34],
            [1.02, -0.16],
            [0.5, -0.38],
            [0, -0.2],
            [-0.5, -0.38],
            [-1.02, -0.16],
          ],
          (i) => ['#ff9a2b', '#ffb84a', '#ff7a3c', '#ffd06a'][(i + 9) % 4],
          { h: 0.05, thick: 0.1, flat: 0.86, side: '#ffffff' },
        ),
      );
      both((s) =>
        m.tube(
          [
            [1.05, 0.28, s * 1.0],
            [0.1, 0.34, s * 1.06],
            [-0.7, 0.36, s * 0.78],
          ],
          0.11,
          4,
          '#2f6fb8',
        ),
      );
    },
    round: (m) => rims(m, '#7a4314'),
    sun: (m) =>
      shades(
        m,
        [
          [-0.4, 0.3],
          [0.44, 0.34],
          [0.38, -0.12],
          [0.16, -0.34],
          [-0.2, -0.32],
          [-0.38, -0.08],
        ],
        '#2c2a3c',
        '#17141c',
      ),
    stars: (m) => shades(m, star(0.52), '#ff6fa3', '#ffd23a'),
    gold: (m) => rims(m, '#ffd23a', 0.42, 0.085),
    snorkel(m) {
      m.at({ x: 1.12, y: 0.24, ry: FRONT }, () =>
        m.gem(
          [
            [-1, 0.4],
            [1, 0.4],
            [1.04, -0.1],
            [0.6, -0.36],
            [-0.6, -0.36],
            [-1.04, -0.1],
          ],
          '#9fe4ff70',
          { h: 0.06, thick: 0.05, side: '#ff7a5c' },
        ),
      );
      both((s) =>
        m.tube(
          [
            [1.05, 0.3, s * 1.0],
            [0.2, 0.34, s * 1.03],
          ],
          0.09,
          4,
          '#2c5a8a',
        ),
      );
      m.tube(
        [
          [0.95, -0.5, 0.5],
          [0.8, -0.3, 1.1],
          [0.5, 0.6, 1.24],
          [0.3, 1.5, 1.22],
        ],
        0.11,
        6,
        '#ff7a5c',
      );
      m.at({ x: 0.28, y: 1.56, z: 1.22 }, () => m.ball(0.17, 0.12, 0.17, 6, 4, '#ffe27a'));
    },
    patch(m) {
      m.at({ x: 1.12, y: 0.22, z: 0.47, ry: FRONT }, () =>
        m.gem(
          [
            [-0.42, 0.3],
            [0.42, 0.3],
            [0.36, -0.16],
            [0, -0.42],
            [-0.36, -0.16],
          ],
          '#2a2330',
          { h: 0.07, thick: 0.05 },
        ),
      );
      m.tube(
        [
          [0.98, 0.5, 0.86],
          [1.1, 0.62, 0.1],
          [0.75, 0.9, -0.62],
          [0, 0.82, -0.74],
        ],
        0.05,
        4,
        '#2a2330',
      );
    },
    monocle(m) {
      m.at({ x: 1.12, y: 0.24, z: 0.47, ry: FRONT }, () => m.hoop(0.42, 0.42, 0.075, 5, '#ffc021'));
      m.tube(
        [
          [1.1, -0.14, 0.62],
          [1.0, -0.6, 0.84],
          [0.6, -0.9, 0.8],
        ],
        0.035,
        4,
        '#ffd84a',
      );
    },
    visor(m) {
      const arc = Array.from({ length: 9 }, (_, i) => {
        const a = -1.2 + i * 0.3;
        return [Math.cos(a) * 1.2, 0.26, Math.sin(a) * 1.12];
      });
      m.tube(arc, 0.24, 5, (i) => (i % 2 ? '#2cf5d8d0' : '#5cc8f5d0'));
      both((s) => m.at({ x: 0.36, y: 0.28, z: s * 1.06 }, () => m.ball(0.2, 0.26, 0.12, 6, 4, '#3a3162')));
    },
    mask(m) {
      m.at({ x: 0.86, y: 0.26, ry: FRONT }, () =>
        m.gem(
          [
            [-1.15, 0.62],
            [-0.5, 0.44],
            [0, 0.3],
            [0.5, 0.44],
            [1.15, 0.62],
            [0.95, -0.12],
            [0.45, -0.34],
            [0, -0.06],
            [-0.45, -0.34],
            [-0.95, -0.12],
          ],
          (k) => (k % 2 ? '#8a4fc0' : '#7a3fb0'),
          { h: 0.05, thick: 0.07, side: '#ffc021' },
        ),
      );
      for (const [y, l] of [
        [0.7, 0.75],
        [0.62, 1],
        [0.5, 0.8],
      ])
        m.tube(
          [
            [0.8, y, 0.95],
            [0.5, y + l, 1.25 + (0.7 - y)],
          ],
          [0.12, 0.01],
          4,
          l > 0.9 ? '#ffd23a' : '#ff6fa3',
        );
    },
    // big, ginger, and with something left in it
    keith(m) {
      both((s) => {
        m.at({ x: 1.02, y: -0.16, z: s * 0.06 }, () =>
          m.tube(
            [
              [0.02, 0.06, 0],
              [0.14, -0.08, s * 0.36],
              [-0.06, -0.08, s * 0.76],
              [-0.24, 0.26, s * 1.02],
            ],
            [0.17, 0.25, 0.17, 0.03],
            7,
            (i, j) => (j % 2 ? '#9c5420' : '#b8682c'),
          ),
        );
        m.at({ x: 0.95, y: 0.76, z: s * 0.46, rx: s * 0.2 }, () =>
          m.box([-0.08, -0.08, -0.3], [0.1, 0.09, 0.3], '#9c5420'),
        );
      });
      m.at({ x: 1.2, y: -0.02 }, () => m.ball(0.2, 0.2, 0.22, 8, 5, '#f29a78'));
      m.at({ x: 1.2, y: -0.34, z: 0.52 }, () => m.ball(0.1, 0.1, 0.1, 6, 4, '#ffc021'));
      m.at({ x: 1.14, y: -0.3, z: -0.62, rx: 0.4 }, () =>
        m.box([-0.05, -0.05, -0.08], [0.07, 0.05, 0.08], '#f2cd86'),
      );
    },
    granny(m) {
      rims(m, '#ffc021', 0.42, 0.06);
      m.at({ x: -0.62, y: 0.82 }, () => m.ball(0.44, 0.4, 0.44, 8, 6, duo('#efeaf4', '#d9d2e2')));
      m.tube(
        [
          [-0.62, 1.05, -0.5],
          [-0.62, 1.05, 0.5],
        ],
        0.04,
        4,
        '#ff8fb8',
      );
    },
  });

  // ==== Wings ====
  const cycle =
    (...cols) =>
    (i) =>
      cols[i % cols.length];
  Object.assign(WINGS, {
    laser: { shape: 'thin', front: '#ff3fa4d8', back: '#2ee6ffd8', size: 1.32 },
    sunset: {
      shape: 'feather',
      front: cycle('#ffc64aee', '#ff8a5cee', '#ff4f8fee', '#b04ad0ee'),
      back: cycle('#8a3fc4ee', '#ff4f8fee'),
      size: 1.2,
    },
    nightmare: {
      shape: 'bat',
      front: cycle('#d8262ae8', '#a8161fe8', '#c21d25e8'),
      back: '#7a0f1ae8',
      size: 1.3,
    },
    mantis: { shape: 'thin', front: cycle('#c9f07a', '#a5e06a', '#8fd65c'), back: '#6fc24add', size: 1.35 },
    rime: {
      shape: 'round',
      front: cycle('#eefaffee', '#5aa6dcee', '#a5daf5ee'),
      back: cycle('#a5daf5ee', '#eefaffee', '#5aa6dcee'),
      size: 1.3,
    },
    flake: { shape: 'feather', front: cycle('#ffffffee', '#d9eefaee'), back: '#bfe3f7e0', size: 1.15 },
    icicle: {
      shape: 'bat',
      front: cycle('#dcf6ffdd', '#8fd4f5dd', '#c0eafcdd'),
      back: '#7fc6eedd',
      size: 1.25,
    },
    leaf: { shape: 'round', front: cycle('#7fce4eee', '#6cbf45ee'), back: '#a3d44aee' },
    ladybird: { shape: 'round', front: cycle('#e8503a', '#e8503a', '#2a2330'), back: '#c4ecffaa' },
    butterfly: {
      shape: 'round',
      front: cycle('#ff9a2b', '#2a1c20', '#ffb84a'),
      back: cycle('#ffcf57', '#2a1c20'),
      size: 1.15,
    },
    glass: {
      shape: 'round',
      front: cycle('#ff5f7ed8', '#ffd23ad8', '#4fd08ad8', '#5cb4f0d8', '#a566f0d8'),
      back: cycle('#5cb4f0d8', '#ff9a2bd8', '#ff5f7ed8', '#ffd23ad8'),
      size: 1.2,
    },
    surf: { front: cycle('#4ab8e8dd', '#8fdcf5dd'), back: '#ffffffdd' },
    cobweb: { shape: 'bat', front: '#ffffff90', back: '#e4e0f090' },
    bat: { shape: 'bat', front: cycle('#5a3a8a', '#4a2c74'), back: '#3a2160', size: 1.15 },
    phoenix: {
      shape: 'feather',
      front: cycle('#ffd23a', '#ff9a2b', '#f0552b'),
      back: cycle('#f0552b', '#c93824'),
      size: 1.3,
    },
    frost: { shape: 'thin', front: '#d4f5ffd0', back: '#a5e2f7d0', size: 1.05 },
    neon: { front: '#2cf5d8c8', back: '#ff4fd8c8', size: 1.05 },
    aurora: {
      shape: 'feather',
      front: cycle('#5ff0b8dd', '#5cc8f5dd', '#9a7cf5dd', '#e06af0dd'),
      back: cycle('#9a7cf5dd', '#5ff0b8dd', '#5cc8f5dd'),
      size: 1.3,
    },
    silk: { shape: 'round', front: '#fff0f7cc', back: '#ffd0e4cc' },
    dragonfly: { shape: 'thin', front: '#9ff0dccc', back: '#c9a4ffcc', size: 1.25 },
    angel: { shape: 'feather', front: cycle('#ffffff', '#eef3fa'), back: '#dfe8f4', size: 1.25 },
    gold: {
      shape: 'feather',
      front: cycle('#ffe27a', '#ffc021', '#ffd84a'),
      back: cycle('#f0a01c', '#ffc021'),
      size: 1.3,
    },
  });

  // ==== Colours ====
  const gems = (a, c, d, b, fur) => ({ a, b, head: a, fur, paint: (i, j) => [a, c, d][(i * 2 + j) % 3] });
  const hash = (i, j) => {
    const v = Math.sin(i * 12.9 + j * 78.2) * 43758.5;
    return v - Math.floor(v);
  };
  // knitted in rounds, with a zigzag through the middle. The head keeps its own colour
  const KNIT = [
    ['#c9362f', '#c9362f'],
    ['#ffffff', '#c9362f'],
    ['#2f8a4a', '#2f8a4a'],
    ['#2f8a4a', '#ffffff'],
    ['#c9362f', '#c9362f'],
    ['#ffffff', '#c9362f'],
    ['#c9362f', '#ffffff'],
  ];
  Object.assign(COATS, {
    leopard: {
      a: '#f2b24a',
      b: '#5a3418',
      head: '#f2b24a',
      fur: '#ffe2a8',
      paint: (i) => (i < 7 ? '#f0ad45' : undefined),
      print(m, skin, chest) {
        for (let i = 0; i < (chest ? 16 : 46); i++) {
          const x = (chest ? 0.36 : 0.64) * Math.sin(i * 2.7 + 0.4),
            a = i * 2.39996,
            r = 0.052 + 0.014 * ((i * 7) % 3),
            blot = (k, col, lift) =>
              m.flat(
                Array.from({ length: 6 }, (_, j) => {
                  const t = j * 1.047 + i,
                    w = r * k * (1 + 0.26 * Math.sin(j * 2.3 + i)),
                    [X, Y, Z] = skin(x + Math.cos(t) * w, a + Math.sin(t) * w * 2.2);
                  return [X, Y * lift, Z * lift];
                }),
                col,
              );
          blot(1, '#3a2014', 1.02);
          if (i % 3) blot(0.5, '#d0842e', 1.045);
        }
      },
    },
    tiger: {
      a: '#f6f4fb',
      b: '#2a2440',
      head: '#ffffff',
      fur: '#ffffff',
      paint: (i, j) => (i < 7 ? ((i + j) % 2 ? '#ffffff' : '#ece9f6') : undefined),
      print(m, skin, chest) {
        // stripes that start on its back and come to a point on its side
        for (const s of [-1, 1])
          for (let i = 0; i < (chest ? 3 : 6); i++) {
            const x = chest ? -0.24 + i * 0.22 : -0.56 + i * 0.22,
              long = 1.5 + 0.5 * ((i * 5) % 3),
              n = 7;
            for (let k = 0; k < n; k++) {
              const at = (t, w) =>
                skin(x + 0.05 * Math.sin(t * 7 + i) + w * 0.055 * (1 - t), s * (0.04 + t * long));
              m.flat([at(k / n, -1), at(k / n, 1), at((k + 1) / n, 1), at((k + 1) / n, -1)], '#2a2440');
            }
          }
      },
    },
    blackgold: {
      a: '~#ffcf4a',
      b: '~#4a4458',
      head: '~#5a5468',
      fur: '~#ffcf4a',
      paint: (i) => (i < 7 ? (i % 2 ? '~#ffcf4a' : '~#5a5468') : undefined),
    },
    flamingo: { a: '#ff7ab0', b: '#7a1f5a', head: '#ff92c2', fur: '#ffe4ef' },
    // his shirt has palm trees all over it. b is his trousers
    barry: {
      a: '#3fc9bd',
      b: '#1c2f4a',
      head: '#ffc021',
      fur: '#3fc9bd',
      paint: (i, j) => (i < 7 ? ((i + j) % 2 ? '#3fc9bd' : '#37bdb4') : undefined),
      print(m, skin, chest) {
        const palms = chest
          ? [
              [0.02, 1.0, 0.2, 1, 0.3],
              [-0.04, 2.1, 0.17, 0, 1.2],
              [0.02, -1.0, 0.2, 1, 2.2],
              [-0.04, -2.1, 0.17, 0, 0.4],
            ]
          : [
              [-0.34, 1.02, 0.25, 1, 0.2],
              [0.12, 1.72, 0.27, 1, 1.1],
              [0.44, 0.86, 0.2, 1, 0.6],
              [-0.12, 0.42, 0.2, 0, 2.0],
              [-0.36, 1.86, 0.19, 0, 1.4],
              [0.2, 0.98, 0.16, 0, 0.9],
              [-0.34, -1.02, 0.25, 1, 0.7],
              [0.12, -1.72, 0.27, 1, 0.1],
              [0.44, -0.86, 0.2, 1, 1.6],
              [-0.12, -0.42, 0.2, 0, 0.5],
              [-0.36, -1.86, 0.19, 0, 2.1],
              [0.2, -0.98, 0.16, 0, 1.2],
              [0.3, 0.02, 0.19, 1, 0.9],
              [-0.5, 0.05, 0.16, 1, 0.3],
            ];
        for (const [x, a, size, dark, turn] of palms)
          for (let i = 0; i < 7; i++) {
            // each leaf bends down towards its tip
            const way = turn + i * 0.898,
              l = size * (0.86 + 0.18 * ((i * 5) % 3)),
              at = (t, w) => [
                x + Math.cos(way) * l * t - Math.sin(way) * w * l,
                a + (Math.sin(way) * l * t + Math.cos(way) * w * l + 0.3 * l * t * t) * 2.1,
              ],
              rib = [
                [0, 0.03],
                [0.34, 0.15],
                [0.7, 0.12],
                [1, 0.004],
              ];
            for (let n = 0; n < 3; n++)
              m.flat(
                [
                  at(rib[n][0], rib[n][1]),
                  at(rib[n + 1][0], rib[n + 1][1]),
                  at(rib[n + 1][0], -rib[n + 1][1]),
                  at(rib[n][0], -rib[n][1]),
                ].map(([X, A]) => skin(X, A)),
                dark ? '#16304c' : '#7af0e0',
              );
          }
      },
    },
    chrome: {
      a: '~~#ffffff',
      b: '~#8c93ad',
      head: '~~#ffffff',
      fur: '~~#f4f0ff',
      paint: () => '~~#ffffff',
    },
    toad: {
      a: '#8aa83e',
      b: '#4f6a24',
      head: '#8aa83e',
      fur: '#efe6a8',
      paint: (i, j) => (hash(i, j) > 0.74 ? '#b9d468' : (i + j) % 2 ? '#8aa83e' : '#718f30'),
    },
    cloak: {
      a: '#ffc021',
      b: '#24191c',
      head: '#ffc021',
      fur: '#ffffff',
      // red over the back, white along the edge, and bee underneath
      paint: (i, j) => {
        if (i > 5) return undefined;
        const side = Math.min(j, 5 - j);
        return side === 0
          ? i % 2
            ? '#e2342f'
            : '#c42a30'
          : side === 1
            ? i === 5
              ? '#ffffff'
              : '#d42f3a'
            : undefined;
      },
    },
    vespera: { a: '#ffb400', b: '#4a1040', head: '#c22a6e', fur: '#fff0dc' },
    nightmare: {
      a: '#3a1650',
      b: '#12081c',
      head: '#331248',
      fur: '#55206c',
      rings: ['#12081c', '#ff3a22', '#12081c', '#3a1650', '#12081c', '#ff3a22', '#12081c'],
    },
    glacier: gems('#d4f1ff', '#9fd8f5', '#74bce8', '#2a5a8a', '#f2fbff'),
    tux: {
      a: '#2f3550',
      b: '#1f2438',
      head: '#2f3550',
      fur: '#ffffff',
      // a white belly and a white face
      paint: (i, j) => (i > 8 || (i < 5 && (j === 2 || j === 3)) ? '#ffffff' : j % 2 ? '#2f3550' : '#282d45'),
    },
    jumper: {
      a: '#ffc021',
      b: '#24191c',
      head: '#ffc021',
      fur: '#ffffff',
      paint: (i, j) => (i < 5 ? KNIT[i][j % 2] : undefined),
    },
    clover: { a: '#6cbf45', b: '#1f4a24', head: '#7fce4e', fur: '#d9f2b4' },
    buttercup: { a: '#ffee9a', b: '#8a6a1c', head: '#fff3ad', fur: '#fffbe0' },
    blossom: {
      a: '#ffb3cf',
      b: '#a8487a',
      head: '#ffc4da',
      fur: '#ffffff',
      rings: ['#ff8fb8', '#ffffff', '#ffb3cf'],
    },
    lemon: { a: '#fff04a', b: '#5a8a2c', head: '#fff36e', fur: '#f4ffc4' },
    melon: {
      a: '#ff5a6a',
      b: '#1f4a24',
      head: '#4fa84a',
      fur: '#ff8a94',
      rings: ['#2f7a3a', '#e8ffd9', '#ff5a6a', '#ff7480'],
    },
    tropical: {
      a: '#ff8a5c',
      b: '#0f4a52',
      head: '#2ec4b6',
      fur: '#ffd6a0',
      rings: ['#ff8a5c', '#2ec4b6', '#ffd23a'],
    },
    rust: { a: '#c8743c', b: '#3c1f14', head: '#d68a50', fur: '#f0cfa8' },
    pumpkin: { a: '#f5a04a', b: '#3f6a2c', head: '#f7b060', fur: '#ffe6c0' },
    bones: { a: '#f4f1e6', b: '#17141c', head: '#f4f1e6', fur: '#2a2634' },
    franken: { a: '#7fbf5a', b: '#4a2a6a', head: '#8fce68', fur: '#8a62c0' },
    ghost: { a: '#f4faffa8', b: '#c4d8ee90', head: '#f8fcffc0', fur: '#ffffff98' },
    dusk: { a: '#f08a7a', b: '#4a2a6a', head: '#f5a090', fur: '#f7d0dc' },
    teal: { a: '#2ea8a0', b: '#0d3a42', head: '#3cbcb2', fur: '#bdeee8' },
    neon: { a: '#2cf5d8', b: '#14121c', head: '#24203a', fur: '#ff3fd0' },
    nebula: {
      a: '#a55af0',
      b: '#241048',
      head: '#8a4fe0',
      fur: '#ff9ad0',
      rings: ['#3a1c6a', '#7a3fd0', '#e05ac8', '#ff9ad0'],
    },
    galaxy: {
      a: '#2a1c60',
      b: '#120c2c',
      head: '#2a1c60',
      fur: '#3a2478',
      paint: (i, j) => {
        const h = hash(i + 1, j + 1);
        return h > 0.86
          ? '#ffffff'
          : h > 0.74
            ? '#8fe4ff'
            : h > 0.64
              ? '#e07af5'
              : h > 0.34
                ? '#2c1d68'
                : '#1c1448';
      },
    },
    ruby: gems('#f0475f', '#d42c48', '#ff7086', '#5a0f22', '#ffc4cc'),
    sapphire: gems('#4a7af5', '#345fe0', '#7a9eff', '#131f5c', '#ccdaff'),
    emerald: gems('#2fc47a', '#1fa862', '#5fe09a', '#0c4a2c', '#c4f5da'),
    amethyst: gems('#a566f0', '#8a48dc', '#c293fa', '#35135c', '#e8d4ff'),
    chess: {
      a: '#f7f3ea',
      b: '#1c1a24',
      head: '#f7f3ea',
      fur: '#f7f3ea',
      paint: (i, j) => ((i + j) % 2 ? '#f7f3ea' : '#2a2634'),
    },
    gold: gems('#ffcf3a', '#f0a81c', '#fff09a', '#a8700c', '#ffe98a'),
    china: {
      a: '#ffffff',
      b: '#2c4fa8',
      head: '#ffffff',
      fur: '#ffffff',
      paint: (i, j) => ((i * 3 + j) % 5 === 0 ? '#3f6ad0' : (i + j) % 4 === 0 ? '#dce8ff' : '#ffffff'),
    },
    prism: {
      a: '#ffffff',
      b: '#3a3162',
      head: '#ffffff',
      fur: '#ffffff',
      paint: (i, j) => ['#ff7a94', '#ffb84a', '#fff07a', '#7ae8a0', '#7ac8ff', '#c08aff'][(i + j * 2) % 6],
    },
  });

  // ==== Trails. Each piece is about 10 pixels across ====
  const poly = (n, r, y = r) =>
    Array.from({ length: n }, (_, i) => [Math.cos((i / n) * 6.283) * r, Math.sin((i / n) * 6.283) * y]);
  const half = (g, a, b, l, w) => {
    shape(
      g,
      [
        [-l, 0],
        [-l * 0.1, -w],
        [l, 0],
      ],
      a,
    );
    shape(
      g,
      [
        [-l, 0],
        [-l * 0.1, w],
        [l, 0],
      ],
      b,
    );
  };
  Object.assign(TRAILS, {
    notes(g, n) {
      const col = ['#ff5fb0', '#2ee6d6', '#ffd23a'][n % 3];
      const two = n % 2;
      g.fillStyle = col;
      for (const x of two ? [-5, 4] : [-2]) {
        shape(
          g,
          poly(8, 3.4, 2.6).map(([a, b]) => [a + x, b + 5]),
          col,
        );
        g.fillRect(x + 1.9, -6, 1.7, 11);
      }
      if (two)
        shape(
          g,
          [
            [-3.1, -8],
            [7.6, -6.4],
            [7.6, -3.2],
            [-3.1, -4.8],
          ],
          col,
        );
      else
        shape(
          g,
          [
            [-0.1, -7],
            [5.4, -2.6],
            [4.4, 1.4],
            [1.6, -2],
          ],
          col,
        );
    },
    confetti(g, n) {
      const cols = ['#ff3fa4', '#2ee6d6', '#ffd23a', '#8a4ff0', '#ffffff'];
      for (let i = 0; i < 4; i++) {
        g.save();
        g.translate([-6, 5, -2, 6][i], [-5, -6, 4, 5][i]);
        g.rotate(i * 1.9 + n);
        g.fillStyle = cols[(i + n) % 5];
        g.fillRect(-2.6, -1.5, 5.2, 3);
        g.restore();
      }
    },
    bolts(g, n) {
      const big = [
        [2.6, -10],
        [-5.4, 1.4],
        [-0.8, 1.4],
        [-3, 10],
        [5.8, -2.4],
        [1, -2.4],
      ];
      shape(
        g,
        big.map(([x, y]) => [x * 1.24, y * 1.16]),
        n % 2 ? '#8a4ff0' : '#ff3fa4',
      );
      shape(
        g,
        big.map(([x, y]) => [x * 0.86, y * 0.86]),
        '#fff6a8',
      );
    },
    shells(g, n) {
      const [a, b] = [
        ['#ffd0dc', '#f08aa8'],
        ['#fff0d0', '#e8b878'],
        ['#c8f4f0', '#6cc8c8'],
      ][n % 3];
      const fan = Array.from({ length: 7 }, (_, i) => {
        const t = -1.25 + (i / 6) * 2.5;
        return [Math.sin(t) * 8, 5 - Math.cos(t) * 11];
      });
      shape(g, [...fan, [2.4, 6.5], [-2.4, 6.5]], a);
      g.strokeStyle = b;
      g.lineWidth = 1.4;
      g.beginPath();
      for (const [x, y] of fan.slice(1, 6)) {
        g.moveTo(x * 0.2, 5);
        g.lineTo(x * 0.86, y * 0.86 + 0.7);
      }
      g.stroke();
    },
    palms(g, n) {
      const [a, b] = n % 2 ? ['#5ccb62', '#2f8f4c'] : ['#4fdcb0', '#239a86'];
      for (const s of [-1, 1])
        for (let i = 0; i < 4; i++)
          shape(
            g,
            [
              [-7 + i * 3.8, 0],
              [-1.5 + i * 3.2, s * (6.4 - i * 1.3)],
              [-3.6 + i * 3.8, 0],
            ],
            s < 0 ? a : b,
          );
      g.strokeStyle = b;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(-9, 0);
      g.lineTo(9, 0);
      g.stroke();
    },
    tapes(g, n) {
      const box = (x, y, w, h, c) => {
        g.fillStyle = c;
        g.fillRect(x, y, w, h);
      };
      box(-9, -6, 18, 12, '#2c2450');
      box(-7.4, -4.6, 14.8, 6.6, ['#ff6fb0', '#2ee6d6', '#ffc64a'][n % 3]);
      box(-4.6, -2.8, 9.2, 3.4, '#fff6e6');
      for (const x of [-2.7, 2.7])
        shape(
          g,
          poly(6, 1.5).map(([a, b]) => [a + x, b - 1.1]),
          '#2c2450',
        );
      box(-4, 3.4, 8, 2.6, '#4a3f80');
    },
    neon: { ribbon: ['#2ee6d6', '#c8fff8', '#ff3fa4', '#ffc4e2', '#8a4ff0'] },
    stingers(g) {
      shape(
        g,
        [
          [-7, -4.5],
          [2, -4],
          [11, 0],
          [2, 4],
          [-7, 4.5],
        ],
        '#cf3527',
      );
      shape(
        g,
        [
          [-5, -2.8],
          [2, -2.4],
          [8, 0],
          [-5, 0],
        ],
        '#ffcf57',
      );
    },
    tongue: { ribbon: ['#c93a5c', '#f0608a', '#ff9ab8', '#f0608a', '#c93a5c'] },
    snowballs(g, n) {
      const z = 5 + (n % 3) * 1.6;
      shape(g, poly(8, z), '#c4dbea');
      shape(g, poly(8, z).slice(3, 8), '#ffffff');
    },
    skates: { ribbon: ['#eafaff', '#7fc0ea', '#eafaff'] },
    leaves: (g, n) => half(g, n % 2 ? '#8fdc5a' : '#a3e06a', n % 2 ? '#4f9a3e' : '#6cbf45', 8, 4.5),
    autumn: (g, n) =>
      half(g, ['#ffb04a', '#f0702a', '#e8503a'][n % 3], ['#e8802a', '#c94f1e', '#b3301f'][n % 3], 8, 4.8),
    dandelion(g) {
      g.strokeStyle = '#ffffff';
      g.lineWidth = 1.3;
      g.beginPath();
      for (let i = -2; i <= 2; i++) {
        g.moveTo(0, 0);
        g.lineTo(Math.sin(i * 0.5) * 7, -Math.cos(i * 0.5) * 7);
      }
      g.moveTo(0, 0);
      g.lineTo(0, 6);
      g.stroke();
      shape(
        g,
        poly(5, 1.8).map(([x, y]) => [x, y + 6]),
        '#c9a05a',
      );
    },
    drops(g) {
      shape(
        g,
        [
          [0, -8],
          [5, 1],
          [3.5, 5.5],
          [0, 7],
        ],
        '#4ab8e8',
      );
      shape(
        g,
        [
          [0, -8],
          [-5, 1],
          [-3.5, 5.5],
          [0, 7],
        ],
        '#9fe4ff',
      );
    },
    honey(g) {
      shape(
        g,
        [
          [0, -8],
          [5, 1],
          [3.5, 5.5],
          [0, 7],
        ],
        '#f09a10',
      );
      shape(
        g,
        [
          [0, -8],
          [-5, 1],
          [-3.5, 5.5],
          [0, 7],
        ],
        '#ffd23a',
      );
    },
    popcorn(g) {
      for (const [x, y, r, c] of [
        [-3, 2, 4, '#fff3cf'],
        [3.4, 1.6, 4, '#ffe9a8'],
        [0, -3, 4.4, '#fffbea'],
      ])
        shape(
          g,
          poly(7, r).map(([a, b]) => [a + x, b + y]),
          c,
        );
      shape(g, poly(5, 1.8), '#e0a030');
    },
    sunbeam: { ribbon: ['#ffa62b', '#ffd23a', '#fff6c4', '#ffd23a', '#ffa62b'] },
    aurora: { ribbon: ['#5ff0b8', '#5cc8f5', '#7a9cf5', '#a87cf5', '#e06af0'] },
    bats(g) {
      shape(
        g,
        [
          [0, -2],
          [2, -5],
          [3, -2],
          [9, -6],
          [8, 0],
          [5, -0.5],
          [3, 3],
          [0, 1.6],
          [-3, 3],
          [-5, -0.5],
          [-8, 0],
          [-9, -6],
          [-3, -2],
          [-2, -5],
        ],
        '#4a2c74',
      );
      shape(
        g,
        [
          [-1.6, -1.4],
          [-0.6, -1.4],
          [-1, -0.4],
        ],
        '#ffd23a',
      );
      shape(
        g,
        [
          [1.6, -1.4],
          [0.6, -1.4],
          [1, -0.4],
        ],
        '#ffd23a',
      );
    },
    ghosts(g) {
      shape(
        g,
        [
          [-5, 7],
          [-5, -3],
          [-2.5, -7],
          [2.5, -7],
          [5, -3],
          [5, 7],
          [2.6, 4.6],
          [0, 7],
          [-2.6, 4.6],
        ],
        '#f4faff',
      );
      shape(
        g,
        poly(5, 1.2, 1.8).map(([x, y]) => [x - 2, y - 2]),
        '#2a2330',
      );
      shape(
        g,
        poly(5, 1.2, 1.8).map(([x, y]) => [x + 2, y - 2]),
        '#2a2330',
      );
    },
    moons: (g) =>
      shape(
        g,
        [
          [2, -7],
          [-3, -5],
          [-5.5, 0],
          [-3, 5],
          [2, 7],
          [-0.6, 3.4],
          [-1.4, 0],
          [-0.6, -3.4],
        ],
        '#fff0b0',
      ),
    fireflies(g) {
      shape(g, poly(8, 8), 'rgba(220,255,120,.28)');
      shape(g, poly(7, 4.6), 'rgba(235,255,140,.6)');
      shape(g, poly(6, 2.4), '#fbffd0');
    },
    comets(g) {
      shape(
        g,
        [
          [-3, -3.4],
          [15, 0],
          [-3, 3.4],
        ],
        'rgba(127,240,228,.6)',
      );
      shape(
        g,
        poly(6, 4.6).map(([x, y]) => [x - 4, y]),
        '#ffffff',
      );
    },
    planets(g, n) {
      const [a, b] = [
        ['#ff9a7a', '#d8603f'],
        ['#8fb4ff', '#4a6ad8'],
        ['#ffd88a', '#d89a3a'],
      ][n % 3];
      shape(g, poly(9, 5), b);
      shape(g, poly(9, 5).slice(3, 8), a);
      g.strokeStyle = '#fff3cf';
      g.lineWidth = 1.5;
      g.beginPath();
      for (const [x, y] of poly(12, 9, 2.6)) g.lineTo(x, y);
      g.closePath();
      g.stroke();
    },
    gold(g, n) {
      shape(g, poly(6, 5.5), n % 2 ? '#ffd23a' : '#ffe98a');
      shape(g, poly(6, 3), '#f0a01c');
    },
    rubies(g, n) {
      const [a, b] = [
        ['#ff8a9c', '#d42c48'],
        ['#8fb4ff', '#345fe0'],
        ['#8af0b4', '#1fa862'],
      ][n % 3];
      shape(
        g,
        [
          [-6, -2],
          [-3, -6],
          [3, -6],
          [6, -2],
          [0, 7],
        ],
        b,
      );
      shape(
        g,
        [
          [-6, -2],
          [-3, -6],
          [0, -2],
          [0, 7],
        ],
        a,
      );
    },
    fireworks(g, n) {
      g.strokeStyle = ['#ff6fa3', '#ffd23a', '#7ff0e4', '#c58af5'][n % 4];
      g.lineWidth = 2;
      g.lineCap = 'round';
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = i * 0.785;
        g.moveTo(Math.cos(a) * 3.4, Math.sin(a) * 3.4);
        g.lineTo(Math.cos(a) * 9, Math.sin(a) * 9);
      }
      g.stroke();
    },
    crumbs(g, n) {
      if (n % 3 === 0) {
        // a tiny slice of toast
        shape(
          g,
          [
            [-7, -7],
            [-3, -9],
            [3, -9],
            [7, -7],
            [7, -3],
            [5, -1],
            [5, 8],
            [-5, 8],
            [-5, -1],
            [-7, -3],
          ],
          '#b8742c',
        );
        shape(
          g,
          [
            [-5, -6],
            [-2, -7],
            [2, -7],
            [5, -6],
            [5, -3.5],
            [3.4, -2],
            [3.4, 6.4],
            [-3.4, 6.4],
            [-3.4, -2],
            [-5, -3.5],
          ],
          '#f2cd86',
        );
        shape(
          g,
          [
            [-2, -2],
            [2, -3],
            [2.6, 1],
            [0, 3.4],
            [-2.4, 1.6],
          ],
          '#ffb52a',
        );
        return;
      }
      shape(
        g,
        [
          [-3.5, -2],
          [0, -4],
          [3.6, -1],
          [2.4, 3],
          [-2.6, 2.8],
        ],
        n % 2 ? '#d89a4a' : '#f2cd86',
      );
    },
    flames(g, n) {
      shape(
        g,
        [
          [0, -10],
          [4, -3],
          [6, 2],
          [3, 7],
          [-3, 7],
          [-6, 2],
          [-3, -1],
        ],
        n % 2 ? '#ff6a3c' : '#e8402a',
      );
      shape(
        g,
        [
          [0, -3],
          [3, 3],
          [1.6, 6.4],
          [-1.6, 6.4],
          [-3, 3],
        ],
        '#ffd23a',
      );
    },
  });
})();
