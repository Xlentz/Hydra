(function(root){
"use strict";
// GENERIERT aus levels/*.json durch tools/build.cjs – nicht von Hand bearbeiten.
const levels = [
  {
    "id": 1,
    "title": "Der erste Impuls",
    "sector": "Grundlagen",
    "difficulty": "Einfach",
    "inventory": {
      "straight": 3
    },
    "cols": 5,
    "rows": 5,
    "description": "Leite den cyanfarbenen Fluss geradeaus zur passenden Senke.",
    "sources": [
      {
        "x": 0,
        "y": 2,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 4,
        "y": 2,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3
      }
    ],
    "walls": [],
    "par": 3,
    "xp": 100,
    "hints": [
      "Die Quelle zeigt mit ihrem Pfeil nach rechts. Der Fluss bewegt sich von links nach rechts.",
      "Zwischen Quelle und Senke liegen genau drei freie Felder.",
      "Setze auf alle drei Felder ein gerades Rohr in waagerechter Ausrichtung."
    ],
    "solution": [
      {
        "x": 1,
        "y": 2,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 2,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 2,
        "type": "straight",
        "rotation": 0
      }
    ]
  },
  {
    "id": 2,
    "title": "Die erste Kurve",
    "sector": "Grundlagen",
    "difficulty": "Einfach",
    "inventory": {
      "straight": 3,
      "elbow": 2
    },
    "cols": 5,
    "rows": 5,
    "description": "Führe den Fluss nach rechts und anschließend nach unten.",
    "sources": [
      {
        "x": 0,
        "y": 1,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 4,
        "y": 3,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3
      }
    ],
    "walls": [
      {
        "x": 1,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 3,
        "y": 4
      }
    ],
    "par": 5,
    "xp": 130,
    "hints": [
      "Der Startpfeil zeigt nach rechts. Die Senke liegt zwei Reihen tiefer.",
      "Nach dem ersten geraden Rohr biegst du nach Süden ab. Nach einem senkrechten Rohr biegst du wieder nach Osten.",
      "Setze den ersten Bogen auf das zweite Feld hinter der Quelle (Fluss nach unten) und den zweiten Bogen zwei Felder tiefer (Fluss nach rechts)."
    ],
    "solution": [
      {
        "x": 1,
        "y": 1,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 1,
        "type": "elbow",
        "rotation": 2
      },
      {
        "x": 2,
        "y": 2,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 2,
        "y": 3,
        "type": "elbow",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 3,
        "type": "straight",
        "rotation": 0
      }
    ]
  },
  {
    "id": 3,
    "title": "Der Umweg",
    "sector": "Grundlagen",
    "difficulty": "Mittel",
    "inventory": {
      "straight": 4,
      "elbow": 4
    },
    "cols": 6,
    "rows": 6,
    "description": "Umschiffe die Sperre und erreiche die Senke von links.",
    "sources": [
      {
        "x": 0,
        "y": 2,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 5,
        "y": 2,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3
      }
    ],
    "walls": [
      {
        "x": 3,
        "y": 1
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 3,
        "y": 3
      }
    ],
    "par": 8,
    "xp": 170,
    "hints": [
      "Die Sperre blockiert den direkten Weg in der Mitte.",
      "Führe den Fluss zunächst nach rechts, dann nach oben oder unten um die Sperre herum und anschließend wieder zur Senke.",
      "Du brauchst vier gerade Rohre und vier Bögen. Die Umleitung funktioniert oben (Zeile ganz oben) und unten herum."
    ],
    "solution": [
      {
        "x": 1,
        "y": 2,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 2,
        "type": "elbow",
        "rotation": 3
      },
      {
        "x": 2,
        "y": 1,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 2,
        "y": 0,
        "type": "elbow",
        "rotation": 1
      },
      {
        "x": 3,
        "y": 0,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 0,
        "type": "elbow",
        "rotation": 2
      },
      {
        "x": 4,
        "y": 1,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 4,
        "y": 2,
        "type": "elbow",
        "rotation": 0
      }
    ]
  },
  {
    "id": 4,
    "title": "Zwei Energiekanäle",
    "sector": "Doppelströme",
    "difficulty": "Mittel",
    "inventory": {
      "straight": 8
    },
    "cols": 6,
    "rows": 6,
    "description": "Verbinde beide Quellen, ohne die Energiekanäle zu vermischen.",
    "sources": [
      {
        "x": 0,
        "y": 1,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      },
      {
        "x": 0,
        "y": 4,
        "id": "B",
        "color": "#b28aff",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 5,
        "y": 1,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3
      },
      {
        "x": 5,
        "y": 4,
        "id": "B",
        "color": "#b28aff",
        "entry": 3
      }
    ],
    "walls": [
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 3,
        "y": 3
      }
    ],
    "par": 8,
    "xp": 220,
    "hints": [
      "Cyan gehört zu A, Violett gehört zu B. Die Kennungen stehen direkt an Quelle und Senke.",
      "Beide Kanäle verlaufen in getrennten Reihen. Kein Rohr darf von beiden Farben gemeinsam genutzt werden.",
      "Verbinde die obere Reihe für A und die untere Reihe für B jeweils mit vier waagerechten Rohren."
    ],
    "solution": [
      {
        "x": 1,
        "y": 1,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 1,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 1,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 1,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 1,
        "y": 4,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 4,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 4,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 4,
        "type": "straight",
        "rotation": 0
      }
    ]
  },
  {
    "id": 5,
    "title": "Die große Umleitung",
    "sector": "Doppelströme",
    "difficulty": "Schwer",
    "inventory": {
      "straight": 8,
      "elbow": 4
    },
    "cols": 6,
    "rows": 6,
    "description": "Führe den cyanfarbenen Kanal um die Sperren. Violett nimmt den direkten unteren Weg.",
    "sources": [
      {
        "x": 0,
        "y": 0,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      },
      {
        "x": 0,
        "y": 5,
        "id": "B",
        "color": "#b28aff",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 5,
        "y": 4,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3
      },
      {
        "x": 5,
        "y": 5,
        "id": "B",
        "color": "#b28aff",
        "entry": 3
      }
    ],
    "walls": [
      {
        "x": 1,
        "y": 2
      },
      {
        "x": 3,
        "y": 1
      },
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 5,
        "y": 2
      }
    ],
    "par": 12,
    "xp": 280,
    "hints": [
      "A startet oben links und muss bis zur vorletzten Zeile nach unten geführt werden. B verläuft unten geradeaus.",
      "Der cyanfarbene Weg: nach rechts, nach unten, wieder nach rechts, erneut nach unten und dann zum Ziel.",
      "A benötigt vier Bögen und vier gerade Rohre. B benötigt vier gerade Rohre."
    ],
    "solution": [
      {
        "x": 1,
        "y": 0,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 0,
        "type": "elbow",
        "rotation": 2
      },
      {
        "x": 2,
        "y": 1,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 2,
        "y": 2,
        "type": "elbow",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 2,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 2,
        "type": "elbow",
        "rotation": 2
      },
      {
        "x": 4,
        "y": 3,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 4,
        "y": 4,
        "type": "elbow",
        "rotation": 0
      },
      {
        "x": 1,
        "y": 5,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 5,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 5,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 5,
        "type": "straight",
        "rotation": 0
      }
    ]
  },
  {
    "id": 6,
    "title": "Das getrennte System",
    "sector": "Doppelströme",
    "difficulty": "Schwer",
    "inventory": {
      "straight": 8,
      "elbow": 2
    },
    "cols": 6,
    "rows": 6,
    "description": "Zwei verschieden lange Wege müssen gleichzeitig funktionieren.",
    "sources": [
      {
        "x": 0,
        "y": 0,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      },
      {
        "x": 0,
        "y": 5,
        "id": "B",
        "color": "#b28aff",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 5,
        "y": 0,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3
      },
      {
        "x": 5,
        "y": 3,
        "id": "B",
        "color": "#b28aff",
        "entry": 3
      }
    ],
    "walls": [
      {
        "x": 2,
        "y": 1
      },
      {
        "x": 3,
        "y": 1
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 4,
        "y": 1
      }
    ],
    "par": 10,
    "xp": 320,
    "hints": [
      "A bleibt oben auf einer geraden Strecke. B muss nach rechts, nach oben und wieder nach rechts.",
      "Die violette Route läuft erst nach rechts, steigt dann zwei Reihen auf und läuft in der Reihe der Senke weiter nach rechts. Wo sie aufsteigt, ist frei wählbar.",
      "A: vier gerade Rohre. B: zwei Bögen und vier gerade Rohre."
    ],
    "solution": [
      {
        "x": 1,
        "y": 0,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 0,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 0,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 0,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 1,
        "y": 5,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 5,
        "type": "elbow",
        "rotation": 3
      },
      {
        "x": 2,
        "y": 4,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 2,
        "y": 3,
        "type": "elbow",
        "rotation": 1
      },
      {
        "x": 3,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 3,
        "type": "straight",
        "rotation": 0
      }
    ]
  },
  {
    "id": 7,
    "boardVersion": 2,
    "title": "Der enge Umweg",
    "sector": "Routenplanung",
    "difficulty": "Mittel",
    "inventory": {
      "straight": 4,
      "elbow": 2
    },
    "cols": 5,
    "rows": 5,
    "description": "Umgehe die versperrten Felder und leite den Energiefluss über den oberen Korridor zur Senke.",
    "sources": [
      {
        "x": 0,
        "y": 3,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 4,
        "y": 0,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3
      }
    ],
    "walls": [
      {
        "x": 1,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 1,
        "y": 4
      },
      {
        "x": 3,
        "y": 1
      }
    ],
    "par": 6,
    "xp": 380,
    "hints": [
      "Der direkte Weg nach Osten ist durch Hindernisse versperrt. Du musst zuerst nach Norden ausweichen.",
      "Der Weg führt vom Start nach Osten, dann nach Norden und oben wieder nach Osten.",
      "Nutze vier gerade Rohre und zwei Bögen. Jedes Rohr wird für den Umweg benötigt."
    ],
    "solution": [
      {
        "x": 1,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 3,
        "type": "elbow",
        "rotation": 3
      },
      {
        "x": 2,
        "y": 2,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 2,
        "y": 1,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 2,
        "y": 0,
        "type": "elbow",
        "rotation": 1
      },
      {
        "x": 3,
        "y": 0,
        "type": "straight",
        "rotation": 0
      }
    ]
  },
  {
    "id": 8,
    "boardVersion": 3,
    "title": "Die doppelte Weichenprobe",
    "sector": "Schaltlogik",
    "difficulty": "Schwer",
    "inventory": {
      "straight": 4,
      "switch": 1
    },
    "cols": 6,
    "rows": 5,
    "description": "Verbinde beide Abgänge der Weiche. Teste den Energiefluss zuerst nach Osten zu SA2 und danach nach Norden zu SA1. Die Mission ist erst erfüllt, wenn beide Schaltstellungen nacheinander erfolgreich waren.",
    "sources": [
      {
        "x": 0,
        "y": 2,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 2,
        "y": 0,
        "id": "A",
        "color": "#19e5ff",
        "entry": 2,
        "label": "SA1"
      },
      {
        "x": 5,
        "y": 2,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3,
        "label": "SA2"
      }
    ],
    "walls": [],
    "switchChallenge": {
      "cell": {
        "x": 2,
        "y": 2
      },
      "stages": [
        {
          "branch": 0,
          "label": "Osten",
          "target": {
            "x": 5,
            "y": 2
          },
          "sourceId": "A"
        },
        {
          "branch": 1,
          "label": "Norden",
          "target": {
            "x": 2,
            "y": 0
          },
          "sourceId": "A"
        }
      ]
    },
    "par": 5,
    "xp": 450,
    "hints": [
      "Die Quelle führt von links zur Weiche. Platziere die Weiche so, dass ihr Eingang nach Westen zeigt.",
      "Baue beide Abgänge vollständig: einen nach Osten zu SA2 und einen nach Norden zu SA1.",
      "Teste zuerst die Oststellung. Tippe danach die Weiche an, stelle auf Norden um und teste erneut. Beide Prüfungen sind erforderlich."
    ],
    "solution": [
      {
        "x": 1,
        "y": 2,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 2,
        "type": "switch",
        "rotation": 0,
        "branch": 0
      },
      {
        "x": 3,
        "y": 2,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 2,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 1,
        "type": "straight",
        "rotation": 1
      }
    ]
  },
  {
    "id": 9,
    "title": "Drei Farben, drei Ziele",
    "sector": "Mehrfachversorgung",
    "difficulty": "Einfach",
    "inventory": {
      "straight": 15
    },
    "cols": 7,
    "rows": 7,
    "description": "Verbinde jede der drei Quellen mit der Senke derselben Farbe. Jede Leitung bleibt in ihrer eigenen Reihe.",
    "sources": [
      {
        "x": 0,
        "y": 1,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      },
      {
        "x": 0,
        "y": 3,
        "id": "B",
        "color": "#b28aff",
        "out": 1
      },
      {
        "x": 0,
        "y": 5,
        "id": "C",
        "color": "#ffbd59",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 1,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3
      },
      {
        "x": 6,
        "y": 3,
        "id": "B",
        "color": "#b28aff",
        "entry": 3
      },
      {
        "x": 6,
        "y": 5,
        "id": "C",
        "color": "#ffbd59",
        "entry": 3
      }
    ],
    "walls": [],
    "par": 15,
    "xp": 480,
    "hints": [
      "Achte auf Farbe und Kennung: Jede Quelle hat genau ein passendes Ziel.",
      "Jede Leitung verläuft waagerecht in einer eigenen Reihe.",
      "Beginne direkt neben der Quelle und arbeite bis zur passenden Senke."
    ],
    "solution": [
      {
        "x": 1,
        "y": 1,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 1,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 1,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 1,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 5,
        "y": 1,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 1,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 5,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 1,
        "y": 5,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 5,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 5,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 5,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 5,
        "y": 5,
        "type": "straight",
        "rotation": 0
      }
    ]
  },
  {
    "id": 10,
    "title": "Ein Strom, zwei Ziele",
    "sector": "Verzweigung",
    "difficulty": "Mittel",
    "inventory": {
      "straight": 6,
      "splitter": 1
    },
    "cols": 7,
    "rows": 7,
    "description": "Ein einziger cyanfarbener Strom soll sich am Splitter gleichzeitig auf zwei Senken verteilen. Beide Abzweige müssen vollständig funktionieren.",
    "sources": [
      {
        "x": 0,
        "y": 3,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 3,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3,
        "label": "Ost"
      },
      {
        "x": 2,
        "y": 0,
        "id": "A",
        "color": "#19e5ff",
        "entry": 2,
        "label": "Nord"
      }
    ],
    "walls": [
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 1,
        "y": 1
      },
      {
        "x": 4,
        "y": 1
      }
    ],
    "par": 7,
    "xp": 520,
    "hints": [
      "Der Splitter braucht einen Eingang von Westen.",
      "Sein waagerechter Abgang führt nach Osten, der zweite nach Norden.",
      "Beide Abzweige müssen gleichzeitig eine passende Senke erreichen."
    ],
    "solution": [
      {
        "x": 1,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 3,
        "type": "splitter",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 5,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 2,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 2,
        "y": 1,
        "type": "straight",
        "rotation": 1
      }
    ]
  },
  {
    "id": 11,
    "title": "Der schmale Korridor",
    "sector": "Routenplanung",
    "difficulty": "Mittel",
    "inventory": {
      "straight": 5,
      "elbow": 2
    },
    "cols": 8,
    "rows": 6,
    "description": "Fädle den Fluss durch den schmalen Korridor zwischen den Sperren und leite ihn eine Reihe tiefer zur Senke.",
    "sources": [
      {
        "x": 0,
        "y": 2,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 7,
        "y": 3,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3
      }
    ],
    "walls": [
      {
        "x": 2,
        "y": 1
      },
      {
        "x": 2,
        "y": 3
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 5,
        "y": 2
      }
    ],
    "par": 7,
    "xp": 560,
    "hints": [
      "Direkt hinter der Quelle liegt ein schmaler Durchgang zwischen zwei Hindernissen. Dort läuft der Fluss geradeaus.",
      "Hinter dem Durchgang versperren Hindernisse den geraden Weg zur Senke. Weiche eine Reihe nach unten aus.",
      "Du brauchst fünf gerade Rohre und zwei Bögen: zwei Gerade durch den Durchgang, Bogen nach unten, Bogen nach rechts, dann drei Gerade bis zur Senke."
    ],
    "solution": [
      {
        "x": 1,
        "y": 2,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 2,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 2,
        "type": "elbow",
        "rotation": 2
      },
      {
        "x": 3,
        "y": 3,
        "type": "elbow",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 5,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 6,
        "y": 3,
        "type": "straight",
        "rotation": 0
      }
    ]
  },
  {
    "id": 12,
    "title": "Die versetzte Kurve",
    "sector": "Routenplanung",
    "difficulty": "Mittel",
    "inventory": {
      "straight": 5,
      "elbow": 4
    },
    "cols": 7,
    "rows": 7,
    "description": "Steige in Stufen von unten links nach oben rechts und umgehe dabei die drei Sperren.",
    "sources": [
      {
        "x": 0,
        "y": 5,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 1,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3
      }
    ],
    "walls": [
      {
        "x": 1,
        "y": 4
      },
      {
        "x": 3,
        "y": 5
      },
      {
        "x": 5,
        "y": 3
      }
    ],
    "par": 9,
    "xp": 600,
    "hints": [
      "Die Senke liegt vier Reihen höher und sechs Spalten weiter rechts. Der Weg ist eine Treppe nach oben rechts.",
      "Gerade Strecken werden durch Hindernisse unterbrochen. Steige deshalb stufenweise auf.",
      "Fünf gerade Rohre und vier Bögen: rechts, hoch, rechts, hoch, rechts. Es gibt mehrere gültige Lösungen."
    ],
    "solution": [
      {
        "x": 1,
        "y": 5,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 5,
        "type": "elbow",
        "rotation": 3
      },
      {
        "x": 2,
        "y": 4,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 2,
        "y": 3,
        "type": "elbow",
        "rotation": 1
      },
      {
        "x": 3,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 3,
        "type": "elbow",
        "rotation": 3
      },
      {
        "x": 4,
        "y": 2,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 4,
        "y": 1,
        "type": "elbow",
        "rotation": 1
      },
      {
        "x": 5,
        "y": 1,
        "type": "straight",
        "rotation": 0
      }
    ]
  },
  {
    "id": 13,
    "title": "Das blockierte Zentrum",
    "sector": "Routenplanung",
    "difficulty": "Mittel",
    "inventory": {
      "straight": 3,
      "elbow": 4
    },
    "cols": 7,
    "rows": 7,
    "description": "Das Zentrum ist blockiert. Führe den Fluss eine Reihe höher um die Sperre herum.",
    "sources": [
      {
        "x": 0,
        "y": 3,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 3,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3
      }
    ],
    "walls": [
      {
        "x": 2,
        "y": 3
      },
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 3,
        "y": 4
      }
    ],
    "par": 7,
    "xp": 640,
    "hints": [
      "Die Sperre blockiert die gesamte Mittelreihe. Das Inventar reicht nur für einen Umweg nach oben.",
      "Biege direkt hinter der Quelle nach oben, laufe eine Reihe höher nach rechts und komme erst hinter der Sperre wieder herunter.",
      "Vier Bögen und drei gerade Rohre: Bogen nach oben, Bogen nach rechts, drei Gerade, Bogen nach unten, Bogen nach rechts in die Senke."
    ],
    "solution": [
      {
        "x": 1,
        "y": 3,
        "type": "elbow",
        "rotation": 3
      },
      {
        "x": 1,
        "y": 2,
        "type": "elbow",
        "rotation": 1
      },
      {
        "x": 2,
        "y": 2,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 2,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 2,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 5,
        "y": 2,
        "type": "elbow",
        "rotation": 2
      },
      {
        "x": 5,
        "y": 3,
        "type": "elbow",
        "rotation": 0
      }
    ]
  },
  {
    "id": 14,
    "title": "Ungleiche Korridore",
    "sector": "Mehrfach-Routenplanung",
    "difficulty": "Schwer",
    "inventory": {
      "straight": 10,
      "elbow": 4
    },
    "cols": 8,
    "rows": 8,
    "description": "Versorge beide Senken gleichzeitig. Die obere Leitung muss zwei versetzte Sperren in einer S-Kurve umgehen; die untere Leitung nutzt den freien Direktkorridor.",
    "sources": [
      {
        "x": 0,
        "y": 1,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      },
      {
        "x": 0,
        "y": 6,
        "id": "B",
        "color": "#b28aff",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 7,
        "y": 1,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3
      },
      {
        "x": 7,
        "y": 6,
        "id": "B",
        "color": "#b28aff",
        "entry": 3
      }
    ],
    "walls": [
      {
        "x": 3,
        "y": 1
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 1,
        "y": 2
      },
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 5,
        "y": 5
      }
    ],
    "par": 14,
    "xp": 700,
    "hints": [
      "Die obere Route kann nicht durchgehend auf ihrer Startreihe bleiben.",
      "Weiche noch vor der ersten Sperre eine Reihe nach unten aus und kehre vor der nächsten Sperre in die Startreihe zurück.",
      "Die violette Leitung bleibt auf ihrer eigenen unteren Reihe."
    ],
    "solution": [
      {
        "x": 1,
        "y": 1,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 1,
        "type": "elbow",
        "rotation": 2
      },
      {
        "x": 2,
        "y": 2,
        "type": "elbow",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 2,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 2,
        "type": "elbow",
        "rotation": 3
      },
      {
        "x": 4,
        "y": 1,
        "type": "elbow",
        "rotation": 1
      },
      {
        "x": 5,
        "y": 1,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 6,
        "y": 1,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 1,
        "y": 6,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 6,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 6,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 6,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 5,
        "y": 6,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 6,
        "y": 6,
        "type": "straight",
        "rotation": 0
      }
    ]
  },
  {
    "id": 15,
    "title": "Die fehlende Reserve",
    "sector": "Routenplanung",
    "difficulty": "Schwer",
    "inventory": {
      "straight": 4,
      "elbow": 4
    },
    "cols": 7,
    "rows": 6,
    "description": "Überwinde die Sperrgruppe in der Mitte und leite den Fluss drei Reihen tiefer zur Senke.",
    "sources": [
      {
        "x": 0,
        "y": 1,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 4,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3
      }
    ],
    "walls": [
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 4,
        "y": 1
      },
      {
        "x": 4,
        "y": 2
      }
    ],
    "par": 8,
    "xp": 740,
    "hints": [
      "Die Senke liegt drei Reihen tiefer. Nach drei Feldern in der Startreihe blockiert ein Hindernis den geraden Weg.",
      "Steige in zwei Abschnitten ab: einmal um zwei Reihen, später um eine Reihe. Es gibt mehrere gültige Lösungen.",
      "Du nutzt vier gerade Rohre und vier Bögen. Jeder Bogen markiert einen Richtungswechsel."
    ],
    "solution": [
      {
        "x": 1,
        "y": 1,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 1,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 1,
        "type": "elbow",
        "rotation": 2
      },
      {
        "x": 3,
        "y": 2,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 3,
        "y": 3,
        "type": "elbow",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 5,
        "y": 3,
        "type": "elbow",
        "rotation": 2
      },
      {
        "x": 5,
        "y": 4,
        "type": "elbow",
        "rotation": 0
      }
    ]
  },
  {
    "id": 16,
    "title": "Der versetzte Ausgang",
    "sector": "Routenplanung",
    "difficulty": "Schwer",
    "inventory": {
      "straight": 5,
      "elbow": 6
    },
    "cols": 7,
    "rows": 7,
    "description": "Steige in Stufen quer durch das Feld von unten links nach oben rechts.",
    "sources": [
      {
        "x": 0,
        "y": 6,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 0,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3
      }
    ],
    "walls": [
      {
        "x": 1,
        "y": 5
      },
      {
        "x": 3,
        "y": 5
      },
      {
        "x": 5,
        "y": 3
      }
    ],
    "par": 11,
    "xp": 780,
    "hints": [
      "Die Senke liegt sechs Reihen höher und wird in der obersten Reihe von links erreicht.",
      "Der Weg ist eine Treppe aus Rechts- und Aufwärtsabschnitten. Hindernisse unten und in der Mitte zwingen zu Richtungswechseln.",
      "Du nutzt fünf gerade Rohre und sechs Bögen. Es gibt mehrere gültige Lösungen."
    ],
    "solution": [
      {
        "x": 1,
        "y": 6,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 6,
        "type": "elbow",
        "rotation": 3
      },
      {
        "x": 2,
        "y": 5,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 2,
        "y": 4,
        "type": "elbow",
        "rotation": 1
      },
      {
        "x": 3,
        "y": 4,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 4,
        "type": "elbow",
        "rotation": 3
      },
      {
        "x": 4,
        "y": 3,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 4,
        "y": 2,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 4,
        "y": 1,
        "type": "elbow",
        "rotation": 1
      },
      {
        "x": 5,
        "y": 1,
        "type": "elbow",
        "rotation": 3
      },
      {
        "x": 5,
        "y": 0,
        "type": "elbow",
        "rotation": 1
      }
    ]
  },
  {
    "id": 17,
    "title": "Der Zickzack-Weg",
    "sector": "Routenplanung",
    "difficulty": "Schwer",
    "inventory": {
      "straight": 6,
      "elbow": 6
    },
    "cols": 8,
    "rows": 7,
    "description": "Fädle den Fluss zickzack durch die Hindernisse bis ins untere rechte Eck. Die Senke wird von rechts erreicht.",
    "sources": [
      {
        "x": 1,
        "y": 0,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 6,
        "id": "A",
        "color": "#19e5ff",
        "entry": 1
      }
    ],
    "walls": [
      {
        "x": 6,
        "y": 5
      },
      {
        "x": 7,
        "y": 3
      },
      {
        "x": 4,
        "y": 1
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 3,
        "y": 1
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 4,
        "y": 5
      }
    ],
    "par": 12,
    "xp": 820,
    "hints": [
      "Die Senke nimmt den Fluss von rechts auf. Er muss also über die letzte Spalte in das untere rechte Eck gelangen.",
      "Die Hindernisse bilden einen Zickzack. Du kannst früh nach unten abbiegen oder zuerst in der obersten Reihe weiterlaufen – beide Wege münden in dasselbe Endstück.",
      "Du nutzt sechs gerade Rohre und sechs Bögen. Das Endstück besteht aus einem Zickzack aus drei Bögen, führt über die rechte Spalte nach unten, und der letzte Bogen lenkt nach links in die Senke."
    ],
    "solution": [
      {
        "x": 2,
        "y": 0,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 0,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 0,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 5,
        "y": 0,
        "type": "elbow",
        "rotation": 2
      },
      {
        "x": 5,
        "y": 1,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 5,
        "y": 2,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 5,
        "y": 3,
        "type": "elbow",
        "rotation": 0
      },
      {
        "x": 6,
        "y": 3,
        "type": "elbow",
        "rotation": 2
      },
      {
        "x": 6,
        "y": 4,
        "type": "elbow",
        "rotation": 0
      },
      {
        "x": 7,
        "y": 4,
        "type": "elbow",
        "rotation": 2
      },
      {
        "x": 7,
        "y": 5,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 7,
        "y": 6,
        "type": "elbow",
        "rotation": 3
      }
    ],
    "boardVersion": 1
  },
  {
    "id": 18,
    "title": "Sprung über die Sperrzone",
    "sector": "Raumversetzung",
    "difficulty": "Mittel",
    "inventory": {
      "straight": 5,
      "elbow": 2
    },
    "cols": 8,
    "rows": 6,
    "description": "Eine durchgehende Sperrwand trennt Quelle und Senke. Ein fest eingebautes Portalpaar überbrückt sie – aber nur, wenn du es aus der richtigen Richtung betrittst.",
    "sources": [
      {
        "x": 0,
        "y": 5,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 7,
        "y": 1,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3
      }
    ],
    "walls": [
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 3,
        "y": 1
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 3,
        "y": 5
      }
    ],
    "par": 7,
    "xp": 880,
    "hints": [
      "Die Sperrwand trennt Quelle und Senke vollständig. Nur das fest eingebaute Portalpaar verbindet beide Seiten.",
      "Der Strom verlässt das zweite Portal in derselben Richtung, in der er das erste betreten hat. Überlege zuerst, in welche Richtung er hinter der Wand weiterlaufen muss.",
      "Führe die Leitung von unten in das linke Portal. Hinter der Wand steigt sie drei Felder auf und biegt dann nach rechts in die Senke ab."
    ],
    "solution": [
      {
        "x": 1,
        "y": 5,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 5,
        "type": "elbow",
        "rotation": 3
      },
      {
        "x": 2,
        "y": 4,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 6,
        "y": 4,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 6,
        "y": 3,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 6,
        "y": 2,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 6,
        "y": 1,
        "type": "elbow",
        "rotation": 1
      }
    ],
    "boardVersion": 2,
    "fixedPortals": [
      {
        "x": 2,
        "y": 3,
        "pairId": "P-1"
      },
      {
        "x": 6,
        "y": 5,
        "pairId": "P-1"
      }
    ]
  },
  {
    "id": 19,
    "title": "Zwei Portale, zwei Ströme",
    "sector": "Portalnetzwerk",
    "difficulty": "Schwer",
    "inventory": {
      "straight": 6,
      "elbow": 4
    },
    "cols": 9,
    "rows": 7,
    "description": "Zwei Leitungen, zwei fest eingebaute Portalpaare. Finde heraus, welche Farbe welches Portal nutzt und aus welcher Richtung sie es betreten muss.",
    "sources": [
      {
        "x": 0,
        "y": 1,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      },
      {
        "x": 0,
        "y": 5,
        "id": "B",
        "color": "#b28aff",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 8,
        "y": 0,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3,
        "label": "Cyan"
      },
      {
        "x": 8,
        "y": 5,
        "id": "B",
        "color": "#b28aff",
        "entry": 3,
        "label": "Vio"
      }
    ],
    "walls": [
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 6,
        "y": 3
      },
      {
        "x": 2,
        "y": 3
      },
      {
        "x": 1,
        "y": 3
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 3,
        "y": 2
      }
    ],
    "par": 10,
    "xp": 930,
    "hints": [
      "Die Portale sind fest eingebaut. Tritt der Fluss in ein Portal ein, kommt er am Portal mit derselben Nummer heraus und läuft in derselben Richtung weiter.",
      "Die cyanfarbene Leitung muss Portal 2 von unten betreten, damit sie am Gegenstück nach oben austritt.",
      "Die violette Leitung nutzt Portal 1 und führt nach dem Austritt mit zwei Bögen zwei Reihen tiefer zur Senke. Insgesamt brauchst du sechs gerade Rohre und vier Bögen."
    ],
    "solution": [
      {
        "x": 1,
        "y": 1,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 1,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 1,
        "type": "elbow",
        "rotation": 3
      },
      {
        "x": 7,
        "y": 0,
        "type": "elbow",
        "rotation": 1
      },
      {
        "x": 1,
        "y": 5,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 5,
        "y": 3,
        "type": "elbow",
        "rotation": 2
      },
      {
        "x": 5,
        "y": 4,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 5,
        "y": 5,
        "type": "elbow",
        "rotation": 0
      },
      {
        "x": 6,
        "y": 5,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 7,
        "y": 5,
        "type": "straight",
        "rotation": 0
      }
    ],
    "boardVersion": 2,
    "fixedPortals": [
      {
        "x": 4,
        "y": 3,
        "pairId": "P-1"
      },
      {
        "x": 2,
        "y": 5,
        "pairId": "P-1"
      },
      {
        "x": 3,
        "y": 0,
        "pairId": "P-2"
      },
      {
        "x": 7,
        "y": 1,
        "pairId": "P-2"
      }
    ]
  },
  {
    "id": 20,
    "title": "Die doppelte Schaltmission",
    "sector": "Schaltlogik",
    "difficulty": "Experte",
    "inventory": {
      "straight": 12,
      "elbow": 1,
      "switch": 1
    },
    "cols": 9,
    "rows": 7,
    "description": "Die cyanfarbene Leitung muss in zwei Schaltstellungen nacheinander zwei unterschiedliche Senken erreichen. Gleichzeitig bleibt die violette Direktleitung in beiden Prüfungen aktiv.",
    "sources": [
      {
        "x": 0,
        "y": 3,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      },
      {
        "x": 0,
        "y": 6,
        "id": "B",
        "color": "#b28aff",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 5,
        "y": 3,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3,
        "label": "Ost"
      },
      {
        "x": 6,
        "y": 1,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3,
        "label": "Nord"
      },
      {
        "x": 8,
        "y": 6,
        "id": "B",
        "color": "#b28aff",
        "entry": 3
      }
    ],
    "walls": [
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 6,
        "y": 2
      }
    ],
    "par": 14,
    "xp": 1000,
    "boardVersion": 1,
    "hints": [
      "Beide Leitungen müssen in jeder Prüfphase funktionieren. Die Geraden sind knapp bemessen – ein Umweg ist nicht drin.",
      "Die Weiche gehört in die cyanfarbene Leitung und wird von Westen gespeist. Ihr Ostabgang führt direkt zur Senke Ost, ihr Nordabgang über einen Bogen zur Senke Nord.",
      "Prüfe zuerst den Ostabgang, stelle die Weiche danach auf Norden und starte die zweite Prüfung."
    ],
    "solution": [
      {
        "x": 1,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 3,
        "type": "switch",
        "rotation": 0,
        "branch": 0
      },
      {
        "x": 4,
        "y": 2,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 4,
        "y": 1,
        "type": "elbow",
        "rotation": 1
      },
      {
        "x": 5,
        "y": 1,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 1,
        "y": 6,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 6,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 6,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 6,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 5,
        "y": 6,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 6,
        "y": 6,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 7,
        "y": 6,
        "type": "straight",
        "rotation": 0
      }
    ],
    "switchChallenge": {
      "cell": {
        "x": 4,
        "y": 3
      },
      "stages": [
        {
          "branch": 0,
          "label": "Osten",
          "target": {
            "x": 5,
            "y": 3
          },
          "sourceId": "A"
        },
        {
          "branch": 1,
          "label": "Norden",
          "target": {
            "x": 6,
            "y": 1
          },
          "sourceId": "A"
        }
      ]
    }
  },
  {
    "id": 21,
    "title": "Verteilung am Rand",
    "sector": "Verteilernetz",
    "difficulty": "Mittel",
    "inventory": {
      "straight": 9,
      "elbow": 4,
      "splitter": 1
    },
    "cols": 6,
    "rows": 6,
    "description": "Ein cyanfarbener Strom soll zwei Senken gleichzeitig versorgen. Der Weg zum Splitter führt außen um die Sperrzone herum.",
    "sources": [
      {
        "x": 0,
        "y": 0,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 0,
        "y": 3,
        "id": "A",
        "color": "#19e5ff",
        "entry": 1
      },
      {
        "x": 5,
        "y": 5,
        "id": "A",
        "color": "#19e5ff",
        "entry": 0
      }
    ],
    "walls": [
      {
        "x": 2,
        "y": 1
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 1,
        "y": 4
      },
      {
        "x": 3,
        "y": 1
      },
      {
        "x": 1,
        "y": 1
      }
    ],
    "par": 14,
    "xp": 1040,
    "hints": [
      "Der Splitter teilt den Strom: Ein Abgang läuft geradeaus weiter, der andere zweigt – in Flussrichtung gesehen – nach links ab.",
      "Führe die Leitung am Rand entlang und lass sie von der Seite in den Splitter laufen.",
      "Der Strom fließt nach Westen in den Splitter: Geradeaus erreicht er die linke Senke, der Linksabzweig führt nach Süden zur unteren Senke."
    ],
    "solution": [
      {
        "x": 1,
        "y": 0,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 0,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 0,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 0,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 5,
        "y": 0,
        "type": "elbow",
        "rotation": 2
      },
      {
        "x": 5,
        "y": 1,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 5,
        "y": 2,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 5,
        "y": 3,
        "type": "elbow",
        "rotation": 3
      },
      {
        "x": 4,
        "y": 3,
        "type": "splitter",
        "rotation": 2
      },
      {
        "x": 3,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 1,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 4,
        "type": "elbow",
        "rotation": 0
      },
      {
        "x": 5,
        "y": 4,
        "type": "elbow",
        "rotation": 2
      }
    ]
  },
  {
    "id": 22,
    "title": "Der Umweg nach Westen",
    "sector": "Verteilernetz",
    "difficulty": "Mittel",
    "inventory": {
      "straight": 6,
      "splitter": 1,
      "elbow": 5
    },
    "cols": 7,
    "rows": 5,
    "description": "Der Strom kommt von oben und muss je eine Senke links und rechts erreichen. Der Splitter zweigt nur zu einer Seite ab – die andere braucht einen Umweg.",
    "sources": [
      {
        "x": 4,
        "y": 0,
        "id": "A",
        "color": "#19e5ff",
        "out": 2
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 1,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3
      },
      {
        "x": 0,
        "y": 1,
        "id": "A",
        "color": "#19e5ff",
        "entry": 1
      }
    ],
    "walls": [
      {
        "x": 3,
        "y": 1
      },
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 5,
        "y": 3
      },
      {
        "x": 2,
        "y": 3
      }
    ],
    "par": 12,
    "xp": 1080,
    "hints": [
      "In Flussrichtung gesehen zweigt der Splitter immer nach links ab.",
      "Fließt der Strom nach Süden in den Splitter, zeigt der Abzweig nach Osten – zur rechten Senke.",
      "Der gerade Abgang läuft unter der Sperrzone hindurch und steigt auf der linken Seite wieder zur Senke auf."
    ],
    "solution": [
      {
        "x": 4,
        "y": 1,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 4,
        "y": 2,
        "type": "splitter",
        "rotation": 1
      },
      {
        "x": 4,
        "y": 3,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 4,
        "y": 4,
        "type": "elbow",
        "rotation": 3
      },
      {
        "x": 3,
        "y": 4,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 4,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 1,
        "y": 4,
        "type": "elbow",
        "rotation": 0
      },
      {
        "x": 1,
        "y": 3,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 1,
        "y": 2,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 1,
        "y": 1,
        "type": "elbow",
        "rotation": 2
      },
      {
        "x": 5,
        "y": 2,
        "type": "elbow",
        "rotation": 3
      },
      {
        "x": 5,
        "y": 1,
        "type": "elbow",
        "rotation": 1
      }
    ]
  },
  {
    "id": 23,
    "title": "Zwei Netze, ein Splitter",
    "sector": "Verteilernetz",
    "difficulty": "Schwer",
    "inventory": {
      "straight": 10,
      "elbow": 4,
      "splitter": 1
    },
    "cols": 7,
    "rows": 7,
    "description": "Cyan muss zwei Senken im Osten erreichen, Violett eine Senke im Westen. Die beiden Leitungen dürfen sich kein Rohr teilen.",
    "sources": [
      {
        "x": 0,
        "y": 0,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      },
      {
        "x": 4,
        "y": 6,
        "id": "B",
        "color": "#b28aff",
        "out": 0
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 2,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3
      },
      {
        "x": 6,
        "y": 0,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3
      },
      {
        "x": 0,
        "y": 4,
        "id": "B",
        "color": "#b28aff",
        "entry": 1
      }
    ],
    "walls": [
      {
        "x": 1,
        "y": 2
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 5,
        "y": 1
      }
    ],
    "par": 15,
    "xp": 1130,
    "hints": [
      "Die violette Leitung kommt mit einem einzigen Bogen aus – halte ihr den Weg frei.",
      "Cyan weicht einmal nach Süden aus und erreicht den Splitter von Westen.",
      "Der gerade Abgang des Splitters führt direkt zur unteren cyanfarbenen Senke, der Abzweig nach Norden und über einen Bogen zur oberen."
    ],
    "solution": [
      {
        "x": 1,
        "y": 0,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 0,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 0,
        "type": "elbow",
        "rotation": 2
      },
      {
        "x": 3,
        "y": 1,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 3,
        "y": 2,
        "type": "elbow",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 2,
        "type": "splitter",
        "rotation": 0
      },
      {
        "x": 5,
        "y": 2,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 1,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 4,
        "y": 0,
        "type": "elbow",
        "rotation": 1
      },
      {
        "x": 5,
        "y": 0,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 5,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 4,
        "y": 4,
        "type": "elbow",
        "rotation": 2
      },
      {
        "x": 3,
        "y": 4,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 4,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 1,
        "y": 4,
        "type": "straight",
        "rotation": 0
      }
    ]
  },
  {
    "id": 24,
    "title": "Doppelte Verteilung",
    "sector": "Verteilernetz",
    "difficulty": "Schwer",
    "inventory": {
      "straight": 8,
      "elbow": 5,
      "splitter": 2
    },
    "cols": 7,
    "rows": 6,
    "description": "Ein Strom, drei Senken: Zwei Splitter müssen hintereinander arbeiten, damit jede Senke versorgt wird.",
    "sources": [
      {
        "x": 0,
        "y": 0,
        "id": "A",
        "color": "#19e5ff",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 5,
        "id": "A",
        "color": "#19e5ff",
        "entry": 0
      },
      {
        "x": 0,
        "y": 5,
        "id": "A",
        "color": "#19e5ff",
        "entry": 0
      },
      {
        "x": 6,
        "y": 1,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3
      }
    ],
    "walls": [
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 1,
        "y": 1
      },
      {
        "x": 1,
        "y": 2
      },
      {
        "x": 1,
        "y": 4
      }
    ],
    "par": 15,
    "xp": 1180,
    "hints": [
      "Jeder Splitter verteilt auf genau zwei Wege – für drei Senken braucht es eine Kette aus zwei Splittern.",
      "Die Leitung knickt nach Süden ab und trifft dann auf den ersten Splitter. Sein Abzweig führt nach Osten zum zweiten Splitter.",
      "Der zweite Splitter versorgt die beiden Senken im Osten. Der gerade Abgang des ersten läuft um die Sperrzone herum zur Senke unten links."
    ],
    "solution": [
      {
        "x": 1,
        "y": 0,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 0,
        "type": "elbow",
        "rotation": 2
      },
      {
        "x": 2,
        "y": 1,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 2,
        "y": 2,
        "type": "splitter",
        "rotation": 1
      },
      {
        "x": 2,
        "y": 3,
        "type": "elbow",
        "rotation": 3
      },
      {
        "x": 1,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 0,
        "y": 3,
        "type": "elbow",
        "rotation": 1
      },
      {
        "x": 0,
        "y": 4,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 3,
        "y": 2,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 2,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 5,
        "y": 2,
        "type": "splitter",
        "rotation": 0
      },
      {
        "x": 6,
        "y": 2,
        "type": "elbow",
        "rotation": 2
      },
      {
        "x": 6,
        "y": 3,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 6,
        "y": 4,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 5,
        "y": 1,
        "type": "elbow",
        "rotation": 1
      }
    ]
  },
  {
    "id": 25,
    "title": "Die doppelte Schleife",
    "sector": "Verteilernetz",
    "difficulty": "Experte",
    "inventory": {
      "straight": 12,
      "splitter": 1,
      "elbow": 6
    },
    "cols": 7,
    "rows": 7,
    "description": "Beide cyanfarbenen Senken liegen in der obersten Reihe nahe der Quelle – und doch erreicht sie der Strom nur über Schleifen. Violett durchquert das Feld von Westen nach Süden.",
    "sources": [
      {
        "x": 6,
        "y": 1,
        "id": "A",
        "color": "#19e5ff",
        "out": 3
      },
      {
        "x": 0,
        "y": 3,
        "id": "B",
        "color": "#b28aff",
        "out": 1
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 0,
        "id": "A",
        "color": "#19e5ff",
        "entry": 3
      },
      {
        "x": 0,
        "y": 0,
        "id": "A",
        "color": "#19e5ff",
        "entry": 1
      },
      {
        "x": 4,
        "y": 6,
        "id": "B",
        "color": "#b28aff",
        "entry": 0
      }
    ],
    "walls": [
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 2,
        "y": 5
      },
      {
        "x": 1,
        "y": 5
      }
    ],
    "par": 19,
    "xp": 1250,
    "hints": [
      "Violett braucht nur einen Bogen. Setze diese Leitung zuerst, dann siehst du, wie viel Platz Cyan bleibt.",
      "Cyan läuft von Osten in den Splitter. Beide Abgänge führen in einem Bogen zurück nach oben.",
      "Der gerade Abgang biegt sofort nach Norden und läuft oben zurück nach Osten; der Abzweig nach Süden führt unten herum zur Senke oben links."
    ],
    "solution": [
      {
        "x": 5,
        "y": 1,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 1,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 1,
        "type": "splitter",
        "rotation": 2
      },
      {
        "x": 2,
        "y": 1,
        "type": "elbow",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 0,
        "type": "elbow",
        "rotation": 1
      },
      {
        "x": 3,
        "y": 0,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 0,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 5,
        "y": 0,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 2,
        "type": "elbow",
        "rotation": 3
      },
      {
        "x": 2,
        "y": 2,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 1,
        "y": 2,
        "type": "elbow",
        "rotation": 0
      },
      {
        "x": 1,
        "y": 1,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 1,
        "y": 0,
        "type": "elbow",
        "rotation": 2
      },
      {
        "x": 1,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 2,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 3,
        "y": 3,
        "type": "straight",
        "rotation": 0
      },
      {
        "x": 4,
        "y": 3,
        "type": "elbow",
        "rotation": 2
      },
      {
        "x": 4,
        "y": 4,
        "type": "straight",
        "rotation": 1
      },
      {
        "x": 4,
        "y": 5,
        "type": "straight",
        "rotation": 1
      }
    ]
  }
];
root.HydraLevels = Object.freeze(levels);
root.HydraChapters = Object.freeze([{"chapter":1,"title":"Grundlagen","from":1,"to":8},{"chapter":2,"title":"Mechaniken","from":9,"to":20},{"chapter":3,"title":"Verzweigungen","from":21,"to":25}]);
})(typeof window !== "undefined" ? window : globalThis);
