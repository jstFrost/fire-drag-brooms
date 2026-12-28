// fire drag. A new broom in the colours of the four houses, next to all of the game's own.
// speed and boostSpeed: 0.25 to 3 times a normal broom. linger: seconds a boost takes to fade. recharge: share of the boost refilled each second.
// admins: accountIds allowed to use /fire-drag settings. localAdmin: whoever plays on the server's own computer is an admin too.
module.exports = {
  "id": "fire-drag",
  "resource": "broom-fire-drag",
  "name": "fire drag",
  "item": "BroomHouse",
  "speed": 1.3,
  "boostSpeed": 2.2,
  "linger": 2,
  "recharge": 0.06,
  "giveOnJoin": false,
  "admins": [],
  "localAdmin": true,
  "light": null,
  "fresh": {
    "socket": "SKT_Reference",
    "seat": [
      17.24,
      -17.43
    ],
    "move": "grow"
  },
  // The four of them, by the name of their item in fh-inventory: whoever has one in the broom slot flies that one, nobody else. Staff: /giveitem fire_drag_green
  // Without it: /fire-drag green
  "brooms": {
    "fire_drag": {
      "bag": {
        "name": "fire_drag",
        "label": "Fire Drag",
        "description": "A dragon of black scales that leaves a trail of fire. Put it in the broom slot to fly it.",
        "icon": "fw://resources/broom-fire-drag/ui/icon.webp",
        "category": "Broom",
        "weight": 2,
        "maxStack": 1
      },
      "colour": "red",
      "model": "/Game/RiggedObjects/Props/FlyingBroom/MoonTrimmerBroom/SK_Bmpivxpbyrznjtvj.SK_Bmpivxpbyrznjtvj",
      "flight": [
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmpivxpbyr_Ribbon.VFX_NS_Bmpivxpbyr_Ribbon",
          "scale": 1,
          "at": {
            "x": -105,
            "y": 0,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmpivxpbyr_Bits.VFX_NS_Bmpivxpbyr_Bits",
          "scale": 1,
          "at": {
            "x": -105,
            "y": 0,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_BmpivxpbyrredSmoke_Ribbon.VFX_NS_BmpivxpbyrredSmoke_Ribbon",
          "scale": 1,
          "at": {
            "x": -105,
            "y": 0,
            "z": -5
          }
        }
      ],
      "turbo": [
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmpivxpbyr_Ribbon.VFX_NS_Bmpivxpbyr_Ribbon",
          "scale": 1.3,
          "at": {
            "x": -105,
            "y": 0,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmpivxpbyr_Ribbon.VFX_NS_Bmpivxpbyr_Ribbon",
          "scale": 0.5,
          "at": {
            "x": -75,
            "y": 48,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmpivxpbyr_Ribbon.VFX_NS_Bmpivxpbyr_Ribbon",
          "scale": 0.5,
          "at": {
            "x": -75,
            "y": -48,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmpivxpbyr_BitsFast.VFX_NS_Bmpivxpbyr_BitsFast",
          "scale": 1,
          "at": {
            "x": -105,
            "y": 0,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_BmpivxpbyrredSmoke_Ribbon.VFX_NS_BmpivxpbyrredSmoke_Ribbon",
          "scale": 1.4,
          "at": {
            "x": -105,
            "y": 0,
            "z": -1
          }
        }
      ],
      "pull": {
        "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmpivxpbyr_Pull.VFX_NS_Bmpivxpbyr_Pull",
        "scale": 1,
        "seconds": 1.7000000000000002,
        "sound": "MysteryCan_Firework",
        "light": "#ff6a26",
        "away": false
      }
    },
    "fire_drag_green": {
      "bag": {
        "name": "fire_drag_green",
        "label": "Fire Drag Green",
        "description": "A dragon of black scales that leaves a trail of green fire and smoke. Put it in the broom slot to fly it.",
        "icon": "fw://resources/broom-fire-drag/ui/icon-green.webp",
        "category": "Broom",
        "weight": 2,
        "maxStack": 1
      },
      "colour": "green",
      "model": "/Game/RiggedObjects/Props/FlyingBroom/MoonTrimmerBroom/SK_Bmdoyzabgrmuzahp.SK_Bmdoyzabgrmuzahp",
      "flight": [
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmdoyzabgr_Ribbon.VFX_NS_Bmdoyzabgr_Ribbon",
          "scale": 1,
          "at": {
            "x": -105,
            "y": 0,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmdoyzabgr_Bits.VFX_NS_Bmdoyzabgr_Bits",
          "scale": 1,
          "at": {
            "x": -105,
            "y": 0,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_BmdoyzabgrSmoke_Ribbon.VFX_NS_BmdoyzabgrSmoke_Ribbon",
          "scale": 1,
          "at": {
            "x": -105,
            "y": 0,
            "z": -5
          }
        }
      ],
      "turbo": [
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmdoyzabgr_Ribbon.VFX_NS_Bmdoyzabgr_Ribbon",
          "scale": 1.3,
          "at": {
            "x": -105,
            "y": 0,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmdoyzabgr_Ribbon.VFX_NS_Bmdoyzabgr_Ribbon",
          "scale": 0.5,
          "at": {
            "x": -75,
            "y": 48,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmdoyzabgr_Ribbon.VFX_NS_Bmdoyzabgr_Ribbon",
          "scale": 0.5,
          "at": {
            "x": -75,
            "y": -48,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmdoyzabgr_BitsFast.VFX_NS_Bmdoyzabgr_BitsFast",
          "scale": 1,
          "at": {
            "x": -105,
            "y": 0,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_BmdoyzabgrSmoke_Ribbon.VFX_NS_BmdoyzabgrSmoke_Ribbon",
          "scale": 1.4,
          "at": {
            "x": -105,
            "y": 0,
            "z": -1
          }
        }
      ],
      "pull": {
        "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmdoyzabgr_Pull.VFX_NS_Bmdoyzabgr_Pull",
        "scale": 1,
        "seconds": 1.7000000000000002,
        "sound": "MysteryCan_Firework",
        "light": "#1fe04a",
        "away": false
      }
    },
    "fire_drag_blue": {
      "bag": {
        "name": "fire_drag_blue",
        "label": "Fire Drag Blue",
        "description": "A dragon of black scales that leaves a trail of blue fire and smoke. Put it in the broom slot to fly it.",
        "icon": "fw://resources/broom-fire-drag/ui/icon-blue.webp",
        "category": "Broom",
        "weight": 2,
        "maxStack": 1
      },
      "colour": "blue",
      "model": "/Game/RiggedObjects/Props/FlyingBroom/MoonTrimmerBroom/SK_Bmrmbjjyovlnneah.SK_Bmrmbjjyovlnneah",
      "flight": [
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmrmbjjyov_Ribbon.VFX_NS_Bmrmbjjyov_Ribbon",
          "scale": 1,
          "at": {
            "x": -105,
            "y": 0,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmrmbjjyov_Bits.VFX_NS_Bmrmbjjyov_Bits",
          "scale": 1,
          "at": {
            "x": -105,
            "y": 0,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_BmrmbjjyovSmoke_Ribbon.VFX_NS_BmrmbjjyovSmoke_Ribbon",
          "scale": 1,
          "at": {
            "x": -105,
            "y": 0,
            "z": -5
          }
        }
      ],
      "turbo": [
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmrmbjjyov_Ribbon.VFX_NS_Bmrmbjjyov_Ribbon",
          "scale": 1.3,
          "at": {
            "x": -105,
            "y": 0,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmrmbjjyov_Ribbon.VFX_NS_Bmrmbjjyov_Ribbon",
          "scale": 0.5,
          "at": {
            "x": -75,
            "y": 48,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmrmbjjyov_Ribbon.VFX_NS_Bmrmbjjyov_Ribbon",
          "scale": 0.5,
          "at": {
            "x": -75,
            "y": -48,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmrmbjjyov_BitsFast.VFX_NS_Bmrmbjjyov_BitsFast",
          "scale": 1,
          "at": {
            "x": -105,
            "y": 0,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_BmrmbjjyovSmoke_Ribbon.VFX_NS_BmrmbjjyovSmoke_Ribbon",
          "scale": 1.4,
          "at": {
            "x": -105,
            "y": 0,
            "z": -1
          }
        }
      ],
      "pull": {
        "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmrmbjjyov_Pull.VFX_NS_Bmrmbjjyov_Pull",
        "scale": 1,
        "seconds": 1.7000000000000002,
        "sound": "MysteryCan_Firework",
        "light": "#2a6cff",
        "away": false
      }
    },
    "fire_drag_gold": {
      "bag": {
        "name": "fire_drag_gold",
        "label": "Fire Drag Gold",
        "description": "A dragon of black scales that leaves a trail of gold fire and smoke. Put it in the broom slot to fly it.",
        "icon": "fw://resources/broom-fire-drag/ui/icon-gold.webp",
        "category": "Broom",
        "weight": 2,
        "maxStack": 1
      },
      "colour": "gold",
      "model": "/Game/RiggedObjects/Props/FlyingBroom/MoonTrimmerBroom/SK_Bmvzlygsrtcwnzox.SK_Bmvzlygsrtcwnzox",
      "flight": [
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmvzlygsrt_Ribbon.VFX_NS_Bmvzlygsrt_Ribbon",
          "scale": 1,
          "at": {
            "x": -105,
            "y": 0,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmvzlygsrt_Bits.VFX_NS_Bmvzlygsrt_Bits",
          "scale": 1,
          "at": {
            "x": -105,
            "y": 0,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_BmvzlygsrtSmoke_Ribbon.VFX_NS_BmvzlygsrtSmoke_Ribbon",
          "scale": 1,
          "at": {
            "x": -105,
            "y": 0,
            "z": -5
          }
        }
      ],
      "turbo": [
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmvzlygsrt_Ribbon.VFX_NS_Bmvzlygsrt_Ribbon",
          "scale": 1.3,
          "at": {
            "x": -105,
            "y": 0,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmvzlygsrt_Ribbon.VFX_NS_Bmvzlygsrt_Ribbon",
          "scale": 0.5,
          "at": {
            "x": -75,
            "y": 48,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmvzlygsrt_Ribbon.VFX_NS_Bmvzlygsrt_Ribbon",
          "scale": 0.5,
          "at": {
            "x": -75,
            "y": -48,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmvzlygsrt_BitsFast.VFX_NS_Bmvzlygsrt_BitsFast",
          "scale": 1,
          "at": {
            "x": -105,
            "y": 0,
            "z": -15
          }
        },
        {
          "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_BmvzlygsrtSmoke_Ribbon.VFX_NS_BmvzlygsrtSmoke_Ribbon",
          "scale": 1.4,
          "at": {
            "x": -105,
            "y": 0,
            "z": -1
          }
        }
      ],
      "pull": {
        "path": "/Game/VFX/Mechanics/Broom/Trail/BroomMaker/VFX_NS_Bmvzlygsrt_Pull.VFX_NS_Bmvzlygsrt_Pull",
        "scale": 1,
        "seconds": 1.7000000000000002,
        "sound": "MysteryCan_Firework",
        "light": "#ffc21a",
        "away": false
      }
    }
  }
};
