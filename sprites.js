/**
 * Pixel-Art Sprite Renderer & Cache
 * Matches the retro 8-bit Mario aesthetic from the ARIMA vs SARIMA presentation.
 */
(function () {
  function createSpriteCanvas(grid, palette, scale = 4) {
    const rows = grid.length;
    const cols = grid[0].length;
    const canvas = document.createElement("canvas");
    canvas.width = cols * scale;
    canvas.height = rows * scale;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    for (let r = 0; r < rows; r++) {
      const line = grid[r];
      for (let c = 0; c < cols; c++) {
        const ch = line[c];
        if (ch === "." || !palette[ch]) continue;
        ctx.fillStyle = palette[ch];
        ctx.fillRect(c * scale, r * scale, scale, scale);
      }
    }
    return canvas;
  }

  const PAL = {
    // Mario
    R: "#E52521", // Red hat & shirt
    B: "#1D4ED8", // Blue overalls
    S: "#FFCC99", // Skin
    H: "#6B3E1E", // Brown hair / boots
    K: "#111111", // Black eyes / mustache / outline
    Y: "#FBC02D", // Gold / Yellow
    O: "#D97706", // Dark gold / Orange border
    W: "#FFFFFF", // White
    L: "#BDE3FF", // Light sky blue cloud shadow
    G: "#4ADE80", // Bright green
    M: "#00A800", // Medium green
    D: "#006400", // Dark green
    T: "#D84315", // Terracotta brick
    A: "#9A3412", // Brick shadow
    C: "#00E5FF", // Cyan water drops
    N: "#78350F", // Goomba brown
    V: "#D1D5DB", // Horn / spike shadow
    P: "#991B1B", // Dark crimson
    Z: "#F97316", // Flame orange
    E: "#FDE047", // Bright yellow
    I: "#2E4A9E", // Distant indigo castle shadow
    U: "#475569", // Distant slate castle highlight
    F: "#F472B6", // Peach light pink gown
    J: "#EC4899", // Peach deep pink trim / gem
    Q: "#38BDF8"  // Peach bright blue eyes / brooch
  };

  // Mario Idle / Stand (14x16)
  const MARIO_IDLE = [
    "....RRRRRR....",
    "...RRRRRRRRR..",
    "...HHHSSKS....",
    "..HSHSSSKSs...",
    "..HSHHSSSKKK..",
    "..HHSSSSKKKK..",
    "....SSSSSS....",
    "..RRRRBRRR....",
    ".RRRRBBRRRR...",
    "SSRRBBBBBRRSS.",
    "SS.BBBBBBB.SS.",
    "...BBBBBBB....",
    "...BBB.BBB....",
    "..HHH...HHH...",
    ".HHHH...HHHH..",
    ".............."
  ].map((r) => r.replace("s", "S"));

  // Mario Walk Frame 1
  const MARIO_WALK1 = [
    "....RRRRRR....",
    "...RRRRRRRRR..",
    "...HHHSSKS....",
    "..HSHSSSKSS...",
    "..HSHHSSSKKK..",
    "..HHSSSSKKKK..",
    "....SSSSSS....",
    "...RRRBRRR....",
    "..RRRRBBRRRR..",
    ".SSRRBBBBBRRS.",
    ".SS.BBBBBBB...",
    "....BBBBBBB...",
    "...BBB...BBB..",
    "..HHHH....HHH.",
    "..........HHHH",
    ".............."
  ];

  // Mario Walk Frame 2
  const MARIO_WALK2 = [
    "....RRRRRR....",
    "...RRRRRRRRR..",
    "...HHHSSKS....",
    "..HSHSSSKSS...",
    "..HSHHSSSKKK..",
    "..HHSSSSKKKK..",
    "....SSSSSS....",
    "..RRRRBRRR....",
    ".RRRRBBRRRR...",
    "..SRRBBBBBRSS.",
    "....BBBBBBB...",
    "....BBBBBBB...",
    "....BBB.BBB...",
    "...HHH...HHH..",
    "...HHHH..HHHH.",
    ".............."
  ];

  // Mario Jump Frame
  const MARIO_JUMP = [
    "....RRRRRR..SS",
    "...RRRRRRRRRSS",
    "...HHHSSKS..RR",
    "..HSHSSSKSSRR.",
    "..HSHHSSSKKK..",
    "..HHSSSSKKKK..",
    "....SSSSSS....",
    "..RRRRBRRRR...",
    ".SSRRBBRRRR...",
    ".SS.BBBBBBB...",
    "....BBBBBBB...",
    "...BBBB.BBBB..",
    "..HHH.....HHH.",
    ".HHHH.....HHHH",
    "..............",
    ".............."
  ];

  // Question Block (16x16)
  const Q_BLOCK = [
    "KKKKKKKKKKKKKKKK",
    "KOOOOOOOOOOOOOOK",
    "KOKWYYYYYYYYWKOK",
    "KOWYYYYWWYYYYWOK",
    "KOYYYYWWWWYYYYOK",
    "KOYYYWWYYWWYYYOK",
    "KOYYYYYYYWWYYYOK",
    "KOYYYYYYWWYYYYOK",
    "KOYYYYYWWYYYYYOK",
    "KOYYYYYWWYYYYYOK",
    "KOYYYYYYYYYYYYOK",
    "KOYYYYYWWYYYYYOK",
    "KOKYYYYWWYYYYKOK",
    "KOWYYYYYYYYYYWOK",
    "KOOOOOOOOOOOOOOK",
    "KKKKKKKKKKKKKKKK"
  ];

  // Used Block (16x16)
  const USED_BLOCK = [
    "KKKKKKKKKKKKKKKK",
    "KAAAAAAAAAAAAAAK",
    "KAKTTTTTTTTTTKAK",
    "KATTTTTTTTTTTTAK",
    "KATTTTTTTTTTTTAK",
    "KATTTTTTTTTTTTAK",
    "KATTTTTTTTTTTTAK",
    "KATTTTTTTTTTTTAK",
    "KATTTTTTTTTTTTAK",
    "KATTTTTTTTTTTTAK",
    "KATTTTTTTTTTTTAK",
    "KATTTTTTTTTTTTAK",
    "KAKTTTTTTTTTTKAK",
    "KATTTTTTTTTTTTAK",
    "KAAAAAAAAAAAAAAK",
    "KKKKKKKKKKKKKKKK"
  ];

  // Gold Coin (10x12)
  const COIN = [
    "...YYYY...",
    "..YWWWWY..",
    ".YWYYYYWY.",
    "YWYYWWYYWY",
    "YWYYWWYYWY",
    "YWYYWWYYWY",
    "YWYYWWYYWY",
    "YWYYWWYYWY",
    "YWYYWWYYWY",
    ".YWYYYYWY.",
    "..YWWWWY..",
    "...YYYY..."
  ];

  // Goomba (14x14)
  const GOOMBA = [
    ".....KKKK.....",
    "...KKNNNNKK...",
    "..KNNNNNNNNK..",
    ".KNNNNNNNNNNK.",
    "KNNNKWKKWKNNNK",
    "KNNNKWKKWKNNNK",
    "KNNNKWKKWKNNNK",
    "KNNNNNNNNNNNNK",
    ".KKKKKKKKKKKK.",
    "...KKKKKKKK...",
    "..KKKSSSSKKK..",
    "..KK..KK..KK..",
    ".KWWK....KWWK.",
    ".KKKK....KKKK."
  ];

  // Pixel Cloud (24x10)
  const CLOUD = [
    ".......WWWWWWWW.........",
    ".....WWWWWWWWWWWW.......",
    "...WWWWWWWWWWWWWWWW.....",
    "..WWWWWWWWWWWWWWWWWW....",
    ".WWWWWWWWWWWWWWWWWWWW...",
    "WWWWWWWWWWWWWWWWWWWWWW..",
    ".LLLLLLLLLLLLLLLLLLLLLL.",
    "..LLLLLLLLLLLLLLLLLLLL..",
    "...LLLLLLLLLLLLLLLLLL...",
    "........................"
  ];

  // Pixel Hill (24x11)
  const HILL = [
    ".........MMMMMM.........",
    ".......MMGGGGGGMM.......",
    "......MGGGGGGGGGGM......",
    ".....MGGGGGGGGGGGGM.....",
    "....MGGGGGGGGGGGGGGM....",
    "...MGGGGGGGGGGGGGGGGM...",
    "..MGGGGGGGGGGGGGGGGGGM..",
    ".MGGGGGGGGGGGGGGGGGGGGM.",
    "MGGGGGGGGGGGGGGGGGGGGGGM",
    "MDDDDDDDDDDDDDDDDDDDDDDM",
    "MMMMMMMMMMMMMMMMMMMMMMMM"
  ];

  // Super Star (14x14)
  const STAR = [
    "......KK......",
    ".....KYYK.....",
    ".....KYYK.....",
    "....KYYYYK....",
    "KKKKYYYYYYKKKK",
    "KYYYYYYYYYYYYK",
    ".KYYYKYYKYYYK.",
    "..KYYKYYKYYK..",
    "..KYYYYYYYYK..",
    ".KYYYYYYYYYYK.",
    ".KYYYK..KYYYK.",
    "KYYYK....KYYYK",
    "KKKK......KKKK",
    ".............."
  ];

  // Water/Rain Hazard Icon (16x8)
  const RAIN_WAVE = [
    "LLLLLLLLLLLLLLLL",
    ".LLLLLLLLLLLLLL.",
    "..CC...CC...CC..",
    ".CC...CC...CC...",
    "CC...CC...CC....",
    "..CC...CC...CC..",
    ".CC...CC...CC...",
    "CC...CC...CC...."
  ];

  // King Boss Frame 1 (28x28, facing left — Bowser-inspired pixel art)
  const BOSS_1 = [
    ".....KK.........KK..........",
    "....KWWK..RRRR.KWWK.........",
    "...KWWVK.KRRRRPKWWVK........",
    "....KMMKKRRRRRRPKMK.........",
    "...KGGGGMRRRRRRPKMMK........",
    "..KGGKWKMMRRRRMMKMMMK.......",
    ".KGGKWRKMMMMMMMMKMMMK..KK...",
    "KGGGGKKMMMMMMMMMMKMMKKKWWK..",
    "KMMMMKGGMMMMKKKKKMDDDDKWWVK.",
    "KWWWWKKKKKKYYYYYKDDDDDDKKK..",
    "KMMMMMMMMMKYYYYYKDDDDDDDKW..",
    ".KKKKKKKKKKWKWKWKDDDDDDDKWW.",
    "...KGGGGKYYYYYYYKDDDDDDDDKK.",
    "..KGGMMMKYYYYOOYKDDDDDDDDKW.",
    ".KWMKMMMKYYYYYYYKDDDDDDDDKWW",
    "KWWWKMMKKYYYYOOYKDDDDDDDDKK.",
    "KWWKKKKKYYYYYYYYKDDDDDDDK...",
    ".KKK..KYYYYOOOOYKDDDDDDK....",
    "......KYYYYYYYYYKDDDDDK.....",
    "......KMMMMMMMMMKMMMMK......",
    ".....KMMMMMK.KMMMMMMK.......",
    ".....KMMMMK...KMMMMK........",
    "....KMMMMK.....KMMMMK.......",
    "...KWWKKWWK...KWWKKWWK......",
    "...KKKKKKKK...KKKKKKKK......"
  ];

  // King Boss Frame 2 (28x28, roaring / stepping forward)
  const BOSS_2 = [
    ".....KK.........KK..........",
    "....KWWK..RRRR.KWWK.........",
    "...KWWVK.KRRRRPKWWVK........",
    "....KMMKKRRRRRRPKMK.........",
    "...KGGGGMRRRRRRPKMMK........",
    "..KGGKWKMMRRRRMMKMMMK.......",
    ".KGGKWRKMMMMMMMMKMMMK..KK...",
    "KGGGGKKMMMMMMMMMMKMMKKKWWK..",
    "KMMMMKGGMMMMKKKKKMDDDDKWWVK.",
    "KWWWWKRRRRKYYYYYKDDDDDDKKK..",
    "KWWPPKRRRRKYYYYYKDDDDDDDKW..",
    "KMMMMMMMMMKWKWKWKDDDDDDDKWW.",
    ".KKKKKKKKKYYYYYYKDDDDDDDDKK.",
    "..KWWMMMKYYYYOOYKDDDDDDDDKW.",
    ".KWWKMMMKYYYYYYYKDDDDDDDDKWW",
    ".KWWKKKKKYYYYOOYKDDDDDDDDKK.",
    "..KKK...KYYYYYYYKDDDDDDDK...",
    ".......KYYYYOOOYKDDDDDDK....",
    ".......KYYYYYYYYKDDDDDK.....",
    "......KMMMMMMMMMKMMMMK......",
    "......KMMMMK.KMMMMMMK.......",
    ".....KMMMMK...KMMMMK........",
    ".....KMMMMK...KMMMMK........",
    "....KWWKKWWK.KWWKKWWK.......",
    "....KKKKKKKK.KKKKKKKK......."
  ];

  // King Boss Enraged / Berserk (crimson shell & glowing yellow eyes)
  const BOSS_ENRAGED = BOSS_2.map((row) =>
    row
      .replaceAll("D", "P")
      .replaceAll("M", "R")
      .replaceAll("G", "Z")
      .replaceAll("Y", "E")
  );

  // Boss Fireball Frame 1 & 2 (10x9)
  const FIREBALL_1 = [
    "...KKKK...",
    "..KRRRRK..",
    ".KRZZZZRK.",
    "KRZEEEEZRK",
    "KRZEEEEZRK",
    "KRZZZZZZRK",
    ".KRZZZZRK.",
    "..KRRRRK..",
    "...KKKK..."
  ];

  const FIREBALL_2 = [
    "...KKKK...",
    "..KRZZRK..",
    ".KRRZZRRK.",
    "KRZEEEEZRK",
    "KREEEEEERK",
    "KRZEEEEZRK",
    ".KRZZZZRK.",
    "..KRRRRK..",
    "...KKKK..."
  ];

  // Flying Pixel Dragon Frame 1 (Wings High, 34x22, facing right)
  const DRAGON_1 = [
    ".......KKKKK......................",
    "......KZZZZZK.....................",
    ".....KZEEEEZZK....................",
    ".....KZEEEEZZZK.........KK........",
    "......KZEEOZZZZK.......KWWK.......",
    "......KKZZOOZZZKK.....KWVVK..KK...",
    ".......KZZOOZZZZK....KMMMMKKKWK...",
    ".......KKZOOZZZKK...KMMGGGMMMMK...",
    "KK......KMMMMMKK...KMMKWKMMMMMMK..",
    "KRK....KMMGGGMMKKKKMMKWRKMMMMMMMK.",
    "KRRK..KMMGGGGGGMMMMMMKMMKKKKMMMMK.",
    ".KMMKKMMGGYYYYYYMMMMMMMKGGGGKWWK..",
    "..KMMMMMGGYYYYEEYMMMMMMKKKKKK.....",
    "...KMMMMMMYYYYEEYMMMMMK...........",
    "....KKKKKKYYYYYYMMMMKK............",
    "..........KYYYYMMMMK..............",
    "..........KKMMMKMMMK..............",
    "...........KMMK.KMMK..............",
    "..........KWWK...KWWK.............",
    "..........KKK.....KKK.............",
    "..................................",
    ".................................."
  ];

  // Flying Pixel Dragon Frame 2 (Wings Swept Down, 34x22, facing right)
  const DRAGON_2 = [
    "..................................",
    "..................................",
    "........................KK........",
    ".......................KWWK.......",
    "......................KWVVK..KK...",
    ".....................KMMMMKKKWK...",
    ".........KKKKKK.....KMMGGGMMMMK...",
    "KK......KMMGGGMMKKKKMMKWKMMMMMMK..",
    "KRK....KMMGGGGGGMMMMMMKWRKMMMMMMK.",
    "KRRK..KMMGGYYYYYYMMMMMKMMKKKKMMMK.",
    ".KMMKKMMGGYYYYEEYMMMMMMKGGGGKWWK..",
    "..KMMMMMKKZZOOZZZMMMMMMKKKKKK.....",
    "...KMMMKZZEEEEZZZMMMMK............",
    "....KKKZEEEEEEEZZZMMMK............",
    "......KZEEEEOOZZZZMMK.............",
    "......KZZZEOOOZZZKMMK.............",
    ".......KZZZZZZZKKWWK..............",
    "........KKKKKKK.KKK...............",
    "..................................",
    "..................................",
    "..................................",
    ".................................."
  ];

  // Crimson Fire Dragon Variant (Red & Crimson scales with Gold wings)
  const DRAGON_RED_1 = DRAGON_1.map((row) =>
    row.replaceAll("D", "P").replaceAll("M", "R").replaceAll("G", "Z")
  );
  const DRAGON_RED_2 = DRAGON_2.map((row) =>
    row.replaceAll("D", "P").replaceAll("M", "R").replaceAll("G", "Z")
  );

  // Flying Pixel Bird Frame 1 & 2 (12x8, facing right)
  const BIRD_1 = [
    "...KK.......",
    "..KWWK......",
    "..KLLWK.KK..",
    "KKLLLLKKCWK.",
    "KLLLLLLLCKKK",
    ".KKKKKKKKYYK",
    "....K..K....",
    "............"
  ];

  const BIRD_2 = [
    "............",
    "........KK..",
    "KKKK...KCWK.",
    "KLLKKKKKCKKK",
    ".KLLLLLLLYYK",
    "..KWWKKKK...",
    "...KK.......",
    "............"
  ];

  // Pixel Pine Tree (14x18)
  const PINE_TREE = [
    "......KK......",
    ".....KGGK.....",
    "....KGGGGK....",
    "...KGGMMGGK...",
    "....KMMMMK....",
    "...KGGMMGGK...",
    "..KGGGMMGGGK..",
    "...KMMMMMMK...",
    "..KGGGMMGGGK..",
    ".KGGGGMMGGGGK.",
    "KGGGGDDDDGGGGK",
    ".KKKKKKKKKKKK.",
    ".....KHHK.....",
    ".....KHHK.....",
    ".....KHHK.....",
    ".....KHHK.....",
    "....KHHHHK....",
    "....KKKKKK...."
  ];

  // Pixel Bush (18x8)
  const BUSH = [
    "....KKKKKKKKKK....",
    "..KKGGGGGGGGGGKK..",
    ".KGGGGGGGGGGGGGGK.",
    "KGGMGGGGGGGMGGGGGK",
    "KGGGMGGGGGMGGGGGGK",
    "KDDDDDDDDDDDDDDDDK",
    ".KKKKKKKKKKKKKKKK.",
    ".................."
  ];

  // Pixel Sun (14x14)
  const SUN = [
    "......YY......",
    "..Y...YY...Y..",
    "...Y.YYYY.Y...",
    "....YYYYYY....",
    "..YYYYEEYYYY..",
    "..YYYEEEEYYY..",
    "YYYYEEEEEEYYYY",
    "YYYYEEEEEEYYYY",
    "..YYYEEEEYYY..",
    "..YYYYEEYYYY..",
    "....YYYYYY....",
    "...Y.YYYY.Y...",
    "..Y...YY...Y..",
    "......YY......"
  ];

  // Close-up Cutscene Portrait: Mario (26x26, facing right)
  const MARIO_PORTRAIT = [
    "......KKKKKKKKKKKK........",
    "....KKRRRRRRRRRRRRKK......",
    "...KRRRRRWWWWWWWRRRRK.....",
    "..KRRRRRRWWRRWWWRRRRRK....",
    "..KRRRRRRWWWWWWWRRRRRKK...",
    "..KKKKKKKKKKKKKKKKKKKKKK..",
    "...KHHHHHSSSSSSSSSSKK.....",
    "..KHHSHHHSSKWKSSKWKSK.....",
    "..KHHSHHHSSKBKSSKBKSKK....",
    "..KHHSSSSSSKWKSSKWKSSSK...",
    "...KKSSSSSSWWSSSSSSWWSSK..",
    ".....KSSSSKKKKKKKKSSSSK...",
    "....KSSSSKKKKKKKKKKSSK....",
    ".....KSSSSKKKKKKKKKKK.....",
    "......KSSSSSSSSSSSK.......",
    "....KKRRRRBBBBBRRRRKK.....",
    "...KRRRRRRBBBBBRRRRRRK....",
    "..KRRRRRRBBBBBBBBRRRRRK...",
    "..KRRRRRBBYBBBBYBBKKKK....",
    "..KRRRRRBBBBBBBBBWWWWWKK..",
    "..KRRRRRBBBBBBBBBWWVWWWVK.",
    "...KKKKBBBBBBBBBBWWVWWWVK.",
    "......KBBBBBBBBBBWWWWWWK..",
    "......KBBBBBBBBBBBKKKKK...",
    ".....KBBBBBBBBBBBBK.......",
    ".....KKKKKKKKKKKKKK......."
  ];

  // Close-up Cutscene Portrait: Bowser (26x26, facing left)
  const BOWSER_PORTRAIT = [
    ".....KKK..........KKK.....",
    "....KWWVK..RRRR..KWWVK....",
    "...KWWVVK.KRRRRPKKWVVK....",
    "...KWWVK.KRRRRRRPKMWVK....",
    "....KMMKKRRRRRRRRPKMK.....",
    "...KGGGGMRRRRRRRRPKMMK....",
    "..KGGKKKMMRRRRRRMMKMMMK...",
    ".KGGKWKWWMMMMMMMMMKMMMK...",
    ".KGGKRKWWMMMMMMMMMKMMMK...",
    "KGGGGKKMMMMMMMMMMMMKMMK...",
    "KMMMMMGGGMMMMMMMMMMKMMK...",
    "KWWWWKKKKKKKYYYYYYKMMMK...",
    "KYYYYKKKKKKKYYYYYYKDDDK...",
    "KYYYYYWWKWKWYYYYYYKDDDK...",
    ".KKKKKYYYYYYYYYYYYKDDDK...",
    "..KSSKYYYYYYYYYYYYKDDDK...",
    "...KKKYYYYYYYYYYYYKDDDK...",
    "....KKYYYYYYYYYYKKWKKDK...",
    "...KMMKKYYYYYYKKWWKKDDK...",
    "..KMMMMMKKKKKKKWWKKDDDK...",
    ".KMMMMMMMYYYYYYKKKDDDDK...",
    ".KMMMMMMYYYYYYYYKDDDDDK...",
    "KWWKMMMYYYYOOYYYYKDDDDK...",
    "KWWKMMMYYYYOOYYYYKDDDDK...",
    ".KKKMMMYYYYYYYYYYKDDDDK...",
    "....KKKKKKKKKKKKKKKKKKK..."
  ];

  // Distant Castle Silhouette (26x20)
  const CASTLE_SILHOUETTE = [
    "............RR............",
    "............IR............",
    "............I.............",
    ".........I.IU.I.I.........",
    ".........IIUUUIII.........",
    ".........IIUUUUII.........",
    "..I.I....IIUIIUII....I.I..",
    "..III....IIUUUUII....III..",
    "..IUI.I..IIUUUUII..I.IUI..",
    "..IUIII..IIUIIUII..IIIUI..",
    "..IUUUUIIIUUUUUUIIIUUUUI..",
    "..IUUUUUUUUIUUUIUUUUUUUI..",
    ".IIUUU.UUUIIUUIIUUU.UUUII.",
    ".IIUUUUUUUUIIUIIUUUUUUUUII",
    "IIUUUUUUUUIIUUUIIUUUUUUUII",
    "IIUUUUUUUUUI..IUUUUUUUUUII",
    "IIUUUUUUUUI....IUUUUUUUUII",
    "IIUUUUUUUUI....IUUUUUUUUII",
    "IIUUUUUUUUI....IUUUUUUUUII",
    "IIIIIIIIIIIIIIIIIIIIIIIIII"
  ];

  // Pixel Wildflower Clusters (8x7)
  const FLOWER_RED = [
    ".RR..RR.",
    "RYYRRYYR",
    ".RR..RR.",
    "...MM...",
    ".G.MM.G.",
    "..GMMG..",
    "...DD..."
  ];

  const FLOWER_GOLD = [
    "..EEEE..",
    ".EYWWYE.",
    "..EEEE..",
    "...MM...",
    "..GMMG..",
    ".G.MM.G.",
    "...DD..."
  ];

  // Fluttering Pixel Butterfly (8x6)
  const BUTTERFLY_1 = [
    ".EE..EE.",
    "EZEKKEZE",
    "EZWKKWZE",
    ".EEKKEE.",
    ".ZE..EZ.",
    "..E..E.."
  ];

  const BUTTERFLY_2 = [
    "...EE...",
    "..EKKE..",
    "..EKKZ..",
    "...KK...",
    "..EZZE..",
    "...EE..."
  ];

  // Princess Peach Idle (14x18)
  const PEACH_IDLE = [
    ".....KKKK.....",
    "....KYJEYK....",
    "....KYYYYK....",
    "...KEEEEEEK...",
    "..KEESSSSEEK..",
    "..KESQSSQSEK..",
    "..KEESSSSEEK..",
    "...KEESSSEK...",
    "..KEEKFFKEEK..",
    "..KEKFFFFKEK..",
    ".KWKKFQFFKKWK.",
    "..K.KFFFFK.K..",
    "...KFFFFFFK...",
    "..KFFJFFJFFK..",
    "..KFFFFFFFFK..",
    ".KFFJJFFJJFFK.",
    ".KJJFFFFFFJJK.",
    "..KKKKKKKKKK.."
  ];

  // Princess Peach Happy / Rescued Waving Pose (14x18)
  const PEACH_HAPPY = [
    ".....KKKK.....",
    "....KYJEYK....",
    "....KYYYYK....",
    "...KEEEEEEK...",
    "..KEESSSSEEK..",
    "..KESQSSQSEK..",
    "..KEESSSSEEK..",
    ".KWKEESSSEKWK.",
    ".KWKKFFFFKKWK.",
    "..KKFFFFFFKK..",
    "...KEFQFFEK...",
    "...KFFFFFFK...",
    "..KFFJFFJFFK..",
    "..KFFFFFFFFK..",
    ".KFFFFFFFFFFK.",
    ".KFFJJFFJJFFK.",
    ".KJJFFFFFFJJK.",
    "..KKKKKKKKKK.."
  ];

  // Close-up Cutscene Portrait: Princess Peach (26x26, facing left)
  const PEACH_PORTRAIT = [
    ".........KK....KK.........",
    "........KYYK..KYYK........",
    ".......KYJYKYYKYQYK.......",
    ".......KYYYYYYYYYYK.......",
    ".......KYYYYYYOOYYK.......",
    "......KEEEEEEEEEEEEK......",
    ".....KEEEEEEEEEEEEEEK.....",
    "....KEEEEYYEEEEEEEYEEK....",
    "....KEEYSSSSSSSSEEEEEK....",
    "....KEESSSSSSSSSSEEEEK....",
    "....KESSSKKSSSSKKSEEEK....",
    "....KESSKQQKSSKQQKSEEK....",
    "....KESSKWWKSSKWWKSEEK....",
    "....KEESSSSSSSSSSSEEEK....",
    "....KEESSSSJJSSSKEEEEK....",
    ".....KEESSSSSSSKEEEEEK....",
    ".....KEYSSSSSSSEEEEEEK....",
    "......KKYSSSSSEEEEEEK.....",
    ".......KKEEEESEEEEEK......",
    "......KFFKSSSSKFFKK.......",
    ".....KFFFFKWWKFFFFK.......",
    "....KFFFFFFQQFFFFFFK......",
    "....KFFFFFFFFFFJJFFK......",
    "....KFFFFJFFFFFFJFFK......",
    "....KJJFFFFFFFFFFJJK......",
    "....KKKKKKKKKKKKKKKK......"
  ];

  window.SPRITES = {
    marioIdle: createSpriteCanvas(MARIO_IDLE, PAL, 3),
    marioWalk1: createSpriteCanvas(MARIO_WALK1, PAL, 3),
    marioWalk2: createSpriteCanvas(MARIO_WALK2, PAL, 3),
    marioJump: createSpriteCanvas(MARIO_JUMP, PAL, 3),
    qBlock: createSpriteCanvas(Q_BLOCK, PAL, 3),
    usedBlock: createSpriteCanvas(USED_BLOCK, PAL, 3),
    coin: createSpriteCanvas(COIN, PAL, 3),
    goomba: createSpriteCanvas(GOOMBA, PAL, 3),
    cloud: createSpriteCanvas(CLOUD, PAL, 5),
    hill: createSpriteCanvas(HILL, PAL, 6),
    star: createSpriteCanvas(STAR, PAL, 3),
    rainWave: createSpriteCanvas(RAIN_WAVE, PAL, 4),
    boss1: createSpriteCanvas(BOSS_1, PAL, 3),
    boss2: createSpriteCanvas(BOSS_2, PAL, 3),
    bossEnraged: createSpriteCanvas(BOSS_ENRAGED, PAL, 3),
    fireball1: createSpriteCanvas(FIREBALL_1, PAL, 3),
    fireball2: createSpriteCanvas(FIREBALL_2, PAL, 3),
    dragon1: createSpriteCanvas(DRAGON_1, PAL, 3),
    dragon2: createSpriteCanvas(DRAGON_2, PAL, 3),
    dragonRed1: createSpriteCanvas(DRAGON_RED_1, PAL, 3),
    dragonRed2: createSpriteCanvas(DRAGON_RED_2, PAL, 3),
    bird1: createSpriteCanvas(BIRD_1, PAL, 3),
    bird2: createSpriteCanvas(BIRD_2, PAL, 3),
    pineTree: createSpriteCanvas(PINE_TREE, PAL, 4),
    bush: createSpriteCanvas(BUSH, PAL, 4),
    sun: createSpriteCanvas(SUN, PAL, 4),
    marioPortrait: createSpriteCanvas(MARIO_PORTRAIT, PAL, 8),
    bowserPortrait: createSpriteCanvas(BOWSER_PORTRAIT, PAL, 8),
    castleSilhouette: createSpriteCanvas(CASTLE_SILHOUETTE, PAL, 4),
    flowerRed: createSpriteCanvas(FLOWER_RED, PAL, 3),
    flowerGold: createSpriteCanvas(FLOWER_GOLD, PAL, 3),
    butterfly1: createSpriteCanvas(BUTTERFLY_1, PAL, 3),
    butterfly2: createSpriteCanvas(BUTTERFLY_2, PAL, 3),
    peachIdle: createSpriteCanvas(PEACH_IDLE, PAL, 3),
    peachHappy: createSpriteCanvas(PEACH_HAPPY, PAL, 3),
    peachPortrait: createSpriteCanvas(PEACH_PORTRAIT, PAL, 8)
  };
})();
