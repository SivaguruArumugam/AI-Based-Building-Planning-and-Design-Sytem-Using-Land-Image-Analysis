// src/LayoutGenerator.js
// Dynamic floor plan generator — produces meaningfully different layouts per model

const FT_TO_PX = 7;

// Seeded PRNG
function seededRng(seed) {
  let s = (seed ^ 0xdeadbeef) >>> 0;
  return function () {
    s = Math.imul(s ^ (s >>> 16), 0x45d9f3b);
    s = Math.imul(s ^ (s >>> 16), 0x45d9f3b);
    s = (s ^ (s >>> 16)) >>> 0;
    return s / 0xffffffff;
  };
}

// Room size tables
const ROOM_SIZES = {
  living:   { low: [10,12,10,13], mid: [12,15,11,14], high: [14,18,13,17] },
  dining:   { low: [8,10,8,10],   mid: [9,12,9,11],   high: [11,14,10,13] },
  master:   { low: [9,12,10,12],  mid: [11,13,11,13], high: [13,16,12,15] },
  bedroom2: { low: [9,11,9,11],   mid: [10,12,10,12], high: [11,14,10,13] },
  bedroom3: { low: [9,10,9,10],   mid: [10,12,9,11],  high: [11,13,10,12] },
  kitchen:  { low: [7,9,8,10],    mid: [8,10,9,11],   high: [10,12,10,12] },
  bathroom: { low: [4,5,6,7],     mid: [4,5,6,8],     high: [5,6,7,9]    },
  toilet:   { low: [3,4,5,6],     mid: [3,5,5,7],     high: [4,5,6,8]    },
  sitout:   { low: [5,7,5,7],     mid: [6,8,6,8],     high: [7,10,6,9]   },
  balcony:  { low: [5,7,4,6],     mid: [6,8,5,7],     high: [7,10,5,8]   },
  pooja:    { low: [3,4,4,5],     mid: [3,5,4,6],     high: [4,6,4,6]    },
  study:    { mid: [8,10,8,10],   high: [9,12,9,11]                       },
  utility:  { low: [4,6,4,6],     mid: [5,7,5,7],     high: [5,8,5,8]    },
};

function roomDim(type, budget, rng) {
  const tier = budget === "high" ? "high" : budget === "low" ? "low" : "mid";
  const s = ROOM_SIZES[type]?.[tier] || ROOM_SIZES[type]?.mid || [8,10,8,10];
  const w = s[0] + rng() * (s[1] - s[0]);
  const d = s[2] + rng() * (s[3] - s[2]);
  return [Math.round(w * 2) / 2, Math.round(d * 2) / 2];
}

// ======================= 1BHK STRATEGIES =======================
function strategy1BHK_A(budget, rng) {
  const [lw, ld] = roomDim("living", budget, rng);
  const [bw, bd] = roomDim("master", budget, rng);
  const [kw, kd] = roomDim("kitchen", budget, rng);
  const [tw, td] = roomDim("bathroom", budget, rng);
  const [sw, sd] = roomDim("sitout", budget, rng);
  return [
    { id:"living",   label:"Living / Dining", wFt:lw, dFt:ld, xFt:0,    yFt:0   },
    { id:"bedroom",  label:"Bedroom",          wFt:bw, dFt:bd, xFt:lw,   yFt:0   },
    { id:"kitchen",  label:"Kitchen",          wFt:kw, dFt:kd, xFt:0,    yFt:ld  },
    { id:"bathroom", label:"Toilet",           wFt:tw, dFt:td, xFt:kw,   yFt:ld  },
    { id:"sitout",   label:"Sit-out",          wFt:sw, dFt:sd, xFt:0,    yFt:ld+kd },
  ];
}

