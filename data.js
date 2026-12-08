// ALL HARD-CODED DATA (no backend, no DB). Proof of concept.

const USER = {
  name: 'Martina Riad', age: 21, weight: 70, goal: 'Lose Weight',
  memberId: 'GA-0042-MR', tier: 'GOLD', since: 'Jan 2025', email: 'martina@gymarcade.demo'
};

// helper: build history rows. reps = array of reps per set
const H = (rpt, rows) => rows.map(([date, ago, reps, weight]) => ({
  date, ago, reps, weight,
  sets: reps.length,
  bestSet: Math.max(...reps),
  totalReps: reps.reduce((a, b) => a + b, 0),
  tickets: reps.reduce((a, r) => a + Math.floor(r / rpt), 0)
}));

const MACHINES = [
  {
    id: 'speedway', name: 'Speedway Leg Curl', game: 'Leg Curl Grand Prix', muscle: 'Legs',
    img: 'assets/racing.webp', pos: 48, sprite: '🏎️', finish: '🏁', rpt: 12, startWeight: 40,
    tagline: 'Curl your legs to drive the race car all the way to the FINISH line.',
    about: 'A seated leg curl machine with a racing screen on the front panel. Your car sits at the bottom of the track and every clean rep pushes it forward.',
    how: [
      ['Sit & set up', 'Adjust the seat and the leg pad. Your red race car lights up at the bottom of the track.'],
      ['Curl to drive', 'Every full leg curl moves your car one step up the road. Slow, controlled reps give a turbo boost.'],
      ['Reach the FINISH', 'Cross the checkered line before your set ends to bank the Checkered Flag bonus.'],
      ['Collect tickets', 'Tickets are added to your pass automatically when you finish the set.']
    ],
    bonus: 'Checkered Flag: reach FINISH in a single set = +1 bonus ticket.',
    tips: [
      ['Control the return', 'Lower the pad slowly. A fast drop makes the car stall and wastes the rep.'],
      ['Hips down', 'Keep your hips pressed into the seat so the hamstrings do the work, not your back.'],
      ['Full range', 'Curl until the pad nearly touches your glutes for the turbo boost.'],
      ['Breathe', 'Exhale on the curl, inhale on the way back.']
    ],
    history: H(12, [
      ['Dec 6', '2 days ago', [36, 30, 30], 40],
      ['Dec 1', '1 week ago', [30, 28, 24], 35],
      ['Nov 24', '2 weeks ago', [24, 24, 20], 35],
      ['Nov 17', '3 weeks ago', [24, 20, 18], 30],
      ['Nov 10', '4 weeks ago', [20, 18, 15], 30]
    ])
  },
  {
    id: 'goal', name: 'Goal Leg Press', game: 'Penalty Shootout', muscle: 'Legs',
    img: 'assets/goal.webp', pos: 65, sprite: '⚽', finish: '🥅', rpt: 10, startWeight: 80,
    tagline: 'Every leg press kicks the ball toward the net. Score goals with your legs!',
    about: 'An inclined leg press with a soccer goal mounted on the frame. The ball hangs in front of the sled and flies at the net when you extend your legs.',
    how: [
      ['Load & sit', 'Pick your weight, sit back on the pad and place your feet on the plate.'],
      ['Press to shoot', 'Push the sled away. At full extension your leg "kicks" the ball into the goal.'],
      ['Keep the streak', 'Goals in a row build a streak multiplier on the scoreboard.'],
      ['Collect tickets', '10 reps = 1 ticket. Hit a 10-goal streak for the Hat-Trick bonus.']
    ],
    bonus: 'Hat-Trick: 10 goals in a row without pausing = +1 bonus ticket.',
    tips: [
      ['Feet high & wide', 'A higher foot placement works the glutes and hamstrings more.'],
      ['Do not lock out', 'Stop just before your knees fully lock. The ball still triggers.'],
      ['Back flat', 'Keep your lower back pressed into the pad through the whole set.'],
      ['Push through heels', 'Drive through your heels, not your toes.']
    ],
    history: H(10, [
      ['Dec 5', '3 days ago', [30, 25, 20], 100],
      ['Nov 28', '10 days ago', [25, 22, 20], 90],
      ['Nov 21', '2 weeks ago', [20, 20, 18], 85],
      ['Nov 14', '3 weeks ago', [20, 15, 15], 80]
    ])
  },
  {
    id: 'skee', name: 'Skee Row', game: 'Skee-Ball Row', muscle: 'Back',
    img: 'assets/skee.jpg', pos: 65, sprite: '🟡', finish: '🎯', rpt: 10, startWeight: 35,
    tagline: 'Pull the handle to roll the ball up the lane and land it in the high-score rings.',
    about: 'A seated cable row with a skee-ball lane in front of you. The harder and smoother you pull, the further the yellow ball rolls toward the scoring rings.',
    how: [
      ['Grab the handle', 'Sit tall, feet on the plate and grab the row handle. The ball waits at the start of the lane.'],
      ['Row to roll', 'Pull to your belly button. Pull power decides how far the ball rolls up the lane.'],
      ['Land the rings', 'The rings are worth 10, 20, 40, 50 and 100 points. Smooth, strong reps hit the bigger rings.'],
      ['Collect tickets', '10 reps = 1 ticket. Landing in the 100 ring gives a big bonus.']
    ],
    bonus: 'Bullseye: land in the 100 ring = +2 bonus tickets.',
    tips: [
      ['Chest up', 'Do not lean back. Keep your chest tall and pull with your elbows.'],
      ['Squeeze', 'Pause for one second with your shoulder blades squeezed together.'],
      ['Smooth wins', 'Jerky pulls send the ball into the gutter. Stay smooth.'],
      ['Neutral neck', 'Look at the target, not at the floor.']
    ],
    history: H(10, [
      ['Dec 7', 'Yesterday', [30, 28, 25], 40],
      ['Dec 2', '6 days ago', [28, 25, 22], 35],
      ['Nov 26', '2 weeks ago', [25, 22, 20], 35],
      ['Nov 19', '3 weeks ago', [20, 20, 18], 30]
    ])
  },
  {
    id: 'tower', name: 'Tower Pull Down', game: 'Tower Climb', muscle: 'Back',
    art: { emoji: '🧗', grad: 'linear-gradient(160deg,#2a4fe0,#0b1a5e)' }, pos: 50, sprite: '🧗', finish: '🏰', rpt: 10, startWeight: 45,
    tagline: 'Each pull-down climbs your hero one floor of the tower.',
    about: 'A lat pull-down machine linked to a tower screen. Your hero starts at the bottom and climbs a floor for each full-range rep.',
    how: [
      ['Lock in', 'Adjust the thigh pad so your legs are locked under it, and grab the wide bar.'],
      ['Pull to climb', 'Pull the bar to your upper chest. Your hero climbs one floor.'],
      ['Dodge falling bricks', 'Swinging or using momentum makes you miss the floor.'],
      ['Collect tickets', '10 reps = 1 ticket. Reach the rooftop for a bonus.']
    ],
    bonus: 'Rooftop: reach the top floor in one set = +1 bonus ticket.',
    tips: [
      ['Drive elbows down', 'Think about pulling your elbows into your back pockets.'],
      ['Slight lean', 'A small backward lean is fine. Do not rock.'],
      ['Stretch at top', 'Let your arms fully extend between reps for full range.'],
      ['Grip', 'Use a thumbless grip if your forearms tire first.']
    ],
    history: H(10, [
      ['Dec 4', '4 days ago', [30, 25, 20], 45],
      ['Nov 27', '11 days ago', [25, 22, 20], 40],
      ['Nov 20', '3 weeks ago', [20, 20, 15], 40]
    ])
  },
  {
    id: 'boxing', name: 'Boxing Chest Press', game: 'Boxing Arena', muscle: 'Chest',
    art: { emoji: '🥊', grad: 'linear-gradient(160deg,#e8343a,#4a0b16)' }, pos: 50, sprite: '🥊', finish: '💥', rpt: 8, startWeight: 30,
    tagline: 'Each press lands a punch. Knock out the opponent before the set ends.',
    about: 'A seated chest press with an arena screen. Every press throws a punch and drains your opponent\'s health bar.',
    how: [
      ['Gloves on', 'Sit with the handles at chest level and your back against the pad.'],
      ['Press to punch', 'Press forward to throw a punch. Full extension means a critical hit.'],
      ['Combo meter', 'Reps without a pause fill the combo meter for a knockout.'],
      ['Collect tickets', '8 reps = 1 ticket. A KO gives a bonus.']
    ],
    bonus: 'Knockout: empty the opponent\'s bar in one set = +2 bonus tickets.',
    tips: [
      ['Shoulders back', 'Pin your shoulder blades to the pad before every set.'],
      ['Wrists straight', 'Keep your wrists stacked over your elbows.'],
      ['Slow negative', 'Take 2 seconds to bring the handles back in.'],
      ['Warm up', 'Do one light set before your heavy ones.']
    ],
    history: H(8, [
      ['Dec 3', '5 days ago', [24, 20, 16], 35],
      ['Nov 26', '2 weeks ago', [20, 16, 16], 30]
    ])
  },
  {
    id: 'rocket', name: 'Rocket Shoulder Press', game: 'Rocket Launch', muscle: 'Shoulders',
    art: { emoji: '🚀', grad: 'linear-gradient(160deg,#ffc928,#c24a00)' }, pos: 50, sprite: '🚀', finish: '🌕', rpt: 12, startWeight: 25,
    tagline: 'Each press fuels the rocket. Hit full power to reach the moon.',
    about: 'A seated shoulder press connected to a rocket screen. The rocket\'s fuel tank fills with every press until liftoff.',
    how: [
      ['Fuel up', 'Sit with the handles at shoulder height and your back flat on the pad.'],
      ['Press to launch', 'Press overhead. Each rep adds fuel to the rocket.'],
      ['Reach orbit', 'A full tank launches the rocket to the moon.'],
      ['Collect tickets', '12 reps = 1 ticket. Moon landing gives a bonus.']
    ],
    bonus: 'Moon Landing: fill the fuel tank in one set = +1 bonus ticket.',
    tips: [
      ['Core tight', 'Brace your abs so you do not arch your lower back.'],
      ['Elbows forward', 'Keep your elbows slightly in front of your body.'],
      ['Do not shrug', 'Keep your shoulders down away from your ears.'],
      ['Smooth lockout', 'Stop just before your elbows fully lock.']
    ],
    history: H(12, [
      ['Nov 30', '8 days ago', [24, 20, 18], 25],
      ['Nov 23', '2 weeks ago', [20, 18, 15], 20]
    ])
  }
];

