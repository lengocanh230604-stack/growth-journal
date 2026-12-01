// Skill-plan template: goal -> weekly cycle -> ONE task a day (with a link) -> log + streak.
// A preset = one object. Add a new skill = add a preset here (or tap "Other skill" in Tracks and type it in).
// days: Monday first. Each day has tasks[]; the week number picks one, so the same weekday changes each week.
// A day with no tasks = rest day. {next} = the next unticked step of the track; {dare} = next Darebee Foundation day.
// target = practice days a week that keep the streak going. fields: things to log (all = every day, or by weekday 0-6).
// Every link checked 1 Dec 2026 (all free).
const YT = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
const LINKS = {
  bc: 'https://takeielts.britishcouncil.org/prepare',
  idp: 'https://ielts.idp.com/prepare/article-free-practice-tests',
  org: 'https://ielts.org/take-a-test/preparation-resources/sample-test-questions',
  wi: 'https://writeandimprove.com/',
  liz2: 'https://ieltsliz.com/ielts-speaking-part-2-topics/',
  lizW: 'https://ieltsliz.com/ielts-writing-task-2/',
  e2: 'https://www.youtube.com/@E2IELTS',
  ted: 'https://www.ted.com/talks',
  dare: 'https://darebee.com/programs/foundation-program.html',
  dareStart: 'https://darebee.com/workouts/start-here-workout.html',
  dareTotal: 'https://darebee.com/workouts/total-body-workout.html',
  ntc: 'https://www.nike.com/ntc-app',
};
const CUE = ['a time you helped someone through a difficult situation', 'a skill you learned as an adult that was hard at first', 'a place in your city that has changed a lot',
  'a piece of advice that changed how you act', 'a decision you made that other people disagreed with', 'a time you had to adapt to a new culture or new rules'];
const ESSAY = ['Some people think young offenders should do community service instead of going to prison. Discuss both views and give your opinion.',
  'Governments should spend more money preventing problems (crime, illness) than fixing them. To what extent do you agree?',
  'More people now work from home. Do the advantages outweigh the disadvantages?',
  'Social media does more harm than good to young people\'s mental health. To what extent do you agree?',
  'Many international students stay to work in the country where they studied. What are the causes, and what are the effects?',
  'Universities should teach practical work skills rather than theory. Discuss both views and give your opinion.'];
const TED = ['psychology', 'education', 'health', 'society', 'technology', 'work'];
const SAT = [['Listening', 30], ['Reading', 60], ['Writing (Task 1 + Task 2)', 60], ['Speaking (all 3 parts, record yourself)', 15]];
const rot = (arr, f) => arr.map(f); // one task per item; the week picks which one