function strategy1BHK_B(budget, rng) {
  const [lw, ld] = roomDim("living", budget, rng);
  const [bw, bd] = roomDim("master", budget, rng);
  const [kw, kd] = roomDim("kitchen", budget, rng);
  const [tw, td] = roomDim("bathroom", budget, rng);
  const [sw, sd] = roomDim("sitout", budget, rng);
  return [
    { id:"bedroom",  label:"Bedroom",    wFt:bw, dFt:bd, xFt:0,    yFt:0      },
    { id:"bathroom", label:"Bathroom",   wFt:tw, dFt:td, xFt:bw,   yFt:0      },
    { id:"living",   label:"Living Room",wFt:lw, dFt:ld, xFt:0,    yFt:bd     },
    { id:"kitchen",  label:"Kitchen",    wFt:kw, dFt:kd, xFt:lw,   yFt:bd     },
    { id:"sitout",   label:"Sit-out",    wFt:sw, dFt:sd, xFt:0,    yFt:bd+ld  },
  ];
}

function strategy1BHK_C(budget, rng) {
  const [lw, ld] = roomDim("living", budget, rng);
  const [bw, bd] = roomDim("master", budget, rng);
  const [kw, kd] = roomDim("kitchen", budget, rng);
  const [tw, td] = roomDim("bathroom", budget, rng);
  const [sw, sd] = roomDim("sitout", budget, rng);
  const topH = Math.max(ld, bd);
  return [
    { id:"living",   label:"Living / Dining", wFt:lw, dFt:topH, xFt:0,    yFt:0      },
    { id:"bedroom",  label:"Bedroom",          wFt:bw, dFt:topH, xFt:lw,   yFt:0      },
    { id:"kitchen",  label:"Kitchen",          wFt:kw, dFt:kd,   xFt:0,    yFt:topH   },
    { id:"bathroom", label:"Toilet",           wFt:tw, dFt:td,   xFt:kw,   yFt:topH   },
    { id:"sitout",   label:"Sit-out",          wFt:sw, dFt:sd,   xFt:lw,   yFt:topH   },
  ];
}

function strategy1BHK_D(budget, rng) {
  const [lw, ld] = roomDim("living", budget, rng);
  const [kw, kd] = roomDim("kitchen", budget, rng);
  const [bw, bd] = roomDim("master", budget, rng);
  const [tw, td] = roomDim("bathroom", budget, rng);
  const [sw, sd] = roomDim("sitout", budget, rng);
  const W = Math.max(lw, kw, bw);
  return [
    { id:"sitout",   label:"Sit-out",    wFt:W,  dFt:sd, xFt:0, yFt:0           },
    { id:"living",   label:"Living Room",wFt:W,  dFt:ld, xFt:0, yFt:sd          },
    { id:"kitchen",  label:"Kitchen",    wFt:kw, dFt:kd, xFt:0, yFt:sd+ld       },
    { id:"bathroom", label:"Toilet",     wFt:tw, dFt:td, xFt:kw,yFt:sd+ld       },
    { id:"bedroom",  label:"Bedroom",    wFt:W,  dFt:bd, xFt:0, yFt:sd+ld+kd    },
  ];
}

function strategy1BHK_E(budget, rng) {
  const [lw, ld] = roomDim("living", budget, rng);
  const [kw, kd] = roomDim("kitchen", budget, rng);
  const [bw, bd] = roomDim("master", budget, rng);
  const [tw, td] = roomDim("bathroom", budget, rng);
  const [sw, sd] = roomDim("sitout", budget, rng);
  const H = Math.max(ld, kd, bd);
  return [
    { id:"sitout",   label:"Sit-out",    wFt:sw, dFt:sd, xFt:0,        yFt:H         },
    { id:"living",   label:"Living Room",wFt:lw, dFt:H,  xFt:0,        yFt:0         },
    { id:"kitchen",  label:"Kitchen",    wFt:kw, dFt:kd, xFt:lw,       yFt:0         },
    { id:"bathroom", label:"Toilet",     wFt:tw, dFt:td, xFt:lw,       yFt:kd        },
    { id:"bedroom",  label:"Bedroom",    wFt:bw, dFt:H,  xFt:lw+kw,    yFt:0         },
  ];
}

