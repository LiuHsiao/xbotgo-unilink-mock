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
      recapAccess: "anyone",
      liveAccess: "public",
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
      recapAccess: "anyone",
      liveAccess: "public",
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
      recapAccess: "anyone",
      liveAccess: "public",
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
      recapAccess: "anyone",
      liveAccess: "public",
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
      recapAccess: "anyone",
      liveAccess: "public",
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
      recapAccess: "anyone",
      liveAccess: "public",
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
      recapAccess: "anyone",
      liveAccess: "public",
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
      recapAccess: "anyone",
      liveAccess: "public",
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
      recapAccess: "anyone",
      liveAccess: "public",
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
      recapAccess: "anyone",
      liveAccess: "public",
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
        p("Noah", "11", "LW", true, "player-noah")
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
      recapAccess: "anyone",
      liveAccess: "public",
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
      recapAccess: "anyone",
      liveAccess: "public",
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
      recapAccess: "anyone",
      liveAccess: "public",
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
      recapAccess: "anyone",
      liveAccess: "public",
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
      sport: "Soccer",
      league: "U12 Sunday League",
      venue: "Greenfield Pitch 2"
    },
    "team-lions": {
      id: "team-lions",
      name: "Lions",
      initials: "LIO",
      accent: "#65aaff",
      sport: "Soccer",
      league: "U12 Sunday League",
      venue: "Lions Park"
    },
    "team-riverside": { id: "team-riverside", name: "Riverside", initials: "RIV", accent: "#65aaff", sport: "Soccer", league: "U12 Sunday League", venue: "Riverside Sports Park" },
    "team-northside": { id: "team-northside", name: "Northside", initials: "NOR", accent: "#ffb45a", sport: "Soccer", league: "U12 Sunday League", venue: "Riverside Sports Park" },
    "team-herons": { id: "team-herons", name: "Herons", initials: "HER", accent: "#c79cff", sport: "Soccer", league: "U12 Sunday League", venue: "Greenfield Pitch 2" },
    "team-tigers": { id: "team-tigers", name: "Tigers", initials: "TIG", accent: "#ffb45a", sport: "Soccer", league: "U12 Sunday League", venue: "Greenfield Pitch 2" },
    "team-eagles": { id: "team-eagles", name: "Eagles", initials: "EAG", accent: "#65aaff", sport: "Soccer", league: "U12 Sunday League", venue: "Greenfield Pitch 2" },
    "team-bears": { id: "team-bears", name: "Bears", initials: "BEA", accent: "#ff82b2", sport: "Soccer", league: "U12 Sunday League", venue: "Greenfield Pitch 2" },
    "team-comets": { id: "team-comets", name: "Comets", initials: "COM", accent: "#c79cff", sport: "Soccer", league: "U12 Sunday League", venue: "Greenfield Pitch 2" },
    "team-hawks": { id: "team-hawks", name: "Hawks", initials: "HAW", accent: "#ffb45a", sport: "Basketball", league: "Winter Youth League", venue: "North Hall Court 1" },
    "team-storm": { id: "team-storm", name: "Storm", initials: "STO", accent: "#65aaff", sport: "Basketball", league: "Winter Youth League", venue: "North Hall Court 1" }
  };

  const PLAYERS = {
    "player-leo": {
      id: "player-leo",
      name: "Leo",
      number: "10",
      position: "CM",
      teamIds: ["team-falcons"],
      accent: "#b8f44c",
      guardianAccounts: ["parent.leo@example.com", "parent.family@example.com"],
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
      guardianAccounts: ["parent.ryan@example.com"],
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
      guardianAccounts: ["parent.noah@example.com", "parent.family@example.com"],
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

  const DEMO_ACCOUNTS = [
    { contact: "parent.leo@example.com", label: "Leo's guardian" },
    { contact: "parent.family@example.com", label: "Leo + Noah's guardian" },
    { contact: "visitor@example.com", label: "New visitor" }
  ];

  window.UNILINK_DATA = { MATCHES, TEAMS, PLAYERS, DEMO_ACCOUNTS };

  /* Also exposed for quick console inspection while developing the mock. */
  window.UL_TRIAL_GAME = TRIAL;
})();
