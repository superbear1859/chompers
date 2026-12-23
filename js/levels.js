/* ============================================================================
 * My Chompers Are Ready! — 5 Handcrafted Neon Maze Levels (21x21 Grid)
 * Legend:
 *   # = Neon Wall        . = Chocolate        O = Big Chocolate (Water Power)
 *   ' ' = Empty Path     P = Weird Guy Spawn  B = Bucket Pen
 *   - = Bucket Pen Gate  K = King Lava Bucket Boss Spawn
 * ============================================================================ */
(function (global) {
  'use strict';

  const Chompers = (global.Chompers = global.Chompers || {});

  const LEVELS = [
    {
      id: 1,
      name: 'Chocolate Alley',
      subtitle: 'Eat chocolates! Grab Big Chocolates for Water Power!',
      wallColor: '#22d3ee',
      wallFill: '#0b2233',
      floorTint: '#070b17',
      playerSpeed: 5.8,
      bucketSpeed: 3.3,
      frightSpeed: 2.2,
      waterDuration: 12.0,
      bonusType: 'goldenChoco',
      isBoss: false,
      map: [
        '#####################',
        '#.........#.........#',
        '#O###.###.#.###.###O#',
        '#...................#',
        '#.##.#.#######.#.##.#',
        '#....#....#....#....#',
        '####.###  #  ###.####',
        '   #.#         #.#   ',
        '####.# ###-### #.####',
        '    .  #BBBBB#  .    ',
        '####.# #BBBBB# #.####',
        '   #.# ####### #.#   ',
        '####.#         #.####',
        '#.........#.........#',
        '#.##.###.#.#.###.##.#',
        '#O.#......P......#.O#',
        '##.#.#.#######.#.#.##',
        '#....#....#....#....#',
        '#.#######.#.#######.#',
        '#...................#',
        '#####################'
      ]
    },
    {
      id: 2,
      name: 'Caramel Crossings',
      subtitle: 'Faster lava buckets & tighter neon intersections!',
      wallColor: '#f472b6',
      wallFill: '#2d0f27',
      floorTint: '#0d0714',
      playerSpeed: 6.0,
      bucketSpeed: 3.6,
      frightSpeed: 2.3,
      waterDuration: 11.5,
      bonusType: 'hotCocoa',
      isBoss: false,
      map: [
        '#####################',
        '#O....#.......#....O#',
        '#.###.#.#####.#.###.#',
        '#.#...............#.#',
        '#.#.##.#######.##.#.#',
        '#......#.....#......#',
        '###.##.#.###.#.##.###',
        '  #.##...   ...##.#  ',
        '###.## ###-### ##.###',
        '    .  #BBBBB#  .    ',
        '###.## #BBBBB# ##.###',
        '  #....#######....#  ',
        '###.##         ##.###',
        '#......###.###......#',
        '#.####....#....####.#',
        '#O...#....P....#...O#',
        '#.##.#.#######.#.##.#',
        '#.##.............##.#',
        '#....####.#.####....#',
        '#.........#.........#',
        '#####################'
      ]
    },
    {
      id: 3,
      name: 'Magma Foundry',
      subtitle: 'Long high-speed lanes — watch those ambushes!',
      wallColor: '#fbbf24',
      wallFill: '#2c1d07',
      floorTint: '#120b05',
      playerSpeed: 6.15,
      bucketSpeed: 3.85,
      frightSpeed: 2.4,
      waterDuration: 11.0,
      bonusType: 'foldingChair',
      isBoss: false,
      map: [
        '#####################',
        '#.........#.........#',
        '#.###.###.#.###.###.#',
        '#O#...#.......#...#O#',
        '#.#.#.#.#####.#.#.#.#',
        '#...#.....#.....#...#',
        '#####.### # ###.#####',
        '    #.#       #.#    ',
        '#####.# ##-## #.#####',
        '    ....#BBB#....    ',
        '#####.# #BBB# #.#####',
        '    #.# ##### #.#    ',
        '#####.#       #.#####',
        '#.....###.#.###.....#',
        '#.##......#......##.#',
        '#O##.#### P ####.##O#',
        '#.........#.........#',
        '#.###.#########.##.##',
        '#...#.....#.....#...#',
        '#.#...###.#.###...#.#',
        '#####################'
      ]
    },
    {
      id: 4,
      name: 'Weird Dimension',
      subtitle: 'Final maze before King Lava Bucket! Stay frosty!',
      wallColor: '#a855f7',
      wallFill: '#1e0e38',
      floorTint: '#090616',
      playerSpeed: 6.3,
      bucketSpeed: 4.1,
      frightSpeed: 2.5,
      waterDuration: 10.5,
      bonusType: 'foldingChair',
      isBoss: false,
      map: [
        '#####################',
        '#O.......#.#.......O#',
        '#.##.###.#.#.###.##.#',
        '#.##.............##.#',
        '#....###.###.###....#',
        '####.#.........#.####',
        '   #.#.##   ##.#.#   ',
        '####.#.#     #.#.####',
        '    ...## - ##...    ',
        '####.# #BBBBB# #.####',
        '   #.# #BBBBB# #.#   ',
        '####.# ####### #.####',
        '#......       ......#',
        '#.##.###.###.###.##.#',
        '#..#......P......#..#',
        '##.#.##.#####.##.#.##',
        '#....##.......##....#',
        '#.#####.##.##.#####.#',
        '#O......##.##......O#',
        '#...................#',
        '#####################'
      ]
    },
    {
      id: 5,
      name: "King Lava Bucket's Arena",
      subtitle: 'Phase 1: Eat all chocolates! Phase 2: Blast the King with Water!',
      wallColor: '#ef4444',
      wallFill: '#2f0b0b',
      floorTint: '#140608',
      playerSpeed: 6.4,
      bucketSpeed: 3.2,
      frightSpeed: 2.5,
      waterDuration: 999,
      bonusType: 'goldenChoco',
      isBoss: true,
      bossMaxHp: 8,
      map: [
        '#####################',
        '#O.. . . .#. . . ..O#',
        '#..##..#..#..#..##..#',
        '# .##           ##. #',
        '# .   ###   ###   . #',
        '# .#             #. #',
        '#  #             #  #',
        '#  .     ###     .  #',
        '#  ##     K     ##  #',
        '#  .             .  #',
        '#  ##           ##  #',
        '#  .     ###     .  #',
        '#  #             #  #',
        '# .#             #. #',
        '# .   ###   ###   . #',
        '# .##     P     ##. #',
        '#..##..#..#..#..##..#',
        '#O.. . . .#. . . ..O#',
        '#  ####       ####  #',
        '#  . . . . . . . .  #',
        '#####################'
      ]
    }
  ];

  // Bucket personalities matching Pac-Man AI
  const BUCKET_TYPES = [
    {
      id: 'chaser',
      name: 'Scorchy',
      lavaColor: '#ef4444',
      glowColor: '#ff4500',
      rimColor: '#fde047',
      scatterTarget: { c: 19, r: 1 }
    },
    {
      id: 'ambusher',
      name: 'Sizzle',
      lavaColor: '#f97316',
      glowColor: '#fb923c',
      rimColor: '#fef08a',
      scatterTarget: { c: 1, r: 1 }
    },
    {
      id: 'flanker',
      name: 'Magma',
      lavaColor: '#d946ef',
      glowColor: '#e879f9',
      rimColor: '#fbcfe8',
      scatterTarget: { c: 19, r: 19 }
    },
    {
      id: 'goofy',
      name: 'Gloop',
      lavaColor: '#eab308',
      glowColor: '#facc15',
      rimColor: '#fef9c3',
      scatterTarget: { c: 1, r: 19 }
    }
  ];

  Chompers.LEVELS = LEVELS;
  Chompers.BUCKET_TYPES = BUCKET_TYPES;
})(window);