// ======================= 2BHK STRATEGIES =======================
function strategy2BHK_A(budget, rng) {
  const [lw,ld] = roomDim("living",budget,rng);
  const [dw,dd] = roomDim("dining",budget,rng);
  const [m1w,m1d] = roomDim("master",budget,rng);
  const [m2w,m2d] = roomDim("bedroom2",budget,rng);
  const [kw,kd] = roomDim("kitchen",budget,rng);
  const [b1w,b1d] = roomDim("bathroom",budget,rng);
  const [b2w,b2d] = roomDim("toilet",budget,rng);
  const [sw,sd] = roomDim("sitout",budget,rng);
  const leftW = Math.max(lw, dw, kw);
  return [
    { id:"living",   label:"Living Room",  wFt:lw,  dFt:ld,  xFt:0,      yFt:0     },
    { id:"dining",   label:"Dining",       wFt:dw,  dFt:dd,  xFt:0,      yFt:ld    },
    { id:"kitchen",  label:"Kitchen",      wFt:kw,  dFt:kd,  xFt:0,      yFt:ld+dd },
    { id:"master",   label:"Master Bed",   wFt:m1w, dFt:m1d, xFt:leftW,  yFt:0     },
    { id:"bath1",    label:"Toilet",       wFt:b1w, dFt:b1d, xFt:leftW,  yFt:m1d   },
    { id:"bed2",     label:"Bedroom 2",    wFt:m2w, dFt:m2d, xFt:leftW,  yFt:m1d+b1d},
    { id:"bath2",    label:"Bathroom",     wFt:b2w, dFt:b2d, xFt:leftW+m2w, yFt:m1d+b1d},
    { id:"sitout",   label:"Sit-out",      wFt:sw,  dFt:sd,  xFt:0,      yFt:ld+dd+kd},
  ];
}

function strategy2BHK_B(budget, rng) {
  const [lw,ld] = roomDim("living",budget,rng);
  const [m1w,m1d] = roomDim("master",budget,rng);
  const [m2w,m2d] = roomDim("bedroom2",budget,rng);
  const [kw,kd] = roomDim("kitchen",budget,rng);
  const [b1w,b1d] = roomDim("bathroom",budget,rng);
  const [b2w,b2d] = roomDim("toilet",budget,rng);
  const [sw,sd] = roomDim("sitout",budget,rng);
  const topH = Math.max(m1d, m2d);
  return [
    { id:"master",  label:"Master Bed",  wFt:m1w, dFt:topH, xFt:0,      yFt:0      },
    { id:"bath1",   label:"Bathroom",    wFt:b1w, dFt:b1d,  xFt:m1w,    yFt:0      },
    { id:"bed2",    label:"Bedroom 2",   wFt:m2w, dFt:topH, xFt:m1w+b1w,yFt:0      },
    { id:"bath2",   label:"Toilet",      wFt:b2w, dFt:b2d,  xFt:m1w+b1w+m2w, yFt:0},
    { id:"living",  label:"Living/Dining",wFt:lw, dFt:ld,   xFt:0,      yFt:topH   },
    { id:"kitchen", label:"Kitchen",     wFt:kw,  dFt:kd,   xFt:lw,     yFt:topH   },
    { id:"sitout",  label:"Sit-out",     wFt:sw,  dFt:sd,   xFt:0,      yFt:topH+ld},
  ];
}

