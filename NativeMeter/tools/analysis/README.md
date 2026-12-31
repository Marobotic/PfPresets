# Analysis

`NativeMeter/Analysis` works out casting uptime the way xivanalysis does ("GCD Uptime"). These tools check that against their own code.
They need a checkout of https://github.com/xivanalysis/xivanalysis (`XIVA` says where it is) and, once:

    mkdir -p .work && cd .work && echo '{"private":true}' > package.json && npm i esbuild@0.28.2 lodash@4 toposort@2

- `node facts.mjs` writes `NativeMeter.Rdps.Tests/Fixtures/xiva-facts.json`: what they know of every action and status. The tests use
  it in place of the game's sheets, which the plugin asks (`Live/SheetFacts.cs`). Run it after a patch.
- `node compare.mjs <folder of logs> <folder>` runs their whole parser on Node over the same pulls and prints both numbers. The second
  folder is what the tests write when `ANALYSIS_OUT` names it (`ACT_SAMPLE_LOGS` is where the logs are). `ANALYSIS_PARTY=1` judges
  everybody in the logs, for the jobs their own player doesn't have; with `same` as a third argument theirs then takes the speed we guessed.
  `ANALYSIS_THEIRS=1` gives ours their one difference below.

Where ours is meant to differ:
- Below level 100 they still use level 100's worth of speed, 20 % for every monk and 13 % for Fuka. Ours are the level's own.
- They count anything the game calls targetable as an enemy, a treasure coffer too, and what an enemy does to another as a sign that it can be hit.
- They end Army's Paeon when anybody of the party walks out of it. Ours ends when the bard loses it.
- Enchanted Moulinet Deux and Trois are 1.5 s and Tendo Kaeshi Setsugekka 2.5 s, as the game has them and real logs show; theirs are longer.
- The global cooldown of Gnashing Fang, Drill, Soul Slice and a few others gets shorter with skill speed, as in real logs. Theirs does not.
- A guessed speed (a log without the player's stats) is kept between 2.0 and 2.5 s.
- They add actions they think happened before the pull. Ours has the lines from before it.
- A boss that is taken away between two phases without a word (Dancing Mad) pauses our clock until the next one is there. Theirs runs on.
- Our pulls end with the wipe; on FFLogs they go on for four to six seconds.
