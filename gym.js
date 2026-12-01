// Gym video pack (Muse, 1 Dec 2026): 8 body parts, each = videos + honest notes + food card + recipe video.
// All free, no login. YouTube plays inside the journal (youtube-nocookie); TikTok opens in a new tab (short demos).
// Food lines link to Kitchen dishes by id (kitchen.js). Face → recovery food, Back → full-body food, Stretch → recovery food.
const yt = id => ({yt: id});
const tk = url => ({tk: url});
const GYM_RULES = [
  ['You cannot spot-reduce fat.', 'Training a muscle makes that muscle stronger; the fat above it only comes off with overall fat loss. In a 2011 trial, 6 weeks of ab exercises 5 days a week made the core stronger but did not change belly fat or waist size. So core work = a stronger core, not a smaller waist on its own.'],
  ['Stretching does not shrink muscle.', 'It helps flexibility and recovery and makes tight muscles look longer and more relaxed, but muscle size only changes when the training load changes.'],
  ['Women don\'t bulk up easily.', 'Big muscles need heavy progressive overload, extra food and a lot of time. Light weights and bodyweight work tone, they don\'t bulk.'],
];
const GYM_WORRIES = [
  ['Bulky calves', 'Heavy calf raises, sprinting, hill/stair work, walking on toes in heels', 'Flat walking, swimming, easy cycling, light legs, daily calf stretch'],
  ['Thick waist', 'Heavy weighted side bends / oblique machines', 'Bodyweight core work; skip heavy loaded side-bending'],
  ['Bulky traps / shoulders', 'Heavy shrugs, heavy overhead pressing, upright rows', 'Light weights, higher reps, Pilates-style arm work'],
  ['Overly muscular arms', 'Heavy progressive arm training + eating a surplus', '1–3 lb weights or bodyweight, higher reps'],
  ['"Manly" look in general', 'Very hard to get by accident: women have far less testosterone', 'Light/bodyweight training tones; the worry is bigger than the risk'],
];
const GYM_FORMULA = 'Light resistance + higher reps + full range of motion + low-impact cardio + stretch after every session + overall (not targeted) fat loss through food and sleep. No exercise removes fat from one chosen spot.';
const GYM_FOOD = {
  core: {t: 'Belly / core days: light before, gentle after', note: 'Core work on a full, heavy stomach is uncomfortable: small, soft meal before, proper meal after.',
    items: [['Small bowl of cháo gà (chicken congee) before training', 'Warm, soft, light enough not to slosh around.', 'chaoga'],
      ['Light canh chua (sour fish soup)', 'Broth-based and tangy; gentle protein that does not sit heavy.', 'canhchuaca'],
      ['Soft egg or steamed egg with a little rice after', 'Easy to digest, simple protein.', 'chatrung']],
    video: ['Don\'t Make Fish Soup Until You See This Canh Chua Cá', 'Dr Andrew Doan', 'CtjcjjT0eCI']},
  legs: {t: 'Leg days: protein + carbs to refuel', note: 'Legs are big muscles: a proper rice meal with protein afterwards.',
    items: [['Chicken with rice (e.g. gà kho gừng + rice)', 'Rice tops energy back up; chicken for recovery.', 'gakhogung'],
      ['Fried fish with rice and a soup on the side', 'Fish for protein, rice for carbs, soup for water.', 'cachiennuocmam'],
      ['Tofu in tomato sauce with rice', 'Lighter plant-based protein + carb plate.', 'dauhusotca']],
    video: ['Yakitori Chicken One-Pot Rice! High-Protein & Delish Weeknight Dinners', 'Japanese Cooking Channel', 'ReJdChpQZ7E']},
  arms: {t: 'Arm days: simple protein, easy to make', note: 'No special diet: a satisfying protein meal you can be bothered to cook.',
    items: [['Eggs + tofu (e.g. tofu omelette or steamed egg)', 'Two cheap gentle proteins in one pan.', 'trungchien'],
      ['Rice + fish (fried fish or a fish soup)', 'Protein and carbs without fuss.', 'cachiennuocmam'],
      ['Chicken with rice or noodles (leftovers are fine)', 'Warm and filling, little cooking.', 'gaxaosa']],
    video: ['Add 3 eggs to tofu is so delicious! A simple, quick, and cheap breakfast recipe', 'Helly\'s Simple Recipe', 'prQABphetvQ']},
  glutes: {t: 'Glute days: protein + carbs, same as legs', note: 'Heavy lower-body work: a generous rice meal with a good protein portion.',
    items: [['Chicken rice bowl with vegetables', 'Carbs for energy, protein for the muscles you just used.', 'gakhogung'],
      ['Fish with rice and a light soup', 'Satisfying, not heavy.', 'cachiennuocmam'],
      ['Tofu in tomato sauce + a boiled egg, with rice', 'Plant-based protein + carbs together.', 'dauhusotca']],
    video: ['This Addictive High-Protein Chicken Breast Rice Bowl Slaps!', 'Japanese Cooking Channel', 'xYS6IXIEC_8']},
  full: {t: 'Full-body days: a big balanced meal (batch cooking helps)', note: 'A bit of everything: protein, rice and vegetables together. Cook once, eat well for days.',
    items: [['A full plate: chicken or fish, rice, vegetables', 'The "bit of everything" plate.', 'raumuong'],
      ['Soup + rice, e.g. sinigang or tinola', 'Brothy, warming, protein included, one pot.', 'tinola'],
      ['Meal-prep base: cooked chicken/fish, rice, vegetables for the week', 'Cook once, no deciding on busy days.', 'sinigangisda']],
    video: ['How I Cook 20 Healthy Meals in 1 HOUR', 'Brian Lagerstrom', 'LzWb_P4lYgA']},
  rest: {t: 'Recovery / stretch days: water + protein, easy and kind', note: 'Gentle, comforting food and plenty to drink. Don\'t skip meals on rest days.',
    items: [['A big nourishing soup: canh chua or cháo gà', 'Hydrating and warm; fish or chicken covers protein.', 'canhchuaca'],
      ['Soft eggs: egg with congee, or steamed egg with tofu', 'Gentle protein when you don\'t feel like cooking.', 'canhtrung'],
      ['Fruit, water and a normal meal (rice + protein + vegetables)', 'Your body is still recovering.', 'chaoga']],
    video: ['Healthy Chickpea Soup Recipe for Weakness & Energy | Winter Soup', 'The Mughal Ways', 'y_Uy2K4bSbI']},
};
const GYM = {
  belly: {n: 'Belly', title: 'Belly / core: a stronger core', food: 'core', v: [
      ['10 MIN BEGINNER AB WORKOUT // No Equipment', 'Pamela Reif', yt('1f8yoFFdkcY'), '~10 min', 'Floor follow-along, 30 s per move: crunches, heel touches, Russian twists, planks, bicycle crunches.'],
      ['5 MIN DAILY ABS WORKOUT - At Home Total Core Routine', 'MadFit', yt('6UWcaE8rR68'), '~5 min', 'Short daily core; good starter or add-on.'],
      ['5 MIN FULL BODY COOL DOWN STRETCHES', 'MadFit', yt('gfzC9XMEypg'), '~5 min', 'Gentle cool-down after any core workout.'],
      ['FULL ABS (BEGINNER)', 'StrongWithRoman', tk('https://www.tiktok.com/@romantrains/video/7577833006724074774'), '~14 s', '5 moves with reps on screen: knee tucks, heel taps, crunch reach, flutter kicks, plank to knee.']],
    how: '2–3 times a week is enough. Start with the 5-min MadFit, build to the 10-min Pamela Reif. Breathe out on the effort, keep the lower back gently pressed to the mat, stop if the lower back hurts (the hips are taking over).',
    avoid: 'No core work on a full stomach. Hands support the head, they don\'t pull the neck. Skip heavy weighted side bends / oblique machines: they can thicken the waist.',
    honest: 'These build core strength. A flatter-looking stomach comes from overall fat loss + a strong core + good posture. No video or food "melts belly fat".'},
  face: {n: 'Face', title: 'Face: relax, tone, de-puff', food: 'rest', v: [
      ['Face Yoga Workout For Naturally Glowing & Healthy Skin | 15 Min Daily', 'Yoga With Kamya', yt('-A1OmygCUTQ'), '~15 min', 'Cheeks, jawline, double chin, forehead, under-eyes + gentle massage; no products.'],
      ['Don\'t Let Your Face Sag! 10 Face Yoga Moves for Jawline, Cheeks & Neck', 'Reborn Face Method', yt('EMDaQeg1KVM'), '~8 min', 'Jawline lifts, cheek massage, neck stretches, tongue exercises, temple lift, tapping.'],
      ['Expert Daily Face Lymphatic Drainage Routine', 'Kelly Sturm, PT, DPT', yt('cRgJEkUeE4Y'), '~5 min', 'Gentle drainage; best as a relaxing finish.'],
      ['One powerful face yoga move to lift & sculpt', 'Face Yoga by Sevil', tk('https://www.tiktok.com/@face.yoga.by.sevil/video/7606412697847991574'), '~26 s', 'Palm pressure from jaw corner to the jaw joint, 30 s per side.']],
    how: '5–10 minutes a day is plenty (the 8-min routine, or the 5-min drainage to wind down). Clean hands, a little moisturiser so fingers glide. Gentle around the eyes.',
    avoid: 'Don\'t press hard, pull skin down or clench the jaw hard: it can irritate the jaw joint (TMJ). Skip anything that hurts.',
    honest: 'Evidence is thin: one small 2018 study (16 women finished, no control group) on looking younger, not slimmer. Think relaxation, tone, circulation, de-puffing. Less salt and alcohol and better sleep change a puffy face faster.'},
  legs: {n: 'Legs', title: 'Legs: lean, not bulky', food: 'legs', v: [
      ['10 MIN INNER THIGH WORKOUT || Pilates For Strong & Toned Legs', 'Move With Nicole', yt('9ptOwnTdXnY'), '~10 min', 'Slow mat Pilates for inner thighs, legs, glutes. No jumping.'],
      ['15 MIN AT HOME LEG/BUTT/THIGH WORKOUT (No Equipment)', 'MadFit', yt('aCa8R9II8F0'), '~15 min', 'Bodyweight squats, lunges, calf raises; tones without heavy weights.'],
      ['10 Min. Post Leg Day Stretch (Follow Along, No Talking)', 'Julia Reppel', yt('x21ZTC07FOw'), '~10 min', 'Lower back, hip flexors, quads, hamstrings, glutes, calves.'],
      ['20 min Pilates legs sculpt', 'Sara | Yoga & Pilates', tk('https://www.tiktok.com/@s.z.movement/video/7632968611790867720'), '~26 s clip', 'Slow Pilates leg sequence; repeat 2–3× for the full routine.']],
    how: '2–3 times a week. Favour the slow Pilates routines. Always finish with the 10-min leg stretch, and stretch calves daily (wall calf stretch, 30 s a leg). Walk, swim or cycle on flat ground on other days.',
    avoid: 'For lean legs skip heavy weighted calf raises, sprinting, hill running, stair machines and lots of jumping. Avoid walking on the balls of your feet in heels all day.',
    honest: 'Stretching makes tight muscles look longer but doesn\'t shrink them. The lean look = not overloading calves + overall fat loss + staying stretched. Genetics decide a lot: aim for the leanest version of your legs.'},
  arms: {n: 'Arms', title: 'Arms: toned, not bulky', food: 'arms', v: [
      ['10 MIN UPPER BODY WORKOUT - Back, Arms & Chest / No Equipment', 'Pamela Reif', yt('DHOPWvO3ZcI'), '~10 min', 'Light, toning upper-body follow-along.'],
      ['10 MIN SLIM & TONE ARMS | Daily Pilates Workout Routine', 'Kassie Dean', yt('Hb8glsuFXQU'), '~10 min', 'Low-impact bodyweight Pilates for biceps, triceps, shoulders, upper back.'],
      ['10 MIN Shoulder Mobility & Upper Back Stretch for Tight Shoulders', 'Master Flex', yt('J0eXWBsH8Jo'), '~10 min', 'Floor stretch. The band part at 9:34: skip it or use a towel.'],
      ['Simple lean pilates arm workout', 'Amelia Coggin', tk('https://www.tiktok.com/@ameliacoggin/video/7383405899009838378'), '~34 s', '1–3 lb weights only; 2–3 rounds.']],
    how: '2 times a week. Light weights (1–3 lb) or bodyweight Pilates. Higher reps, slow, full range. Finish with the shoulder stretch.',
    avoid: 'Heavy overhead pressing, heavy shrugs and upright rows if you don\'t want bulky traps/shoulders. Don\'t grip so hard your neck tenses.',
    honest: 'Toned arms = a little muscle + low enough body fat to see it. Light work is enough for this look.'},
  glutes: {n: 'Glutes', title: 'Glutes', food: 'glutes', v: [
      ['8 MIN GLUTES ONLY WORKOUT AT HOME | NO EQUIPMENT', 'MadFit', yt('A5LzbU6WxGg'), '~8 min', 'Bridges, pulses, fire hydrants, donkey pulses; no squats or lunges, kind on knees.'],
      ['10 Min Pilates Glutes at Home | No Equipment, All Levels', 'Lilly Sabri', yt('dqivno56HL4'), '~10 min', 'Slow floor Pilates: frog pumps, bridges, side leg lifts.'],
      ['Curtsy lunges for outer glutes and inner thighs', '@carolegymlife', tk('https://www.tiktok.com/@carolegymlife/video/7599960509160410388'), '9 s', 'One move, 25 reps a side; a quick add-on.'],
      ['If your hips always feel tight, try this', '@synermuscle', tk('https://www.tiktok.com/@synermuscle/video/7632484637335391519'), '<1 min', 'Pigeon-style fold for glutes, deep hip rotators and groin.']],
    how: '2 times a week. Start with the 8-min MadFit, then the Lilly Sabri Pilates. Squeeze at the top of each bridge, move slowly, stretch hips after.',
    avoid: 'Don\'t let your lower back arch to "help": if your back hurts, the glutes aren\'t working. No need to jump to heavy weights.',
    honest: 'Glutes respond well to bodyweight work, but visible change takes weeks of consistency.'},
  back: {n: 'Back & Posture', title: 'Back & posture', food: 'full', v: [
      ['The PERFECT 10 Minute Daily Posture Routine (FIX YOUR SIT!)', 'Jeremy Ethier', yt('RqcOCBb4arc'), '~10 min', 'Two 5-min routines for rounded shoulders, forward head and desk posture.'],
      ['5 Stretches For Elite Posture (87 Sec)', 'Bob & Brad (physical therapists)', yt('jrTJo3uohI0'), '87 s routine', 'Hip flexors, shoulders and neck: the three areas behind slouching.'],
      ['Fix Your Posture & End Back Pain (Seated!)', '@rustam_health', tk('https://www.tiktok.com/@rustam_health/video/7570375693637307670'), '~1–2 min', 'Fully seated desk routine.'],
      ['My 2nd best stretch to release lower back tension', 'Rémy Tortosa', tk('https://www.tiktok.com/@remytortosa/video/7618570522837961987'), '<1 min', 'One gentle lower-back release, 30 s a side; don\'t force it.']],
    how: 'The Jeremy Ethier 10-min routine is a daily habit: the most useful one here for someone who sits and studies. The 87-second routine fits between study sessions; the seated one fits a desk break.',
    avoid: 'Never force a stretch, especially the lower back. See a physio if pain shoots down a leg, or numbness or tingling appears.',
    honest: 'Posture improves with daily consistency, not intensity. Two minutes a day beats 30 minutes once a month.'},
  full: {n: 'Full Body', title: 'Full body', food: 'full', v: [
      ['20 min FULL BODY Workout for TOTAL BEGINNERS (No Equipment)', 'MadFit', yt('H2U3HwAyBXg'), '~20 min', 'Follow-along, no jumping: warm-up, squats, bridges, crunches.'],
      ['Full Body Beginner Workout', 'StrongWithRoman', tk('https://www.tiktok.com/@romantrains/video/7624570605739773216'), '~21 s', '7 moves, 2–3 sets × 10–15 reps: the busy-day circuit.'],
      ['15 Min. Full Body Stretch | Daily Routine | DAY 7', 'Mady Morrison', yt('g_tea8ZNk5A'), '~15 min', 'Head-to-toe stretch; music only, follow visually.']],
    how: '2–3 times a week on non-consecutive days. MadFit 20 min is the main session; the TikTok circuit is the busy-day version. Always finish with a stretch.',
    avoid: 'Not every day: muscles need a rest day to get stronger. Don\'t skip the warm-up.',
    honest: ''},
  stretch: {n: 'Stretch', title: 'Stretching / cool-down', food: 'rest', v: [
      ['5 Minute Full Body Stretch | Total Body Yoga', 'Yoga With Adriene', yt('Kvoq4luIYVc'), '~5 min', 'Gentle guided stretch with breathing; quick cool-down or daily reset.'],
      ['10 MIN COOL DOWN ROUTINE - slow workout, suitable for nighttime', 'Pamela Reif', yt('QfAY5JsB7qY'), '~10 min', 'Slow strength + stretching; after a workout or before bed.'],
      ['5 min MORNING MOBILITY for beginners', 'Sara | Yoga & Pilates', tk('https://www.tiktok.com/@s.z.movement/video/7636498037006814485'), '~31 s', '6 gentle morning exercises for stiffness and posture.']],
    how: 'After every workout (5 min Adriene or 10 min Pamela), plus the 5-min morning mobility as a daily habit. Hold each stretch about 30 s, breathe normally, never bounce.',
    avoid: 'Don\'t stretch cold muscles hard first thing (the morning routine is gentle on purpose). Mild tension is the limit, never pain.',
    honest: 'Stretching helps flexibility, stiffness and recovery. It doesn\'t burn meaningful fat or "detox" anything: it\'s maintenance, and that\'s the point.'},
};