const MUSCLES = ['All', 'Back', 'Chest', 'Shoulders', 'Legs'];

const SHOP = [
  { id: 'smoothie', name: 'Protein Smoothie', sub: 'Various flavors', cost: 15, cat: 'Nutrition', emoji: '🥤', grad: 'linear-gradient(160deg,#ff7ab0,#7a1d4f)' },
  { id: 'whey', name: 'Whey Protein', sub: '1 scoop', cost: 40, cat: 'Nutrition', emoji: '🥛', grad: 'linear-gradient(160deg,#ffc928,#6b3a00)' },
  { id: 'bar', name: 'Energy Bar', sub: 'Choc / peanut', cost: 10, cat: 'Nutrition', emoji: '🍫', grad: 'linear-gradient(160deg,#a8622b,#3a1a06)' },
  { id: 'gloves', name: 'Workout Gloves', sub: 'S / M / L', cost: 30, cat: 'Accessories', emoji: '🧤', grad: 'linear-gradient(160deg,#4a73ff,#0b1a5e)' },
  { id: 'shaker', name: 'Gym Shaker', sub: '700 ml', cost: 25, cat: 'Accessories', emoji: '🍶', grad: 'linear-gradient(160deg,#9aa6c8,#2a3560)' },
  { id: 'towel', name: 'Gym Towel', sub: 'Quick dry', cost: 20, cat: 'Accessories', emoji: '🏖️', grad: 'linear-gradient(160deg,#2a8fe0,#0b2a5e)' },
  { id: 'bands', name: 'Resistance Band Set', sub: '3 levels', cost: 35, cat: 'Accessories', emoji: '🪢', grad: 'linear-gradient(160deg,#e8343a,#4a0b16)' },
  { id: 'tshirt', name: 'Gym Arcade T-Shirt', sub: 'Logo tee', cost: 60, cat: 'Apparel', emoji: '👕', grad: 'linear-gradient(160deg,#2a4fe0,#0a1440)' },
  { id: 'cap', name: 'Arcade Cap', sub: 'One size', cost: 45, cat: 'Apparel', emoji: '🧢', grad: 'linear-gradient(160deg,#e8343a,#5a0f16)' },
  { id: 'daypass', name: 'Friend Day Pass', sub: 'Bring a friend', cost: 50, cat: 'Perks', emoji: '🎟️', grad: 'linear-gradient(160deg,#ffc928,#7a4a00)' },
  { id: 'massage', name: 'Massage Gun Session', sub: '15 minutes', cost: 80, cat: 'Perks', emoji: '💆', grad: 'linear-gradient(160deg,#4acfa0,#0b3a3a)' },
  { id: 'pt', name: 'Personal Training', sub: '1 session', cost: 120, cat: 'Perks', emoji: '🏋️', grad: 'linear-gradient(160deg,#ffc928,#e8343a)' }
];
const SHOP_CATS = ['All', 'Nutrition', 'Accessories', 'Apparel', 'Perks'];

const QUESTS = [
  { id: 'sets', title: 'Complete 3 sets today', target: 3, reward: 5 },
  { id: 'mach', title: 'Try 2 different machines', target: 2, reward: 5 },
  { id: 'pb', title: 'Set a new personal best', target: 1, reward: 10 }
];