const PLANS = {
  english: {name: 'English: IELTS 8–8.5', short: 'English', icon: '✎', target: 5, match: /IELTS/i,
    note: 'From 6.5 to 8–8.5. Every task is at band 8 level and timed: academic words, complex sentences, real test time. Sunday you log your bands.',
    links: [['British Council IELTS Ready (free prep)', LINKS.bc], ['IDP free practice tests', LINKS.idp], ['IELTS.org official sample questions', LINKS.org], ['Cambridge Write & Improve (free essay feedback)', LINKS.wi], ['IELTS Liz (free lessons, model answers)', LINKS.lizW], ['E2 IELTS (YouTube)', LINKS.e2]],
    days: [
      {d: 'Speaking', tasks: rot(CUE, c => ({t: `Part 2: talk 2 min about ${c}. 1 min to plan, record it, listen back, then re-record once with fewer pauses and 2 linking phrases. Compare with a band 8 model.`, min: 20, url: LINKS.liz2, link: 'IELTS Liz Part 2'}))},
      {d: 'Writing', tasks: rot(ESSAY, q => ({t: `Task 2 in 40 min, 270+ words: "${q}" Then paste it into Write & Improve and fix every flagged sentence.`, min: 50, url: LINKS.wi, link: 'Write & Improve'}))},
      {d: 'Listening', tasks: rot(TED, t => ({t: `One TED talk on ${t} (10–15 min), no subtitles. Write a 150-word summary in 20 min, then check the transcript for 5 words you missed.`, min: 35, url: LINKS.ted, link: 'TED talks'}))},
      {d: 'Reading', tasks: [{t: 'One Academic reading passage in 20 min, strict. Mark it; for every wrong answer write why (missed paraphrase? ran out of time?).', min: 30, url: LINKS.idp, link: 'IDP practice tests'},
        {t: 'One Academic reading passage in 20 min, strict (IELTS.org sample). Underline 10 academic words you would not use yet.', min: 30, url: LINKS.org, link: 'IELTS.org samples'}]},
      {d: 'Words + speaking with Muse', tasks: [{t: 'Take 10 academic collocations from this week. Write 5 complex sentences (although…, which…, had I…, passive, long noun phrase). Then a Part 2 with Muse using 3 of them: ask Muse to score you strictly and log it.', min: 30, url: LINKS.e2, link: 'E2 IELTS'}]},
      {d: 'Full timed section', tasks: rot(SAT, ([s, m]) => ({t: `One full ${s} section under real test time (${m} min). No pausing. Mark it and write the band.`, min: m, url: LINKS.idp, link: 'IDP practice tests'}))},
      {d: 'Review + log', tasks: [{t: 'Review the week (20 min): log your band for each skill below, write your 3 repeat mistakes, pick next week\'s weakest skill.', min: 20, url: LINKS.bc, link: 'IELTS Ready'}]},
    ],
    fields: {4: [['muse', 'Muse\'s feedback on today\'s Part 2 (paste it here)']], 6: [['L', 'Listening band'], ['R', 'Reading band'], ['W', 'Writing band'], ['S', 'Speaking band'], ['note', '3 repeat mistakes']]}},

  gym: {name: 'Home workouts', short: 'Workout', icon: '♡', target: 3, match: /home workout|workout|gym/i,
    note: 'Honest rule: you cannot burn belly fat from one spot (no "100 sit-ups" fix). It comes down with full-body strength + cardio + food + sleep, kept up for months. 3 sessions a week keeps the streak; 5 is the plan. No equipment.',
    links: [['Darebee Foundation: 30 days, no equipment, free', LINKS.dare], ['Darebee Start Here workout', LINKS.dareStart], ['Darebee Total Body workout', LINKS.dareTotal], ['Nike Training Club app (free)', LINKS.ntc], ['Fitness Blender (YouTube)', 'https://www.youtube.com/@fitnessblender'], ['HASfit (YouTube)', 'https://www.youtube.com/@HASfit']],
    days: [
      {d: 'Strength + cardio', tasks: [{t: 'Darebee Foundation Day {dare} (easiest level is fine).', min: 25, url: 'dare', link: 'Open Day {dare}', dare: 1}]},
      {d: 'Rest', tasks: []},
      {d: 'Strength + cardio', tasks: [{t: 'Darebee Foundation Day {dare}.', min: 25, url: 'dare', link: 'Open Day {dare}', dare: 1}]},
      {d: 'Cardio', tasks: [{t: 'Low-impact cardio 20–30 min with Fitness Blender or HASfit (no jumping needed).', min: 25, url: YT('Fitness Blender low impact cardio 30 minute'), link: 'Find a video'}]},
      {d: 'Strength + cardio', tasks: [{t: 'Darebee Foundation Day {dare}.', min: 25, url: 'dare', link: 'Open Day {dare}', dare: 1}]},
      {d: 'Full body', tasks: [{t: 'One 20–30 min bodyweight workout in the Nike Training Club app (free), or the Darebee Total Body workout.', min: 30, url: LINKS.ntc, link: 'Nike Training Club'}]},
      {d: 'Rest', tasks: []},
    ],
    fields: {all: [['food', 'Food today (one line: what helped, what didn\'t)'], ['sleep', 'Sleep last night (hours)']], 6: [['waist', 'Waist (cm, optional, once a week)']]},
    goal: () => g('health', 'Home workouts: 3+ a week for 8 weeks', 'At least 3 sessions every week for 8 weeks in a row (the streak shows it), plus a food/sleep note most days.', '2027-02-28',
      'Health and less belly fat. That comes from whole-body work + food + sleep, not sit-ups.', [
      st('Start small', '2026-12-14', ['Clear a 2 × 2 m space and put a towel there', 'Do the Darebee Start Here workout once (easiest level)', 'Put 3 workout times in the calendar']),
      st('Foundation program', '2027-01-31', ['Finish Darebee Foundation Day 10', 'Finish Day 20', 'Finish Day 30']),
      st('Keep it going', '2027-02-28', ['Try one Nike Training Club bodyweight workout', 'Look back at 8 weeks of notes: what helped food and sleep most?'])])},

  swim: {name: 'Swimming', short: 'Swim', icon: '≈', target: 2, match: /swim/i,
    note: 'Two pool visits a week. Each visit = the next step of your swim track. Public pools with lifeguards: Parap, Casuarina, Nightcliff.',
    links: [['Beginner adult swim videos (YouTube)', YT('adult beginner swimming lesson breathing')]],
    days: [{d: 'Rest', tasks: []},
      {d: 'Pool', tasks: [{t: 'Pool 30 min: {next}', min: 30, url: YT('adult beginner swimming lesson'), link: 'Watch how first'}]},
      {d: 'Rest', tasks: []},
      {d: 'Breathing', tasks: [{t: 'Watch one 5-min beginner breathing video, then 10 breaths face-in in a sink or bath (blow bubbles out).', min: 15, url: YT('adult beginner swimming breathing drill'), link: 'Find a video'}]},
      {d: 'Rest', tasks: []},
      {d: 'Pool', tasks: [{t: 'Pool 30 min: {next}', min: 30, url: YT('adult beginner swimming lesson'), link: 'Watch how first'}]},
      {d: 'Rest', tasks: []}],
    fields: {1: [['m', 'Furthest without stopping (m)']], 5: [['m', 'Furthest without stopping (m)']]},
    goal: () => g('skills', 'Swim 25 m freestyle without stopping', 'One full length of a 25 m pool, no standing, no noodle.', '2027-03-31', 'Be safe and relaxed in the water.',
      [st('Feel safe in water', '', ['Walk across the shallow end and back', 'Blow bubbles with face in, 10 times']), st('Float and kick', '', ['Back float with a noodle, 20 s', 'Kick 10 m with a kickboard']), st('Swim', '', ['Swim 10 m freestyle', 'Swim 25 m without stopping'])])},

  skate: {name: 'Ice skating', short: 'Skate', icon: '❄', target: 1, match: /skat/i,
    note: 'One rink session a week, plus 10 minutes of balance at home. Darwin Ice Skating Centre is in Eaton.',
    links: [['Darwin Ice Skating Centre (session times)', 'https://www.darwiniceskating.com.au/'], ['Beginner skating videos (YouTube)', YT('ice skating for beginners first time')]],
    days: [{d: 'Rest', tasks: []}, {d: 'Rest', tasks: []},
      {d: 'Balance at home', tasks: [{t: 'Balance 10 min: stand on one leg 30 s each side × 3, then 10 slow "skating knees" squats.', min: 10, url: YT('off ice balance exercises beginner skaters'), link: 'Find a video'}]},
      {d: 'Rest', tasks: []}, {d: 'Rest', tasks: []},
      {d: 'Rink', tasks: [{t: 'Rink public session: {next}', min: 60, url: 'https://www.darwiniceskating.com.au/', link: 'Session times'}]},
      {d: 'Rest', tasks: []}],
    goal: () => g('skills', 'Ice skating: one full lap without the wall', 'One full lap of the Darwin rink with hands off the wall.', '2027-02-28', 'Fun and new.',
      [st('Session 1', '', ['Practise falling and getting up 3 times', 'One full lap holding the wall']), st('Sessions 2–3', '', ['Glide on two feet for 3 m', 'One full lap without the wall'])])},

  cooking: {name: 'Cooking', short: 'Cook', icon: '◍', target: 2, match: /cook/i,
    note: 'Pick on Monday, cook twice a week. The Kitchen counts the dishes.',
    links: [],
    days: [{d: 'Plan', tasks: [{t: 'Pick 3 dinners in the Kitchen (★ pin them) and write the shopping list.', min: 10, kitchen: 1}]},
      {d: 'Rest', tasks: []},
      {d: 'Cook something new', tasks: [{t: 'Cook one dish you have not cooked yet, then tap "I cooked this" in the Kitchen.', min: 40, kitchen: 1}]},
      {d: 'Rest', tasks: []}, {d: 'Rest', tasks: []},
      {d: 'Cook it again, faster', tasks: [{t: 'Cook a dish you already made, and time yourself: beat last time.', min: 40, kitchen: 1}]},
      {d: 'Rest', tasks: []}],
    goal: () => g('skills', 'Cook 8 different dishes this month', '8 dishes ticked "I cooked this" in the kitchen.', '', 'Eat well after long work days.', [], 'kitchen')},

  driving: {name: 'Driving', short: 'Drive', icon: '◎', target: 2, match: /driv/i,
    note: 'Edit the goal to what you need (manual car, highway, parking). Always with a full-licence driver when you need one.',
    links: [['NT.GOV.AU: getting your driver licence + road rules', 'https://nt.gov.au/driving/licence/getting-an-nt-licence/get-your-driver-licence']],
    days: [{d: 'Rest', tasks: []},
      {d: 'Theory', tasks: [{t: 'Watch one short lesson on today\'s skill (clutch, hill start, parking), 15 min. Write the 3 steps down.', min: 15, url: YT('manual car driving lesson beginner clutch control'), link: 'Find a lesson'}]},
      {d: 'Rest', tasks: []},
      {d: 'Practice drive', tasks: [{t: 'Practice drive 30 min in a quiet car park: {next}', min: 30}]},
      {d: 'Rest', tasks: []},
      {d: 'Practice drive', tasks: [{t: 'Practice drive 30 min: {next}', min: 30}]},
      {d: 'Rest', tasks: []}],
    goal: () => g('skills', 'Driving: 30 calm minutes in a manual car (edit me)', '30 minutes on normal roads with no stalls and a calm head.', '2027-03-31', 'Freedom to get around Darwin.',
      [st('Car park', '', ['Clutch bite point: move off and stop 10 times', 'Smooth gear changes 1-2-3']), st('Quiet roads', '', ['Hill start without rolling back', '20 min on quiet roads']), st('Normal roads', '', ['30 min on normal roads, no stalls'])])},

  other: {name: 'New skill', short: 'Practice', icon: '✦', target: 3, match: /^$/,
    note: 'Your own skill. Change the days below to what you will really do.',
    links: [],
    days: [{d: 'Practice', tasks: [{t: 'Practise 20 min: {next}', min: 20}]}, {d: 'Rest', tasks: []}, {d: 'Practice', tasks: [{t: 'Practise 20 min: {next}', min: 20}]}, {d: 'Rest', tasks: []},
      {d: 'Practice', tasks: [{t: 'Practise 20 min: {next}', min: 20}]}, {d: 'Rest', tasks: []}, {d: 'Review', tasks: [{t: 'Look back at the week (5 min): what got easier? Write one line.', min: 5}]}],
    goal: () => g('skills', 'New skill: what exactly, how much, by when? (edit me)', '', '', '', [st('Stage 1', '', ['First real step (edit me)'])])},
};