function strategy2BHK_C(budget, rng) {
  const [lw,ld] = roomDim("living",budget,rng);
  const [m1w,m1d] = roomDim("master",budget,rng);
  const [m2w,m2d] = roomDim("bedroom2",budget,rng);
  const [kw,kd] = roomDim("kitchen",budget,rng);
  const [b1w,b1d] = roomDim("bathroom",budget,rng);
  const [b2w,b2d] = roomDim("toilet",budget,rng);
  const [sw,sd] = roomDim("sitout",budget,rng);
  const midH = Math.max(ld, m1d, m2d);
  return [
    { id:"master",  label:"Master Bed",  wFt:m1w, dFt:midH, xFt:0,       yFt:0      },
    { id:"living",  label:"Living Room", wFt:lw,  dFt:midH, xFt:m1w,     yFt:0      },
    { id:"bed2",    label:"Bedroom 2",   wFt:m2w, dFt:midH, xFt:m1w+lw,  yFt:0      },
    { id:"kitchen", label:"Kitchen",     wFt:kw,  dFt:kd,   xFt:0,       yFt:midH   },
    { id:"bath1",   label:"Toilet",      wFt:b1w, dFt:b1d,  xFt:kw,      yFt:midH   },
    { id:"bath2",   label:"Bathroom",    wFt:b2w, dFt:b2d,  xFt:kw+b1w,  yFt:midH   },
    { id:"sitout",  label:"Sit-out",     wFt:sw,  dFt:sd,   xFt:m1w,     yFt:midH   },
  ];
}

function strategy2BHK_D(budget, rng) {
  const [lw,ld] = roomDim("living",budget,rng);
  const [m1w,m1d] = roomDim("master",budget,rng);
  const [m2w,m2d] = roomDim("bedroom2",budget,rng);
  const [kw,kd] = roomDim("kitchen",budget,rng);
  const [b1w,b1d] = roomDim("bathroom",budget,rng);
  const [b2w,b2d] = roomDim("toilet",budget,rng);
  const [sw,sd] = roomDim("sitout",budget,rng);
  return [
    { id:"sitout",  label:"Sit-out",    wFt:sw,  dFt:sd,   xFt:0,    yFt:0        },
    { id:"living",  label:"Living Room",wFt:lw,  dFt:ld,   xFt:0,    yFt:sd       },
    { id:"master",  label:"Master Bed", wFt:m1w, dFt:m1d,  xFt:lw,   yFt:sd       },
    { id:"bath1",   label:"Toilet",     wFt:b1w, dFt:b1d,  xFt:lw+m1w,yFt:sd      },
    { id:"kitchen", label:"Kitchen",    wFt:kw,  dFt:kd,   xFt:0,    yFt:sd+ld    },
    { id:"bath2",   label:"Bathroom",   wFt:b2w, dFt:b2d,  xFt:kw,   yFt:sd+ld    },
    { id:"bed2",    label:"Bedroom 2",  wFt:m2w, dFt:m2d,  xFt:lw,   yFt:sd+m1d   },
  ];
}

function strategy2BHK_E(budget, rng) {
  const [lw,ld] = roomDim("living",budget,rng);
  const [dw,dd] = roomDim("dining",budget,rng);
  const [m1w,m1d] = roomDim("master",budget,rng);
  const [m2w,m2d] = roomDim("bedroom2",budget,rng);
  const [kw,kd] = roomDim("kitchen",budget,rng);
  const [b1w,b1d] = roomDim("bathroom",budget,rng);
  const [b2w,b2d] = roomDim("toilet",budget,rng);
  const [sw,sd] = roomDim("sitout",budget,rng);
  const frontH = Math.max(ld, dd);
  return [
    { id:"living",  label:"Living Room", wFt:lw,  dFt:frontH,xFt:0,      yFt:0       },
    { id:"dining",  label:"Dining",      wFt:dw,  dFt:frontH,xFt:lw,     yFt:0       },
    { id:"kitchen", label:"Kitchen",     wFt:kw,  dFt:kd,    xFt:lw+dw,  yFt:0       },
    { id:"master",  label:"Master Bed",  wFt:m1w, dFt:m1d,   xFt:0,      yFt:frontH  },
    { id:"bath1",   label:"Toilet",      wFt:b1w, dFt:b1d,   xFt:m1w,    yFt:frontH  },
    { id:"bed2",    label:"Bedroom 2",   wFt:m2w, dFt:m2d,   xFt:m1w+b1w,yFt:frontH  },
    { id:"bath2",   label:"Bathroom",    wFt:b2w, dFt:b2d,   xFt:m1w+b1w+m2w,yFt:frontH },
    { id:"sitout",  label:"Sit-out",     wFt:sw,  dFt:sd,    xFt:0,      yFt:frontH+m1d },
  ];
}

