/* XbotGo UniLink mock — static seeds.
   GAME addresses: /game/<code>/ · TEAM addresses: /team/<teamID>/ · PLAYER addresses: /player/<playerID>/
   Everything here is local demo data. No contacts, payments or entitlements live in the URL. */

(function () {
  "use strict";

  const p = (name, number, position, checkedIn, playerId) => ({
    name,
    number,
    position,
    checkedIn: Boolean(checkedIn),
    playerId: playerId || null
  });

  const falcons12 = [
    p("Leo", "10", "CM", false, "player-leo"),
    p("Ryan", "7", "ST", false, "player-ryan"),
    p("Noah", "11", "LW", false, "player-noah"),
    p("Aiden", "1", "GK", false),
    p("Ben", "4", "DEF", false),
    p("Caleb", "5", "DEF", false),
    p("Diego", "8", "MID", false),
    p("Eli", "2", "DEF", false),
    p("Finn", "6", "MID", false),
    p("Gus", "3", "DEF", false),
    p("Hugo", "9", "FWD", false),
    p("Ivan", "12", "FWD", false)
  ];

  const lionsRoster = [
    p("Mason", "1", "GK", false, "player-mason"),
    p("Jude", "4", "DEF", false),
    p("Owen", "5", "DEF", false),
    p("Rory", "8", "MID", false),
    p("Theo", "10", "FWD", false),
    p("Victor", "11", "LW", false),
    p("Wes", "7", "ST", false),
    p("Yusuf", "6", "MID", false)
  ];

  const falconsU14Roster = [
    p("Elliot", "9", "ST", false),
    p("Jonah", "4", "DEF", false),
    p("Kai", "8", "MID", false),
    p("Milo", "1", "GK", false),
    p("Remy", "7", "FWD", false)
  ];

  const TRIAL = "b4e7a2c9";

  const MATCHES = {
    /* ── The two legacy samples (also reachable through /u/<code>/ and /game/<code>/) ── */
    edb8da05: {
      code: "edb8da05",
      title: "Falcons vs Lions",
      home: "Falcons",
      away: "Lions",
      homeTeamId: "team-falcons",
      awayTeamId: "team-lions",
      teamIds: ["team-falcons", "team-lions"],
      dateShort: "Today · 15:30",
      dateLabel: "Wed, Dec 23 · 15:30",
      sortTime: "2026-12-23T15:30",
      venue: "Greenfield Pitch 2",
      format: "11v11 Full Pitch",
      mode: "Game",
      sport: "Soccer",
      state: "final",
      stream: "off",
      media: { state: "ready", percent: 100 },
      recapAccess: "signed-in",
      liveAccess: "restricted",
      downloadAllowed: true,
      analysis: true,
      cloudShared: true,
      homeScore: 2,
      awayScore: 3,
      liveMinute: 78,
      viewers: 128,
      roster: [
        p("Leo", "10", "CM", true, "player-leo"),
        p("Ryan", "7", "ST", true, "player-ryan"),
        p("Noah", "11", "LW", false, "player-noah")
      ],
      events: [
        { minute: "12'", title: "Goal — Leo #10", tag: "Falcons", detail: "Falcons take the lead, 1–0.", type: "goal", clipId: "edb8-leo-1" },
        { minute: "34'", title: "Goal — Lions", tag: "Lions", detail: "Lions pull one back before the break, 1–1.", type: "goal" },
        { minute: "56'", title: "Goal — Falcons", tag: "Falcons", detail: "Falcons edge in front again, 2–1.", type: "goal", clipId: "edb8-leo-3" },
        { minute: "67'", title: "Goal — Lions", tag: "Lions", detail: "A quick reply makes it 2–2.", type: "goal" },
        { minute: "74'", title: "Goal — Lions", tag: "Lions", detail: "Lions turn it around late, 2–3.", type: "goal" }
      ],
      liveStats: [
        { label: "Possession", home: "54%", away: "46%" },
        { label: "Shots", home: "9", away: "7" },
        { label: "Corners", home: "4", away: "3" }
      ],
      insights: [
        "Lions came from behind twice, then found the winner at 74'.",
        "Leo was the focal point: 4 chances created and 86% passing.",
        "Falcons led 2–1 at 56' before conceding twice in the final 25 minutes."
      ],
      stats: [
        { label: "Possession", home: "54%", away: "46%", homePct: 54 },
        { label: "Shots", home: "12", away: "9", homePct: 57.1 },
        { label: "On target", home: "6", away: "5", homePct: 54.5 }
      ],
      clips: [
        { id: "edb8-team-1", title: "All five goals", meta: "12' · 34' · 56' · 67' · 74' · 1:05", thumb: "assets/highlight-goal.jpg" },
        { id: "edb8-team-2", title: "Leo's best moments", meta: "4 chances created · 86% passing · 0:42", thumb: "assets/highlight-midfield.jpg" },
        { id: "edb8-team-3", title: "Final five minutes", meta: "How the Lions held on · 0:30", thumb: "assets/highlight-team.jpg" }
      ]
    },

    fa2e195f: {
      code: "fa2e195f",
      title: "Riverside vs Northside",
      home: "Riverside",
      away: "Northside",
      homeTeamId: "team-riverside",
      awayTeamId: "team-northside",
      teamIds: ["team-riverside", "team-northside"],
      dateShort: "Today · 18:00",
      dateLabel: "Wed, Dec 23 · 18:00",
      sortTime: "2026-12-23T18:00",
      venue: "Riverside Sports Park",
      format: "7v7",
      mode: "Game",
      sport: "Soccer",
      state: "live",
      stream: "live",
      media: { state: "none", percent: 0 },
      recapAccess: "signed-in",
      liveAccess: "restricted",
      downloadAllowed: false,
      analysis: false,
      cloudShared: false,
      homeScore: 1,
      awayScore: 0,
      liveMinute: 64,
      viewers: 86,
      roster: [
        p("Marco", "8", "CM", true),
        p("Theo", "4", "DEF", true),
        p("Jules", "9", "ST", false)
      ],
      events: [
        { minute: "14'", title: "Goal — Marco #8", tag: "Riverside", detail: "Riverside take an early lead, 1–0.", type: "goal" },
        { minute: "41'", title: "Chance — Northside", tag: "Northside", detail: "Northside hit the post from a quick break.", type: "chance" },
        { minute: "57'", title: "Save — Northside keeper", tag: "Riverside", detail: "Marco's low strike is pushed around the post.", type: "chance" }
      ],
      liveStats: [
        { label: "Possession", home: "58%", away: "42%" },
        { label: "Shots", home: "8", away: "5" },
        { label: "On target", home: "4", away: "2" }
      ],
      insights: [
        "Marco's 14th-minute goal proved to be the difference.",
        "Riverside controlled 58% of possession and limited Northside to two shots on target.",
        "Northside's best chance came off the post at 41'."
      ],
      stats: [
        { label: "Possession", home: "58%", away: "42%", homePct: 58 },
        { label: "Shots", home: "8", away: "5", homePct: 61.5 },
        { label: "On target", home: "4", away: "2", homePct: 66.7 }
      ],
      clips: [
        { id: "fa2e-team-1", title: "Match highlights", meta: "The goal, the post and the late save · 1:30", thumb: "assets/live-cover.jpg" },
        { id: "fa2e-team-2", title: "Marco's winner & best moments", meta: "Goal · 4 chances created · 0:42", thumb: "assets/highlight-midfield.jpg" },
        { id: "fa2e-team-3", title: "Final five minutes", meta: "Northside push for an equaliser · 0:30", thumb: "assets/highlight-team.jpg" }
      ]
    },

    /* ── Upcoming Falcons fixtures (published to the team page) ── */
    a41f2c7b: {
      code: "a41f2c7b",
      title: "Falcons vs Herons",
      home: "Falcons",
      away: "Herons",
      homeTeamId: "team-falcons",
      awayTeamId: "team-herons",
      teamIds: ["team-falcons"],
      dateShort: "Sat · 09:30",
      dateLabel: "Sat, Dec 26 · 09:30",
      sortTime: "2026-12-26T09:30",
      venue: "Greenfield Pitch 2",
      format: "11v11 Full Pitch",
      mode: "Game",
      sport: "Soccer",
      state: "scheduled",
      stream: "off",
      media: { state: "none", percent: 0 },
      recapAccess: "signed-in",
      liveAccess: "restricted",
      downloadAllowed: false,
      analysis: false,
      cloudShared: false,
      homeScore: 0,
      awayScore: 0,
      liveMinute: 0,
      viewers: 0,
      rescheduled: { from: "Sat · 08:30", to: "Sat · 09:30", note: "Kickoff moved one hour later." },
      roster: falcons12,
      events: [],
      liveStats: [],
      insights: [],
      stats: [],
      clips: []
    },

    "5e8a1b70": {
      code: "5e8a1b70",
      title: "Falcons vs Lions",
      home: "Falcons",
      away: "Lions",
      homeTeamId: "team-falcons",
      awayTeamId: "team-lions",
      teamIds: ["team-falcons", "team-lions"],
      dateShort: "Sun · 11:00",
      dateLabel: "Sun, Dec 27 · 11:00",
      sortTime: "2026-12-27T11:00",
      venue: "Greenfield Pitch 1",
      format: "11v11 Full Pitch",
      mode: "Game",
      sport: "Soccer",
      state: "scheduled",
      stream: "off",
      media: { state: "none", percent: 0 },
      recapAccess: "signed-in",
      liveAccess: "restricted",
      downloadAllowed: false,
      analysis: false,
      cloudShared: false,
      homeScore: 0,
      awayScore: 0,
      liveMinute: 0,
      viewers: 0,
      roster: falcons12.map((entry) => ({ ...entry, checkedIn: false })),
      events: [],
      liveStats: [],
      insights: [],
      stats: [],
      clips: []
    },

    "9a7c2e10": {
      code: "9a7c2e10",
      title: "Lions vs Eagles",
      home: "Lions",
      away: "Eagles",
      homeTeamId: "team-lions",
      awayTeamId: "team-eagles",
      teamIds: ["team-lions"],
      dateShort: "Sat · 12:00",
      dateLabel: "Sat, Dec 26 · 12:00",
      sortTime: "2026-12-26T12:00",
      venue: "Lions Park",
      format: "9v9",
      mode: "Game",
      sport: "Soccer",
      state: "scheduled",
      stream: "off",
      media: { state: "none", percent: 0 },
      recapAccess: "signed-in",
      liveAccess: "restricted",
      downloadAllowed: false,
      analysis: false,
      cloudShared: false,
      homeScore: 0,
      awayScore: 0,
      liveMinute: 0,
      viewers: 0,
      roster: lionsRoster,
      events: [],
      liveStats: [],
      insights: [],
      stats: [],
      clips: []
    },

    /* Same team name as #4821, different Team ID and short code (#7360). */
    f70c7360: {
      code: "f70c7360",
      title: "Falcons vs Northside",
      home: "Falcons",
      away: "Northside",
      homeTeamId: "team-falcons-7360",
      awayTeamId: "team-northside",
      teamIds: ["team-falcons-7360"],
      dateShort: "Sat · 10:00",
      dateLabel: "Sat, Dec 26 · 10:00",
      sortTime: "2026-12-26T10:00",
      venue: "North Field 1",
      format: "9v9",
      mode: "Game",
      sport: "Soccer",
      state: "scheduled",
      stream: "off",
      media: { state: "none", percent: 0 },
      recapAccess: "signed-in",
      liveAccess: "restricted",
      downloadAllowed: false,
      analysis: false,
      cloudShared: false,
      homeScore: 0,
      awayScore: 0,
      liveMinute: 0,
      viewers: 0,
      roster: falconsU14Roster,
      events: [],
      liveStats: [],
      insights: [],
      stats: [],
      clips: []
    },

    /* ── Today, 13:00: the match that is live but whose stream dropped ── */
    c72e9b41: {
      code: "c72e9b41",
      title: "Lions vs Falcons",
      home: "Lions",
      away: "Falcons",
      homeTeamId: "team-lions",
      awayTeamId: "team-falcons",
      teamIds: ["team-lions", "team-falcons"],
      dateShort: "Today · 13:00",
      dateLabel: "Wed, Dec 23 · 13:00",
      sortTime: "2026-12-23T13:00",
      venue: "Lions Park",
      format: "11v11 Full Pitch",
      mode: "Game",
      sport: "Soccer",
      state: "live",
      stream: "down",
      media: { state: "none", percent: 0 },
      recapAccess: "signed-in",
      liveAccess: "restricted",
      downloadAllowed: false,
      analysis: false,
      cloudShared: false,
      homeScore: 1,
      awayScore: 1,
      liveMinute: 52,
      viewers: 64,
      roster: falcons12.map((entry) => ({ ...entry, checkedIn: true })),
      events: [
        { minute: "21'", title: "Goal — Lions", tag: "Lions", detail: "Lions open the scoring from a corner, 1–0.", type: "goal" },
        { minute: "44'", title: "Goal — Falcons", tag: "Falcons", detail: "Falcons equalise right before half-time, 1–1.", type: "goal" }
      ],
      liveStats: [
        { label: "Possession", home: "47%", away: "53%" },
        { label: "Shots", home: "6", away: "7" }
      ],
      insights: [],
      stats: [],
      clips: []
    },

    /* ── Final, cloud-shared, but the upload / processing is still running ── */
    d0a8f3c2: {
      code: "d0a8f3c2",
      title: "Falcons vs Tigers",
      home: "Falcons",
      away: "Tigers",
      homeTeamId: "team-falcons",
      awayTeamId: "team-tigers",
      teamIds: ["team-falcons"],
      dateShort: "Sun · 10:00",
      dateLabel: "Sun, Dec 20 · 10:00",
      sortTime: "2026-12-20T10:00",
      venue: "Greenfield Pitch 2",
      format: "11v11 Full Pitch",
      mode: "Game",
      sport: "Soccer",
      state: "final",
      stream: "off",
      media: { state: "processing", percent: 64 },
      recapAccess: "signed-in",
      liveAccess: "restricted",
      downloadAllowed: false,
      analysis: false,
      cloudShared: true,
      homeScore: 3,
      awayScore: 1,
      liveMinute: 90,
      viewers: 0,
      roster: falcons12.map((entry) => ({ ...entry, checkedIn: true })),
      events: [
        { minute: "9'", title: "Goal — Falcons", tag: "Falcons", detail: "Falcons open the scoring, 1–0.", type: "goal" },
        { minute: "38'", title: "Goal — Tigers", tag: "Tigers", detail: "Tigers equalise before the break, 1–1.", type: "goal" },
        { minute: "63'", title: "Goal — Falcons", tag: "Falcons", detail: "Falcons retake the lead, 2–1.", type: "goal" },
        { minute: "80'", title: "Goal — Falcons", tag: "Falcons", detail: "Late third goal seals it, 3–1.", type: "goal" }
      ],
      liveStats: [],
      insights: [],
      stats: [],
      clips: []
    },

    /* ── Final, cloud-shared, no recording captured ── */
    e6b14d59: {
      code: "e6b14d59",
      title: "Falcons vs Bears",
      home: "Falcons",
      away: "Bears",
      homeTeamId: "team-falcons",
      awayTeamId: "team-bears",
      teamIds: ["team-falcons"],
      dateShort: "Sun · 09:00",
      dateLabel: "Sun, Dec 13 · 09:00",
      sortTime: "2026-12-13T09:00",
      venue: "Greenfield Pitch 2",
      format: "11v11 Full Pitch",
      mode: "Game",
      sport: "Soccer",
      state: "final",
      stream: "off",
      media: { state: "none", percent: 0 },
      recapAccess: "signed-in",
      liveAccess: "restricted",
      downloadAllowed: false,
      analysis: false,
      cloudShared: true,
      homeScore: 0,
      awayScore: 1,
      liveMinute: 90,
      viewers: 0,
      roster: falcons12.map((entry) => ({ ...entry, checkedIn: true })),
      events: [],
      liveStats: [],
      insights: [],
      stats: [],
      clips: []
    },

    /* ── Final with a finished recap — Leo's previous match ── */
    b4e7a2c9: {
      code: "b4e7a2c9",
      title: "Falcons vs Eagles",
      home: "Falcons",
      away: "Eagles",
      homeTeamId: "team-falcons",
      awayTeamId: "team-eagles",
      teamIds: ["team-falcons"],
      dateShort: "Wed · 15:30",
      dateLabel: "Wed, Dec 16 · 15:30",
      sortTime: "2026-12-16T15:30",
      venue: "Greenfield Pitch 2",
      format: "11v11 Full Pitch",
      mode: "Game",
      sport: "Soccer",
      state: "final",
      stream: "off",
      media: { state: "ready", percent: 100 },
      recapAccess: "signed-in",
      liveAccess: "restricted",
      downloadAllowed: true,
      analysis: true,
      cloudShared: true,
      homeScore: 3,
      awayScore: 1,
      liveMinute: 90,
      viewers: 0,
      roster: [
        p("Leo", "10", "CM", true, "player-leo"),
        p("Ryan", "7", "ST", true, "player-ryan"),
        p("Noah", "11", "LW", true, "player-noah")
      ],
      events: [
        { minute: "18'", title: "Goal — Leo #10", tag: "Falcons", detail: "Leo opens the scoring with a low drive, 1–0.", type: "goal", clipId: "b4e7-leo-1" },
        { minute: "35'", title: "Goal — Eagles", tag: "Eagles", detail: "Eagles level from a set piece, 1–1.", type: "goal" },
        { minute: "58'", title: "Goal — Falcons", tag: "Falcons", detail: "Falcons retake the lead, 2–1.", type: "goal" },
        { minute: "77'", title: "Goal — Falcons", tag: "Falcons", detail: "A late third seals the win, 3–1.", type: "goal" }
      ],
      liveStats: [],
      insights: [
        "Falcons won the midfield battle and created 11 chances.",
        "Leo scored the opener and completed 88% of his passes."
      ],
      stats: [
        { label: "Possession", home: "57%", away: "43%", homePct: 57 },
        { label: "Shots", home: "11", away: "6", homePct: 64.7 }
      ],
      clips: [
        { id: "b4e7-team-1", title: "Match highlights", meta: "Four goals in 90 minutes · 1:20", thumb: "assets/highlight-recap.jpg" },
        { id: "b4e7-team-2", title: "Leo's best moments", meta: "1 goal · 88% passing · 0:36", thumb: "assets/highlight-midfield.jpg" }
      ]
    },

    /* ── Cancelled (still readable, check-in closed) ── */
    c4a9c001: {
      code: "c4a9c001",
      title: "Falcons vs Comets",
      home: "Falcons",
      away: "Comets",
      homeTeamId: "team-falcons",
      awayTeamId: "team-comets",
      teamIds: ["team-falcons"],
      dateShort: "Mon · 14:00",
      dateLabel: "Mon, Dec 28 · 14:00",
      sortTime: "2026-12-28T14:00",
      venue: "Greenfield Pitch 2",
      format: "11v11 Full Pitch",
      mode: "Game",
      sport: "Soccer",
      state: "cancelled",
      stream: "off",
      media: { state: "none", percent: 0 },
      recapAccess: "signed-in",
      liveAccess: "restricted",
      downloadAllowed: false,
      analysis: false,
      cloudShared: false,
      homeScore: 0,
      awayScore: 0,
      liveMinute: 0,
      viewers: 0,
      roster: falcons12,
      events: [],
      liveStats: [],
      insights: [],
      stats: [],
      clips: []
    },

    /* ── Members-only recap (signed in but not authorized → no content) ── */
    "7f3a9c21": {
      code: "7f3a9c21",
      title: "Falcons vs Lions — Cup",
      home: "Falcons",
      away: "Lions",
      homeTeamId: "team-falcons",
      awayTeamId: "team-lions",
      teamIds: ["team-falcons", "team-lions"],
      dateShort: "Sat · 19:00",
      dateLabel: "Sat, Dec 19 · 19:00",
      sortTime: "2026-12-19T19:00",
      venue: "Greenfield Pitch 1",
      format: "11v11 Full Pitch",
      mode: "Game",
      sport: "Soccer",
      state: "final",
      stream: "off",
      media: { state: "ready", percent: 100 },
      recapAccess: "members",
      liveAccess: "members",
      downloadAllowed: false,
      analysis: true,
      cloudShared: false,
      homeScore: 1,
      awayScore: 0,
      liveMinute: 90,
      viewers: 0,
      roster: [
        p("Leo", "10", "CM", true, "player-leo"),
        p("Ryan", "7", "ST", true, "player-ryan"),
        p("Noah", "11", "LW", true, "player-noah"),
        p("Sam", "14", "FWD", true, null)
      ],
      events: [
        { minute: "70'", title: "Goal — Falcons", tag: "Falcons", detail: "Falcons win it late, 1–0.", type: "goal" }
      ],
      liveStats: [],
      insights: ["One late goal settled the cup tie."],
      stats: [{ label: "Possession", home: "52%", away: "48%", homePct: 52 }],
      clips: [{ id: "7f3a-team-1", title: "Cup tie highlights", meta: "One goal · 0:40", thumb: "assets/highlight-goal.jpg" }]
    },

    /* ── Basketball seed: positions change with the sport ── */
    b45c0de1: {
      code: "b45c0de1",
      title: "Hawks vs Storm",
      home: "Hawks",
      away: "Storm",
      homeTeamId: "team-hawks",
      awayTeamId: "team-storm",
      teamIds: ["team-hawks"],
      dateShort: "Sat · 17:00",
      dateLabel: "Sat, Dec 26 · 17:00",
      sortTime: "2026-12-26T17:00",
      venue: "North Hall Court 1",
      format: "5v5",
      mode: "Game",
      sport: "Basketball",
      state: "scheduled",
      stream: "off",
      media: { state: "none", percent: 0 },
      recapAccess: "signed-in",
      liveAccess: "restricted",
      downloadAllowed: false,
      analysis: false,
      cloudShared: false,
      homeScore: 0,
      awayScore: 0,
      liveMinute: 0,
      viewers: 0,
      roster: [
        p("Marcus", "1", "Guard", false),
        p("Drew", "3", "Guard", false),
        p("Kai", "8", "Forward", false),
        p("Tomas", "12", "Center", false),
        p("Remy", "21", "Forward", false),
        p("Silas", "33", "Center", false)
      ],
      events: [],
      liveStats: [],
      insights: [],
      stats: [],
      clips: []
    },

    /* ── Link state samples: expired and revoked links show their own state ── */
    e9a1ed02: {
      code: "e9a1ed02",
      title: "Falcons vs Comets",
      home: "Falcons",
      away: "Comets",
      homeTeamId: "team-falcons",
      awayTeamId: "team-comets",
      teamIds: [],
      dateShort: "Sun · 10:00",
      dateLabel: "Sun, Dec 6 · 10:00",
      sortTime: "2026-12-06T10:00",
      venue: "Greenfield Pitch 2",
      format: "11v11 Full Pitch",
      mode: "Game",
      sport: "Soccer",
      state: "expired",
      stream: "off",
      media: { state: "none", percent: 0 },
      recapAccess: "signed-in",
      liveAccess: "restricted",
      downloadAllowed: false,
      analysis: false,
      cloudShared: false,
      homeScore: 0,
      awayScore: 0,
      liveMinute: 0,
      viewers: 0,
      roster: [],
      events: [],
      liveStats: [],
      insights: [],
      stats: [],
      clips: []
    },

    /* A link that could not be checked in time — offers Retry, never a new registration. */
    "7a3f00d1": {
      code: "7a3f00d1",
      title: "Falcons vs Bears",
      home: "Falcons",
      away: "Bears",
      homeTeamId: "team-falcons",
      awayTeamId: "team-bears",
      teamIds: [],
      dateShort: "Sun · 09:00",
      dateLabel: "Sun, Dec 13 · 09:00",
      sortTime: "2026-12-13T09:00",
      venue: "Greenfield Pitch 2",
      format: "11v11 Full Pitch",
      mode: "Game",
      sport: "Soccer",
      state: "timeout",
      stream: "off",
      media: { state: "none", percent: 0 },
      recapAccess: "signed-in",
      liveAccess: "restricted",
      downloadAllowed: false,
      analysis: false,
      cloudShared: false,
      homeScore: 0,
      awayScore: 0,
      liveMinute: 0,
      viewers: 0,
      roster: [],
      events: [],
      liveStats: [],
      insights: [],
      stats: [],
      clips: []
    },

    deadbeef: {
      code: "deadbeef",
      title: "Falcons vs Comets",
      home: "Falcons",
      away: "Comets",
      homeTeamId: "team-falcons",
      awayTeamId: "team-comets",
      teamIds: [],
      dateShort: "Sun · 10:00",
      dateLabel: "Sun, Dec 6 · 10:00",
      sortTime: "2026-12-06T10:00",
      venue: "Greenfield Pitch 2",
      format: "11v11 Full Pitch",
      mode: "Game",
      sport: "Soccer",
      state: "revoked",
      stream: "off",
      media: { state: "none", percent: 0 },
      recapAccess: "signed-in",
      liveAccess: "restricted",
      downloadAllowed: false,
      analysis: false,
      cloudShared: false,
      homeScore: 0,
      awayScore: 0,
      liveMinute: 0,
      viewers: 0,
      roster: [],
      events: [],
      liveStats: [],
      insights: [],
      stats: [],
      clips: []
    }
  };

  const TEAMS = {
    "team-falcons": {
      id: "team-falcons",
      name: "Falcons",
      initials: "FAL",
      accent: "#b8f44c",
      shortCode: "4821",
      status: "active",
      sport: "Soccer",
      league: "U12 Sunday League",
      venue: "Greenfield Pitch 2"
    },
    "team-falcons-7360": {
      id: "team-falcons-7360",
      name: "Falcons",
      initials: "FAL",
      accent: "#ffb45a",
      shortCode: "7360",
      status: "active",
      sport: "Soccer",
      league: "U14 Metro League",
      venue: "North Field 1"
    },
    "team-lions": {
      id: "team-lions",
      name: "Lions",
      initials: "LIO",
      accent: "#65aaff",
      shortCode: "2031",
      status: "active",
      sport: "Soccer",
      league: "U12 Sunday League",
      venue: "Lions Park"
    },
    "team-riverside": { id: "team-riverside", name: "Riverside", initials: "RIV", accent: "#65aaff", shortCode: "1042", status: "active", sport: "Soccer", league: "U12 Sunday League", venue: "Riverside Sports Park" },
    "team-northside": { id: "team-northside", name: "Northside", initials: "NOR", accent: "#ffb45a", shortCode: "4824", status: "active", sport: "Soccer", league: "U12 Sunday League", venue: "Riverside Sports Park" },
    "team-herons": { id: "team-herons", name: "Herons", initials: "HER", accent: "#c79cff", shortCode: "4825", status: "active", sport: "Soccer", league: "U12 Sunday League", venue: "Greenfield Pitch 2" },
    "team-tigers": { id: "team-tigers", name: "Tigers", initials: "TIG", accent: "#ffb45a", shortCode: "4826", status: "active", sport: "Soccer", league: "U12 Sunday League", venue: "Greenfield Pitch 2" },
    "team-eagles": { id: "team-eagles", name: "Eagles", initials: "EAG", accent: "#65aaff", shortCode: "4827", status: "active", sport: "Soccer", league: "U12 Sunday League", venue: "Greenfield Pitch 2" },
    "team-bears": { id: "team-bears", name: "Bears", initials: "BEA", accent: "#ff82b2", shortCode: "4828", status: "active", sport: "Soccer", league: "U12 Sunday League", venue: "Greenfield Pitch 2" },
    "team-comets": { id: "team-comets", name: "Comets", initials: "COM", accent: "#c79cff", shortCode: "4829", status: "active", sport: "Soccer", league: "U12 Sunday League", venue: "Greenfield Pitch 2" },
    "team-hawks": { id: "team-hawks", name: "Hawks", initials: "HAW", accent: "#ffb45a", shortCode: "4830", status: "active", sport: "Basketball", league: "Winter Youth League", venue: "North Hall Court 1" },
    "team-storm": { id: "team-storm", name: "Storm", initials: "STO", accent: "#65aaff", shortCode: "4831", status: "active", sport: "Basketball", league: "Winter Youth League", venue: "North Hall Court 1" }
  };

  const PLAYERS = {
    "player-leo": {
      id: "player-leo",
      name: "Leo",
      number: "10",
      position: "CM",
      teamIds: ["team-falcons"],
      accent: "#b8f44c",
      highlights: {
        edb8da05: {
          clips: [
            { id: "edb8-leo-1", title: "Leo — opening goal, 12'", minute: "12'", duration: "0:18", kind: "Goal", thumb: "assets/highlight-goal.jpg" },
            { id: "edb8-leo-2", title: "Chance created, 34'", minute: "34'", duration: "0:12", kind: "Chance", thumb: "assets/highlight-midfield.jpg" },
            { id: "edb8-leo-3", title: "Assist — through ball, 56'", minute: "56'", duration: "0:10", kind: "Assist", thumb: "assets/highlight-team.jpg" },
            { id: "edb8-leo-4", title: "Free kick, 74'", minute: "74'", duration: "0:14", kind: "Shot", thumb: "assets/highlight-recap.jpg" }
          ],
          stats: [
            { label: "Goals", value: "1" },
            { label: "Chances created", value: "4" },
            { label: "Passing", value: "86%" }
          ],
          note: "Four of Leo's moments from this match."
        },
        b4e7a2c9: {
          clips: [
            { id: "b4e7-leo-1", title: "Leo — opening goal, 18'", minute: "18'", duration: "0:16", kind: "Goal", thumb: "assets/highlight-goal.jpg" },
            { id: "b4e7-leo-2", title: "Leo — neat turn, 52'", minute: "52'", duration: "0:09", kind: "Dribble", thumb: "assets/highlight-midfield.jpg" }
          ],
          stats: [
            { label: "Goals", value: "1" },
            { label: "Passing", value: "88%" }
          ],
          note: "Leo's two moments from the Falcons vs Eagles match."
        }
      }
    },

    "player-ryan": {
      id: "player-ryan",
      name: "Ryan",
      number: "7",
      position: "ST",
      teamIds: ["team-falcons"],
      accent: "#65aaff",
      highlights: {
        edb8da05: {
          clips: [
            { id: "edb8-ryan-1", title: "Ryan — snap shot, 41'", minute: "41'", duration: "0:13", kind: "Shot", thumb: "assets/highlight-goal.jpg" }
          ],
          stats: [{ label: "Shots", value: "2" }],
          note: "Ryan's only highlight from this match is free to replay."
        },
        b4e7a2c9: {
          clips: [
            { id: "b4e7-ryan-1", title: "Ryan — header, 58'", minute: "58'", duration: "0:11", kind: "Goal", thumb: "assets/highlight-goal.jpg" }
          ],
          stats: [{ label: "Goals", value: "1" }],
          note: "Ryan's goal against Eagles."
        }
      }
    },

    "player-noah": {
      id: "player-noah",
      name: "Noah",
      number: "11",
      position: "LW",
      teamIds: ["team-falcons"],
      accent: "#ffb45a",
      highlights: {
        edb8da05: {
          clips: [
            { id: "edb8-noah-1", title: "Noah — first touch, 22'", minute: "22'", duration: "0:12", kind: "Dribble", thumb: "assets/highlight-midfield.jpg" },
            { id: "edb8-noah-2", title: "Noah — cross, 49'", minute: "49'", duration: "0:11", kind: "Cross", thumb: "assets/highlight-team.jpg" },
            { id: "edb8-noah-3", title: "Noah — late run, 81'", minute: "81'", duration: "0:10", kind: "Run", thumb: "assets/highlight-recap.jpg" }
          ],
          stats: [{ label: "Chances created", value: "2" }],
          note: "Three of Noah's moments from this match."
        }
      }
    }
  };

  /* ── 2026-12-26 · stable identities and role fixtures (all Mock) ─────────
     A contact is only how a fixture account signs in; authorization reads the
     account ID below. `contacts` can hold aliases so changing email keeps the
     same account ID. Unknown typed contacts become separate local-only mock
     accounts in app.js — no real login or identity verification is implied. */
  const ACCOUNTS = [
    { accountId: "acct-parent-leo", contacts: ["parent.leo@example.com", "parent.leo+new@example.com"], label: "Leo's guardian · verified claims", primary: true },
    { accountId: "acct-parent-family", contacts: ["parent.family@example.com"], label: "Leo + Noah's guardian · two claims", primary: true },
    { accountId: "acct-visitor", contacts: ["visitor@example.com"], label: "New visitor · no claim", primary: true },
    { accountId: "acct-owner-falcons", contacts: ["owner.falcons@example.com"], label: "Owner · Falcons #4821", primary: true },
    { accountId: "acct-manager-falcons", contacts: ["manager.falcons@example.com"], label: "Manager · Falcons #4821" },
    { accountId: "acct-member-falcons", contacts: ["member.falcons@example.com"], label: "Member · Falcons #4821" },
    { accountId: "acct-viewer-falcons", contacts: ["viewer.falcons@example.com"], label: "Viewer · Falcons #4821", primary: true },
    { accountId: "acct-owner-falcons-u14", contacts: ["owner.falcons7360@example.com"], label: "Owner · Falcons #7360" },
    { accountId: "acct-owner-lions", contacts: ["owner.lions@example.com"], label: "Owner · Lions #2031" },
    { accountId: "acct-viewer-lions", contacts: ["viewer.lions@example.com"], label: "Viewer · Lions #2031" },
    { accountId: "acct-revoked-manager", contacts: ["revoked.manager@example.com"], label: "Revoked Manager · Falcons #4821" },
    { accountId: "acct-expired-invite", contacts: ["invite.expired@example.com"], label: "Expired invitation · Falcons #4821" },
    { accountId: "acct-pending-invite", contacts: ["invite.pending@example.com"], label: "Pending invitation · Falcons #4821" },
    { accountId: "acct-outsider-falcons", contacts: ["outsider@example.com"], label: "No team role" },
    { accountId: "acct-live-viewer", contacts: ["live.viewer@example.com"], label: "Invited live viewer · fa2e195f + c72e9b41", primary: true },
    { accountId: "acct-live-revoked", contacts: ["live.revoked@example.com"], label: "Revoked live grant · c72e9b41" },
    { accountId: "acct-parent-ryan", contacts: ["parent.ryan@example.com"], label: "Ryan's guardian · verified claims" },
    { accountId: "acct-parent-noah", contacts: ["parent.noah@example.com"], label: "Noah's guardian · verified claim" },
    { accountId: "acct-leo-self", contacts: ["leo.self@example.com"], label: "Leo · verified self claim" },
    { accountId: "acct-sam-guardian", contacts: ["sam.guardian@example.com"], label: "Sam's guardian · My Game only", primary: true }
  ];

  /* Roles belong to (accountId, teamId). Viewer and Member never get Owner or
     Manager tools; pending, expired and revoked records grant nothing. */
  const TEAM_ROLES = [
    { membershipId: "tm-fal-owner", teamId: "team-falcons", accountId: "acct-owner-falcons", role: "owner", status: "active", source: "created_team", grantedBy: null, grantedAt: "2026-11-18T10:00:00Z", expiresAt: null },
    { membershipId: "tm-fal-manager", teamId: "team-falcons", accountId: "acct-manager-falcons", role: "manager", status: "active", source: "owner_grant", grantedBy: "acct-owner-falcons", grantedAt: "2026-12-02T10:00:00Z", expiresAt: "2027-12-31T23:59:59Z" },
    { membershipId: "tm-fal-member", teamId: "team-falcons", accountId: "acct-member-falcons", role: "member", status: "active", source: "accepted_invite", grantedBy: "acct-owner-falcons", grantedAt: "2026-12-03T10:00:00Z", expiresAt: "2027-12-31T23:59:59Z" },
    { membershipId: "tm-fal-viewer", teamId: "team-falcons", accountId: "acct-viewer-falcons", role: "viewer", status: "active", source: "accepted_invite", grantedBy: "acct-owner-falcons", grantedAt: "2026-12-04T10:00:00Z", expiresAt: "2027-12-31T23:59:59Z" },
    { membershipId: "tm-fal-revoked-manager", teamId: "team-falcons", accountId: "acct-revoked-manager", role: "manager", status: "revoked", source: "owner_grant", grantedBy: "acct-owner-falcons", grantedAt: "2026-11-20T10:00:00Z", revokedAt: "2026-12-20T10:00:00Z", expiresAt: null },
    { membershipId: "tm-fal-u14-owner", teamId: "team-falcons-7360", accountId: "acct-owner-falcons-u14", role: "owner", status: "active", source: "created_team", grantedBy: null, grantedAt: "2026-12-05T10:00:00Z", expiresAt: null },
    { membershipId: "tm-lions-owner", teamId: "team-lions", accountId: "acct-owner-lions", role: "owner", status: "active", source: "created_team", grantedBy: null, grantedAt: "2026-11-18T10:00:00Z", expiresAt: null },
    { membershipId: "tm-lions-viewer", teamId: "team-lions", accountId: "acct-viewer-lions", role: "viewer", status: "active", source: "accepted_invite", grantedBy: "acct-owner-lions", grantedAt: "2026-12-04T10:00:00Z", expiresAt: "2027-12-31T23:59:59Z" }
  ];

  const TEAM_INVITES = [
    { inviteId: "inv-fal-expired", teamId: "team-falcons", accountId: "acct-expired-invite", role: "viewer", status: "expired", sentBy: "acct-owner-falcons", expiresAt: "2026-12-01T00:00:00Z" },
    { inviteId: "inv-fal-pending", teamId: "team-falcons", accountId: "acct-pending-invite", role: "viewer", status: "pending", sentBy: "acct-owner-falcons", expiresAt: "2027-01-15T00:00:00Z" }
  ];

  /* Official team membership is separate from a personal experience list. */
  const TEAM_ROSTERS = {
    "team-falcons": falcons12.map((member, index) => ({
      memberId: `tm-fal-member-${index + 1}`,
      playerId: member.playerId || null,
      name: member.name,
      number: member.number,
      position: member.position,
      status: "active"
    })),
    "team-falcons-7360": falconsU14Roster.map((member, index) => ({
      memberId: `tm-fal-u14-member-${index + 1}`,
      playerId: member.playerId || null,
      name: member.name,
      number: member.number,
      position: member.position,
      status: "active"
    })),
    "team-lions": lionsRoster.map((member, index) => ({
      memberId: `tm-lions-member-${index + 1}`,
      playerId: member.playerId || null,
      name: member.name,
      number: member.number,
      position: member.position,
      status: "active"
    }))
  };

  /* A publication record — not teamIds or cloudShared — decides what a team
     page may list. Schedule and recording are separate. Duplicate rows and a
     latest withdrawn row exist so the app has to dedupe and honour withdrawal. */
  const pub = (publicationId, teamId, gameId, kind, status, accountId, at) => ({
    publicationId, teamId, gameId, kind, status, accountId, at
  });
  const PUBLICATIONS = [
    pub("pub-fal-a41-schedule-1", "team-falcons", "a41f2c7b", "schedule", "published", "acct-owner-falcons", "2026-12-20T09:00:00Z"),
    pub("pub-fal-a41-schedule-2", "team-falcons", "a41f2c7b", "schedule", "published", "acct-manager-falcons", "2026-12-20T10:00:00Z"),
    pub("pub-fal-5e8-schedule", "team-falcons", "5e8a1b70", "schedule", "published", "acct-owner-falcons", "2026-12-21T09:00:00Z"),
    pub("pub-fal-c72-schedule", "team-falcons", "c72e9b41", "schedule", "published", "acct-owner-falcons", "2026-12-23T12:30:00Z"),
    pub("pub-fal-c4a-schedule", "team-falcons", "c4a9c001", "schedule", "published", "acct-owner-falcons", "2026-12-22T09:00:00Z"),
    pub("pub-fal-b4e-schedule", "team-falcons", "b4e7a2c9", "schedule", "published", "acct-owner-falcons", "2026-12-16T09:00:00Z"),
    pub("pub-fal-b4e-recording", "team-falcons", "b4e7a2c9", "recording", "published", "acct-owner-falcons", "2026-12-17T09:00:00Z"),
    pub("pub-fal-77e-schedule-0", "team-falcons", "7f3a9c21", "schedule", "withdrawn", "acct-owner-falcons", "2026-12-18T09:00:00Z"),
    pub("pub-fal-edb-recording", "team-falcons", "edb8da05", "recording", "published", "acct-owner-falcons", "2026-12-24T09:00:00Z"),
    pub("pub-fal-d0a-schedule", "team-falcons", "d0a8f3c2", "schedule", "published", "acct-owner-falcons", "2026-12-20T11:00:00Z"),
    pub("pub-fal-d0a-recording", "team-falcons", "d0a8f3c2", "recording", "published", "acct-owner-falcons", "2026-12-20T12:00:00Z"),
    pub("pub-fal-e6b-schedule", "team-falcons", "e6b14d59", "schedule", "published", "acct-owner-falcons", "2026-12-13T11:00:00Z"),
    pub("pub-fal-e6b-recording", "team-falcons", "e6b14d59", "recording", "published", "acct-owner-falcons", "2026-12-13T12:00:00Z"),
    pub("pub-lions-5e8-schedule", "team-lions", "5e8a1b70", "schedule", "published", "acct-owner-lions", "2026-12-21T09:30:00Z"),
    pub("pub-lions-9a7-schedule", "team-lions", "9a7c2e10", "schedule", "published", "acct-owner-lions", "2026-12-22T09:00:00Z"),
    pub("pub-lions-c72-schedule", "team-lions", "c72e9b41", "schedule", "published", "acct-owner-lions", "2026-12-23T12:30:00Z"),
    pub("pub-lions-edb-schedule", "team-lions", "edb8da05", "schedule", "published", "acct-owner-lions", "2026-12-23T16:00:00Z"),
    pub("pub-lions-edb-recording-1", "team-lions", "edb8da05", "recording", "published", "acct-owner-lions", "2026-12-23T17:00:00Z"),
    pub("pub-lions-edb-recording-2", "team-lions", "edb8da05", "recording", "withdrawn", "acct-owner-lions", "2026-12-24T09:00:00Z"),
    pub("pub-fal7360-f70-schedule", "team-falcons-7360", "f70c7360", "schedule", "published", "acct-owner-falcons-u14", "2026-12-22T10:00:00Z")
  ];

  /* Live and members-only recap access is granted directly for this account,
     this game and this purpose. Team membership, a guardian relationship or
     another game's claim is never a substitute. */
  const CONTENT_GRANTS = [
    { grantId: "cg-live-fa2-viewer", accountId: "acct-live-viewer", gameId: "fa2e195f", purposes: ["live"], status: "active", expiresAt: "2027-12-31T23:59:59Z" },
    { grantId: "cg-live-c72-viewer", accountId: "acct-live-viewer", gameId: "c72e9b41", purposes: ["live"], status: "active", expiresAt: "2027-12-31T23:59:59Z" },
    { grantId: "cg-live-c72-revoked", accountId: "acct-live-revoked", gameId: "c72e9b41", purposes: ["live"], status: "revoked", expiresAt: "2027-12-31T23:59:59Z" },
    { grantId: "cg-recap-7f-owner", accountId: "acct-owner-falcons", gameId: "7f3a9c21", purposes: ["recap"], status: "active", expiresAt: "2027-12-31T23:59:59Z" },
    { grantId: "cg-recap-7f-manager", accountId: "acct-manager-falcons", gameId: "7f3a9c21", purposes: ["recap"], status: "active", expiresAt: "2027-12-31T23:59:59Z" },
    { grantId: "cg-recap-7f-member", accountId: "acct-member-falcons", gameId: "7f3a9c21", purposes: ["recap"], status: "active", expiresAt: "2027-12-31T23:59:59Z" }
  ];

  /* Player management grants are a separate record. The web only uses them as
     provenance for the verified claim fixtures below — never from a check-in
     contact or an email string. */
  const PLAYER_GRANTS = [
    { grantId: "pg-leo-parent-leo", accountId: "acct-parent-leo", playerId: "player-leo", relation: "parent", allowedActions: ["view_personal_highlights", "request_personal_entitlement"], purpose: "personal-highlights", status: "active", expiresAt: "2027-12-31T23:59:59Z" },
    { grantId: "pg-leo-parent-family", accountId: "acct-parent-family", playerId: "player-leo", relation: "parent", allowedActions: ["view_personal_highlights", "request_personal_entitlement"], purpose: "personal-highlights", status: "active", expiresAt: "2027-12-31T23:59:59Z" },
    { grantId: "pg-noah-parent-family", accountId: "acct-parent-family", playerId: "player-noah", relation: "parent", allowedActions: ["view_personal_highlights", "request_personal_entitlement"], purpose: "personal-highlights", status: "active", expiresAt: "2027-12-31T23:59:59Z" },
    { grantId: "pg-noah-parent-noah", accountId: "acct-parent-noah", playerId: "player-noah", relation: "parent", allowedActions: ["view_personal_highlights", "request_personal_entitlement"], purpose: "personal-highlights", status: "active", expiresAt: "2027-12-31T23:59:59Z" },
    { grantId: "pg-leo-self", accountId: "acct-leo-self", playerId: "player-leo", relation: "self", allowedActions: ["view_personal_highlights", "request_personal_entitlement", "manage_own_profile"], purpose: "personal-highlights", status: "active", expiresAt: "2027-12-31T23:59:59Z" },
    { grantId: "pg-ryan-parent-ryan", accountId: "acct-parent-ryan", playerId: "player-ryan", relation: "parent", allowedActions: ["view_personal_highlights", "request_personal_entitlement"], purpose: "personal-highlights", status: "active", expiresAt: "2027-12-31T23:59:59Z" }
  ];

  /* Every approved fixture is an explicit, revocable claim record. These are
     Mock service results, not self-approval controls. */
  const claimSeed = (id, accountId, gameId, entryId, playerId, relation, source, grantId) => ({
    id, accountId, gameId, entryId, playerId, name: null, number: null, relation, status: "approved",
    source, grantId: grantId || null, version: 1, createdAt: "2026-12-24T09:00:00Z",
    updatedAt: "2026-12-24T09:00:00Z", expiresAt: "2027-12-31T23:59:59Z", reason: null
  });
  const SEED_CLAIMS = [
    claimSeed("claim-seed-edb8-leo-parent-leo", "acct-parent-leo", "edb8da05", "edb8da05-e1", "player-leo", "parent", "verified-guardian-grant", "pg-leo-parent-leo"),
    claimSeed("claim-seed-edb8-leo-parent-family", "acct-parent-family", "edb8da05", "edb8da05-e1", "player-leo", "parent", "verified-guardian-grant", "pg-leo-parent-family"),
    claimSeed("claim-seed-edb8-noah-parent-family", "acct-parent-family", "edb8da05", "edb8da05-e3", "player-noah", "parent", "verified-guardian-grant", "pg-noah-parent-family"),
    claimSeed("claim-seed-edb8-noah-parent-noah", "acct-parent-noah", "edb8da05", "edb8da05-e3", "player-noah", "parent", "verified-guardian-grant", "pg-noah-parent-noah"),
    claimSeed("claim-seed-edb8-leo-self", "acct-leo-self", "edb8da05", "edb8da05-e1", "player-leo", "self", "verified-self-claim", "pg-leo-self"),
    claimSeed("claim-seed-edb8-ryan-parent-ryan", "acct-parent-ryan", "edb8da05", "edb8da05-e2", "player-ryan", "parent", "verified-guardian-grant", "pg-ryan-parent-ryan"),
    claimSeed("claim-seed-b4e7-leo-parent-leo", "acct-parent-leo", "b4e7a2c9", "b4e7a2c9-e1", "player-leo", "parent", "verified-guardian-grant", "pg-leo-parent-leo"),
    claimSeed("claim-seed-b4e7-ryan-parent-ryan", "acct-parent-ryan", "b4e7a2c9", "b4e7a2c9-e2", "player-ryan", "parent", "verified-guardian-grant", "pg-ryan-parent-ryan"),
    claimSeed("claim-seed-7f3-sam-guardian", "acct-sam-guardian", "7f3a9c21", "7f3a9c21-e4", null, "parent", "verified-entry-record")
  ];

  /* Highlights attached directly to a match entry — no long-term Player ID. */
  const ENTRY_HIGHLIGHTS = {
    "7f3a9c21-e4": {
      gameId: "7f3a9c21",
      clips: [
        { id: "7f3a-sam-1", title: "Sam — first run, 33'", minute: "33'", duration: "0:12", kind: "Run", thumb: "assets/highlight-midfield.jpg" },
        { id: "7f3a-sam-2", title: "Sam — shot on target, 61'", minute: "61'", duration: "0:09", kind: "Shot", thumb: "assets/highlight-goal.jpg" }
      ],
      stats: [{ label: "Shots", value: "1" }],
      note: "Two of Sam's moments from this cup tie."
    }
  };

  /* Contract-only fixtures. The mock-fixtures page renders these; the parent
     page never offers Approve / Decline / Refund controls. */
  const CONTRACT_FIXTURES = {
    claimStatuses: [
      { status: "pending", label: "Pending verification", behaviour: "The original request can be checked and withdrawn. Retrying or a service timeout never grants a new right." },
      { status: "needs_info", label: "Needs evidence", behaviour: "Explain the missing participation evidence; pause time. Offer a source picker only when a supported source exists." },
      { status: "disputed", label: "Disputed", behaviour: "Keep the old record and isolate affected clips. Pause playback, download and sale. Recheck after evidence changes." },
      { status: "approved", label: "Approved", behaviour: "Only this account, this game entry and the allowed purpose. Releasable. Never opens another game." },
      { status: "rejected", label: "Rejected", behaviour: "Only with a clear negative reason. A new request is separate; the old rejection is retained." },
      { status: "withdrawn", label: "Withdrawn", behaviour: "Receipt remains. A late approval response must not restore access." },
      { status: "revoked", label: "Revoked or released", behaviour: "Stop playback and download; invalidate old grants. Keep order and processing history." },
      { status: "expired", label: "Expired", behaviour: "Do not reuse the expired approval. Ask for fresh verification; an unapproved request whose evidence expired becomes needs_info." }
    ],
    orderStatuses: [
      { status: "pending_payment", label: "Pending payment", delivers: false },
      { status: "payment_failed", label: "Payment failed", delivers: false },
      { status: "cancelled", label: "Cancelled", delivers: false },
      { status: "paid_awaiting_access", label: "Paid, awaiting access check", delivers: false },
      { status: "valid", label: "Paid and access verified — entitlement valid", delivers: true },
      { status: "paused", label: "Access paused or disputed — delivery paused", delivers: false },
      { status: "refund_pending", label: "Refund processing — show progress only", delivers: false },
      { status: "refunded", label: "Refunded through the original channel — only that entitlement is removed", delivers: false }
    ],
    note: "Mock contract fixtures only. No payment channel, real identity check, public broadcast permission or server callback is connected."
  };

  const DEMO_ACCOUNTS = ACCOUNTS.map((account) => ({
    contact: account.contacts[0],
    label: account.label,
    primary: Boolean(account.primary)
  }));

  /* Assign stable per-match entry IDs before the seed claims reference them.
     `sides` are explicit snapshots; no rendering code infers a side from the
     order of teamIds. A side without a teamId is a temporary display name. */
  Object.values(MATCHES).forEach((game) => {
    /* rosters were reused between several fixtures, so clone before assigning
       a per-match entry ID. An entryID must never be shared across games. */
    game.roster = (game.roster || []).map((entry, index) => ({
      ...entry,
      // This fixture is the Falcons home roster. No side is inferred from a profile.
      sideId: entry.sideId || (game.code === "edb8da05" ? "edb8da05-home" : null),
      entryId: `${game.code}-e${index + 1}`
    }));
    if (!game.checkinPolicy) {
      game.checkinPolicy = {
        open: game.state === "scheduled",
        purpose: "Match check-in and match-day updates for this game only.",
        guardianContactOnly: true,
        allowNewPlayer: false,
        sources: game.state === "scheduled" ? ["roster"] : []
      };
    }
    if (!Array.isArray(game.sides)) {
      const homeTeam = TEAMS[game.homeTeamId] || null;
      const awayTeam = TEAMS[game.awayTeamId] || null;
      game.sides = [
        { sideId: `${game.code}-home`, side: "home", teamId: game.homeTeamId || null, name: game.home, color: (homeTeam && homeTeam.accent) || "#b8f44c", league: (homeTeam && homeTeam.league) || null },
        { sideId: `${game.code}-away`, side: "away", teamId: game.awayTeamId || null, name: game.away, color: (awayTeam && awayTeam.accent) || "#65aaff", league: (awayTeam && awayTeam.league) || null }
      ];
    }
  });
  /* A legacy flag alone must not publish a recording. This team-shared-looking
     cup tie has no current publication record on either team page. */
  MATCHES["7f3a9c21"].cloudShared = true;

  window.UNILINK_DATA = {
    MATCHES, TEAMS, PLAYERS, DEMO_ACCOUNTS, ACCOUNTS,
    TEAM_ROLES, TEAM_INVITES, TEAM_ROSTERS, PUBLICATIONS, CONTENT_GRANTS,
    PLAYER_GRANTS, SEED_CLAIMS, ENTRY_HIGHLIGHTS, CONTRACT_FIXTURES
  };

  /* Also exposed for quick console inspection while developing the mock. */
  window.UL_TRIAL_GAME = TRIAL;
})();