// ======================= 3BHK STRATEGIES =======================
function strategy3BHK_A(budget, rng) {
  const [lw,ld] = roomDim("living",budget,rng);
  const [dw,dd] = roomDim("dining",budget,rng);
  const [m1w,m1d] = roomDim("master",budget,rng);
  const [m2w,m2d] = roomDim("bedroom2",budget,rng);
  const [m3w,m3d] = roomDim("bedroom3",budget,rng);
  const [kw,kd] = roomDim("kitchen",budget,rng);
  const [b1w,b1d] = roomDim("bathroom",budget,rng);
  const [b2w,b2d] = roomDim("toilet",budget,rng);
  const [baw,bad] = roomDim("balcony",budget,rng);
  const [sw,sd] = roomDim("sitout",budget,rng);
  return [
    { id:"living",  label:"Living Room", wFt:lw,  dFt:ld,  xFt:0,       yFt:0       },
    { id:"dining",  label:"Dining",      wFt:dw,  dFt:dd,  xFt:0,       yFt:ld      },
    { id:"kitchen", label:"Kitchen",     wFt:kw,  dFt:kd,  xFt:0,       yFt:ld+dd   },
    { id:"master",  label:"Master Bed",  wFt:m1w, dFt:m1d, xFt:lw,      yFt:0       },
    { id:"bath1",   label:"Master Bath", wFt:b1w, dFt:b1d, xFt:lw+m1w,  yFt:0       },
    { id:"bed2",    label:"Bedroom 2",   wFt:m2w, dFt:m2d, xFt:lw,      yFt:m1d     },
    { id:"bed3",    label:"Bedroom 3",   wFt:m3w, dFt:m3d, xFt:lw+m2w,  yFt:m1d     },
    { id:"bath2",   label:"Common Bath", wFt:b2w, dFt:b2d, xFt:lw,      yFt:m1d+m2d },
    { id:"balcony", label:"Balcony",     wFt:baw, dFt:bad, xFt:lw+m1w,  yFt:m1d+m3d },
    { id:"sitout",  label:"Sit-out",     wFt:sw,  dFt:sd,  xFt:0,       yFt:ld+dd+kd},
  ];
}

// Add more 3BHK strategies if desired (as functions)

// ======================= STRATEGY REGISTRY =======================
// Must come AFTER all strategy functions are defined
const STRATEGIES = {
  "1BHK": [strategy1BHK_A, strategy1BHK_B, strategy1BHK_C, strategy1BHK_D, strategy1BHK_E],
  "2BHK": [strategy2BHK_A, strategy2BHK_B, strategy2BHK_C, strategy2BHK_D, strategy2BHK_E],
  "3BHK": [strategy3BHK_A],   // you can add more
};

// ======================= MAIN GENERATOR =======================
export function generateLayout(bhk, totalSqft, modelIdSeed = 0) {
  const strategies = STRATEGIES[bhk] || STRATEGIES["2BHK"];
  if (!strategies || strategies.length === 0) {
    console.error(`No strategies for BHK: ${bhk}`);
    return {
      rooms: [{ id:"error", label:"Error", key:"error", widthFt:10, depthFt:10, x:20, y:20, w:70, h:70 }],
      walls: [[20,20,90,20],[90,20,90,90],[90,90,20,90],[20,90,20,20]]
    };
  }

  const strategyIndex = modelIdSeed % strategies.length;
  const strategyFunc = strategies[strategyIndex];
  if (typeof strategyFunc !== 'function') {
    console.error(`Strategy at index ${strategyIndex} is not a function`);
    return {
      rooms: [{ id:"error", label:"Strategy Error", key:"error", widthFt:10, depthFt:10, x:20, y:20, w:70, h:70 }],
      walls: [[20,20,90,20],[90,20,90,90],[90,90,20,90],[20,90,20,20]]
    };
  }

  // Determine budget tier
  let budget = "mid";
  if (bhk === "1BHK") budget = totalSqft > 900 ? "high" : totalSqft > 700 ? "mid" : "low";
  else if (bhk === "2BHK") budget = totalSqft > 1400 ? "high" : totalSqft > 1000 ? "mid" : "low";
  else budget = totalSqft > 2200 ? "high" : totalSqft > 1600 ? "mid" : "low";

  const rng = seededRng(modelIdSeed * 7919 + bhk.charCodeAt(0) * 31 + Math.floor(totalSqft));
  let roomSpecs = strategyFunc(budget, rng);
  if (!roomSpecs || roomSpecs.length === 0) {
    console.error(`Strategy returned empty for ${bhk}`);
    roomSpecs = [{ id:"error", label:"Missing", wFt:10, dFt:10, xFt:0, yFt:0 }];
  }

  const baseSqft = roomSpecs.reduce((s, r) => s + r.wFt * r.dFt, 0);
  const scale = baseSqft > 0 ? Math.sqrt(totalSqft / baseSqft) : 1;
  const MARGIN = 35;

  const rooms = roomSpecs.map(r => {
    const wFt = Math.max(3, Math.round(r.wFt * scale * 2) / 2);
    const dFt = Math.max(3, Math.round(r.dFt * scale * 2) / 2);
    const x = Math.round(r.xFt * scale * FT_TO_PX) + MARGIN;
    const y = Math.round(r.yFt * scale * FT_TO_PX) + MARGIN;
    const w = Math.round(wFt * FT_TO_PX);
    const h = Math.round(dFt * FT_TO_PX);
    return {
      id: r.id, label: r.label, key: r.id,
      widthFt: wFt, depthFt: dFt,
      x, y, w, h,
    };
  });

  // Compute walls
  const xs = rooms.map(r => r.x);
  const ys = rooms.map(r => r.y);
  const xe = rooms.map(r => r.x + r.w);
  const ye = rooms.map(r => r.y + r.h);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const maxX = Math.max(...xe);
  const maxY = Math.max(...ye);
  const walls = [
    [minX, minY, maxX, minY],
    [maxX, minY, maxX, maxY],
    [maxX, maxY, minX, maxY],
    [minX, maxY, minX, minY],
  ];
  const THRESH = 6;
  for (let i = 0; i < rooms.length; i++) {
    for (let j = i+1; j < rooms.length; j++) {
      const a = rooms[i], b = rooms[j];
      if (Math.abs(a.x + a.w - b.x) < THRESH && (a.y < b.y + b.h && a.y + a.h > b.y)) {
        walls.push([a.x + a.w, Math.max(a.y, b.y), a.x + a.w, Math.min(a.y + a.h, b.y + b.h)]);
      }
      if (Math.abs(b.x + b.w - a.x) < THRESH && (a.y < b.y + b.h && a.y + a.h > b.y)) {
        walls.push([b.x + b.w, Math.max(a.y, b.y), b.x + b.w, Math.min(a.y + a.h, b.y + b.h)]);
      }
      if (Math.abs(a.y + a.h - b.y) < THRESH && (a.x < b.x + b.w && a.x + a.w > b.x)) {
        walls.push([Math.max(a.x, b.x), a.y + a.h, Math.min(a.x + a.w, b.x + b.w), a.y + a.h]);
      }
      if (Math.abs(b.y + b.h - a.y) < THRESH && (a.x < b.x + b.w && a.x + a.w > b.x)) {
        walls.push([Math.max(a.x, b.x), b.y + b.h, Math.min(a.x + a.w, b.x + b.w), b.y + b.h]);
      }
    }
  }
  return { rooms, walls };
}