/* FitPath reference data: countries, foods, health conditions, exercises. */
(function (G) {
  const FP = G.FP = G.FP || {};

  // [country, cuisine]  SA South Asian, WE Western, ME Middle Eastern, EA East/Southeast Asian, AF African
  FP.COUNTRIES = [
    ['India', 'SA'], ['Pakistan', 'SA'], ['Bangladesh', 'SA'], ['Sri Lanka', 'SA'], ['Nepal', 'SA'],
    ['United States', 'WE'], ['United Kingdom', 'WE'], ['Canada', 'WE'], ['Australia', 'WE'], ['New Zealand', 'WE'],
    ['Ireland', 'WE'], ['Germany', 'WE'], ['France', 'WE'], ['Netherlands', 'WE'],
    ['United Arab Emirates', 'ME'], ['Saudi Arabia', 'ME'], ['Qatar', 'ME'], ['Kuwait', 'ME'], ['Oman', 'ME'], ['Egypt', 'ME'],
    ['Singapore', 'EA'], ['Malaysia', 'EA'], ['Indonesia', 'EA'], ['Philippines', 'EA'], ['China', 'EA'], ['Japan', 'EA'],
    ['Nigeria', 'AF'], ['Ghana', 'AF'], ['Kenya', 'AF'], ['South Africa', 'AF'],
    ['Other', 'WE']
  ];
  FP.CUISINE_NAME = { SA: 'South Asian', WE: 'Western', ME: 'Middle Eastern', EA: 'East & Southeast Asian', AF: 'African' };

  FP.DIETS = [
    ['veg', 'Vegetarian (milk & curd OK)'], ['egg', 'Eggetarian'], ['nonveg', 'Non-vegetarian'],
    ['pesc', 'Pescatarian (fish, no meat)'], ['vegan', 'Vegan'], ['jain', 'Jain']
  ];
  FP.ALLERGIES = [['dairy', 'Dairy / lactose'], ['gluten', 'Gluten / wheat'], ['nuts', 'Nuts & peanuts'], ['egg', 'Egg'], ['soy', 'Soy'], ['seafood', 'Fish & seafood']];

  // Food: [cuisine, slot, name, kcal per serving, class, tags, cost 1-3]
  // class: vg vegan, v lacto-veg, e egg, f fish, n meat. tags: dairy gluten nuts soy root highgi salty redmeat hp
  FP.FOODS = [
    // South Asian
    ['SA','b','Vegetable poha with peanuts',350,'vg','nuts',1],
    ['SA','b','Moong dal chilla (2) with mint chutney',320,'vg','hp',1],
    ['SA','b','Vegetable upma',330,'vg','gluten',1],
    ['SA','b','Idli (3) with sambar',360,'vg','',1],
    ['SA','b','Masala omelette (2 eggs) + 1 multigrain toast',340,'e','gluten hp',1],
    ['SA','b','Paneer bhurji + 1 roti',420,'v','dairy gluten hp',2],
    ['SA','b','Oats cooked in milk with banana',360,'v','dairy',1],
    ['SA','b','Besan chilla (2) with curd',340,'v','dairy hp',1],
    ['SA','l','2 roti + dal + mixed vegetable sabzi + salad',520,'vg','gluten',1],
    ['SA','l','1 cup brown rice + rajma + cucumber raita',560,'v','dairy',1],
    ['SA','l','Chicken curry + 1 cup rice + salad',600,'n','hp',2],
    ['SA','l','Fish curry + 1 cup rice + sautéed greens',560,'f','hp',2],
    ['SA','l','Chole + 2 roti + salad',560,'vg','gluten',1],
    ['SA','l','Curd rice + sprouts salad',480,'v','dairy',1],
    ['SA','l','Egg curry (2 eggs) + 2 roti',520,'e','gluten hp',1],
    ['SA','l','Soya chunk pulao + raita',520,'v','dairy soy hp',1],
    ['SA','l','Aloo-matar sabzi + 2 roti + dal',540,'vg','gluten root',1],
    ['SA','s','Roasted chana (40 g) + green tea',160,'vg','hp',1],
    ['SA','s','Seasonal fruit bowl',120,'vg','',1],
    ['SA','s','Sprouts chaat',180,'vg','hp',1],
    ['SA','s','Buttermilk + small handful of peanuts',200,'v','dairy nuts',1],
    ['SA','s','Boiled eggs (2)',150,'e','hp',1],
    ['SA','s','Roasted makhana (30 g)',120,'vg','',1],
    ['SA','s','Hung curd with fruit',180,'v','dairy hp',2],
    ['SA','d','2 roti + palak paneer + salad',520,'v','dairy gluten hp',2],
    ['SA','d','Moong dal khichdi + curd + salad',460,'v','dairy',1],
    ['SA','d','Tandoori chicken (150 g) + sautéed veg + 1 roti',480,'n','gluten hp',2],
    ['SA','d','Vegetable dalia + dal',430,'vg','gluten',1],
    ['SA','d','Tofu bhurji + 2 roti + salad',470,'vg','soy gluten hp',2],
    ['SA','d','Grilled fish + dal + vegetables',450,'f','hp',2],
    ['SA','d','Egg bhurji (3 eggs) + 1 roti + salad',430,'e','gluten hp',1],
    ['SA','d','Jowar or ragi roti (2) + mixed dal + vegetables',450,'vg','',1],
    // Western
    ['WE','b','Overnight oats with milk, berries and chia',380,'v','dairy',1],
    ['WE','b','Scrambled eggs (2) on wholegrain toast + tomatoes',380,'e','gluten hp',1],
    ['WE','b','Greek yogurt, granola and banana',360,'v','dairy nuts gluten hp',2],
    ['WE','b','Peanut butter and banana on wholegrain toast',380,'vg','gluten nuts',1],
    ['WE','b','Tofu scramble with spinach + toast',350,'vg','soy gluten hp',2],
    ['WE','b','Smoked salmon and cream cheese on rye',380,'f','dairy gluten salty',3],
    ['WE','b','Porridge oats with water, apple and cinnamon',300,'vg','',1],
    ['WE','l','Grilled chicken and quinoa salad',520,'n','hp',2],
    ['WE','l','Turkey and avocado wholegrain wrap',520,'n','gluten hp',2],
    ['WE','l','Lentil and vegetable soup + wholegrain roll',480,'vg','gluten',1],
    ['WE','l','Tuna and bean salad',480,'f','hp',1],
    ['WE','l','Chickpea, feta and roast veg grain bowl',540,'v','dairy',2],
    ['WE','l','Black bean burrito bowl with rice and salsa',560,'vg','',1],
    ['WE','l','Egg salad sandwich on wholegrain + side salad',500,'e','gluten',1],
    ['WE','s','Apple + 1 tbsp peanut butter',190,'vg','nuts',1],
    ['WE','s','Cottage cheese with pineapple',170,'v','dairy hp',1],
    ['WE','s','Hummus with cucumber and pepper sticks',170,'vg','',1],
    ['WE','s','Protein shake made with milk',200,'v','dairy hp',2],
    ['WE','s','Hard-boiled eggs (2)',150,'e','hp',1],
    ['WE','s','Small handful of mixed nuts (25 g)',160,'vg','nuts',2],
    ['WE','s','Banana',105,'vg','',1],
    ['WE','d','Baked salmon, sweet potato and broccoli',560,'f','hp root',3],
    ['WE','d','Lean beef and vegetable stir-fry with rice',580,'n','redmeat hp',2],
    ['WE','d','Chicken breast, roasted vegetables, brown rice',540,'n','hp',2],
    ['WE','d','Wholewheat pasta with lentil bolognese',540,'vg','gluten',1],
    ['WE','d','Tofu and vegetable stir-fry with rice',500,'vg','soy',1],
    ['WE','d','Vegetable omelette + side salad + toast',450,'e','gluten',1],
    ['WE','d','Bean chilli with a spoon of yogurt',500,'v','dairy',1],
    // Middle Eastern
    ['ME','b','Ful medames + small wholewheat pita + vegetables',420,'vg','gluten',1],
    ['ME','b','Shakshuka (2 eggs) + small pita',400,'e','gluten hp',1],
    ['ME','b','Labneh, cucumber, tomato and wholegrain khubz',380,'v','dairy gluten',1],
    ['ME','b','Oats with milk and 2 chopped dates',380,'v','dairy',1],
    ['ME','l','Chicken shawarma plate (no fries) + salad + hummus',600,'n','hp',2],
    ['ME','l','Lentil soup (shorbat adas) + salad + small khubz',480,'vg','gluten',1],
    ['ME','l','Grilled fish + rice + tabbouleh',560,'f','hp gluten',2],
    ['ME','l','Mujaddara (lentils and rice) + yogurt salad',540,'v','dairy',1],
    ['ME','s','Dates (3) + almonds (10)',180,'vg','nuts highgi',1],
    ['ME','s','Laban or ayran + cucumber',120,'v','dairy',1],
    ['ME','s','Hummus with vegetable sticks',170,'vg','',1],
    ['ME','s','Roasted chickpeas (40 g)',160,'vg','hp',1],
    ['ME','d','Grilled chicken kebab + fattoush salad',480,'n','hp gluten',2],
    ['ME','d','Baked falafel (4) + salad + tahini',480,'vg','gluten',1],
    ['ME','d','Lean lamb kofta + grilled veg + bulgur',560,'n','redmeat gluten hp',3],
    ['ME','d','Vegetable and chickpea stew + bulgur',460,'vg','gluten',1],
    ['ME','d','Vegetable omelette + salad',380,'e','hp',1],
    // East & Southeast Asian
    ['EA','b','Rice congee with egg and greens',340,'e','',1],
    ['EA','b','Plain rice porridge with tofu and greens',320,'vg','soy',1],
    ['EA','b','Egg, miso soup and a small bowl of rice',380,'e','soy salty',1],
    ['EA','b','Oatmeal with soy milk and fruit',340,'vg','soy',1],
    ['EA','l','Chicken and vegetable stir-fry + brown rice',540,'n','soy hp',2],
    ['EA','l','Tofu and vegetable noodle soup',480,'vg','soy gluten',1],
    ['EA','l','Grilled fish + rice + stir-fried greens',520,'f','hp',2],
    ['EA','l','Light egg fried rice with vegetables',520,'e','soy salty',1],
    ['EA','s','Edamame (1 cup)',190,'vg','soy hp',1],
    ['EA','s','Fresh fruit (papaya, orange or apple)',110,'vg','',1],
    ['EA','s','Unsweetened soy milk',120,'vg','soy',1],
    ['EA','s','Boiled eggs (2)',150,'e','hp',1],
    ['EA','d','Steamed fish + vegetables + small bowl of rice',460,'f','hp',2],
    ['EA','d','Light mapo tofu + rice + greens',500,'vg','soy salty',1],
    ['EA','d','Chicken teriyaki (light sauce) + vegetables + rice',540,'n','soy hp',2],
    ['EA','d','Vegetable and egg stir-fry + rice',460,'e','soy',1],
    // African
    ['AF','b','Baked akara (bean cakes) + ogi/pap',380,'vg','hp',1],
    ['AF','b','Boiled eggs (2) + boiled sweet potato',360,'e','root hp',1],
    ['AF','b','Oat porridge with groundnuts',380,'vg','nuts',1],
    ['AF','b','Moi moi + fruit',360,'vg','hp',1],
    ['AF','l','Jollof rice (1 cup) + grilled chicken + salad',620,'n','hp',2],
    ['AF','l','Beans with baked plantain',560,'vg','',1],
    ['AF','l','Ugali + sukuma wiki + beans',540,'vg','',1],
    ['AF','l','Fish pepper soup + small portion of yam',500,'f','root hp',2],
    ['AF','s','Roasted groundnuts (25 g)',150,'vg','nuts',1],
    ['AF','s','Fresh fruit (orange or pawpaw)',110,'vg','',1],
    ['AF','s','Boiled corn (1 cob)',150,'vg','',1],
    ['AF','s','Boiled eggs (2)',150,'e','hp',1],
    ['AF','d','Efo riro (vegetable soup) with fish + small swallow',520,'f','hp',2],
    ['AF','d','Grilled tilapia + vegetables + brown rice',520,'f','hp',2],
    ['AF','d','Bean stew + 1 cup rice',520,'vg','',1],
    ['AF','d','Chicken and vegetable stew + small rice',520,'n','hp',2],
    // Universal fallbacks
    ['ALL','b','Oats cooked in water or plant milk + fruit + seeds',330,'vg','',1],
    ['ALL','l','Rice or millet + lentils + cooked vegetables + salad',500,'vg','',1],
    ['ALL','s','Seasonal fruit + roasted chickpeas',180,'vg','',1],
    ['ALL','d','Lentil and vegetable stew + 1 flatbread',450,'vg','gluten',1]
  ];

  FP.STAPLES = {
    SA: { 1: 'Dal, chana, rajma, soya chunks, eggs, curd, seasonal sabzi, bananas, peanuts, atta, millets (jowar, bajra, ragi)', 2: 'Paneer, chicken, tofu, sprouts, guava and papaya, brown rice, makhana', 3: 'Fish, Greek yogurt, berries, almonds and walnuts, whey protein' },
    WE: { 1: 'Oats, eggs, canned beans and lentils, frozen vegetables, bananas, peanut butter, rice, milk', 2: 'Chicken breast, cottage cheese, Greek yogurt, tofu, wholegrain bread, quinoa', 3: 'Salmon, berries, mixed nuts, lean beef, protein powder' },
    ME: { 1: 'Lentils, chickpeas, ful beans, eggs, laban, bulgur, seasonal vegetables, dates in moderation', 2: 'Chicken, labneh, hummus, wholegrain khubz, tahini', 3: 'Fresh fish, nuts, lean lamb, berries' },
    EA: { 1: 'Rice, eggs, tofu, soy milk, seasonal greens, cabbage, bananas', 2: 'Chicken, edamame, brown rice, mushrooms', 3: 'Fresh fish, seafood, fruit variety, nuts' },
    AF: { 1: 'Beans, maize meal, eggs, groundnuts, sukuma/greens, sweet potato, seasonal fruit', 2: 'Chicken, tilapia, plantain, brown rice', 3: 'Fresh fish variety, nuts, yogurt' }
  };

  // Health conditions: guidance a dietitian / trainer would give.
  // policy: nodeficit | gentle | lowprotein | ed | clearance ; ex: tags to exclude from foods ; block: exercise flags to avoid ; carb: 'low'
  FP.CONDITIONS = [
    { id: 't2d', name: 'Type 2 diabetes', ex: ['highgi'], carb: 'low', policy: 'clearance',
      diet: ['Use the plate method: half non-starchy vegetables, a quarter protein, a quarter whole grains.', 'Keep carbohydrate amounts similar at each meal and pair carbs with protein or fibre.', 'Aim for 25–35 g fibre a day from dal, beans, vegetables, oats and millets.', 'Eat whole fruit instead of juice; skip sugary drinks and sweets.'],
      exercise: ['150+ minutes of moderate activity a week plus 2–3 strength sessions.', 'A 10–15 minute walk after meals lowers blood sugar spikes.', 'If you take insulin or sulfonylureas, check glucose before and after workouts and carry a fast sugar source.'],
      flags: ['Glucose under 70 mg/dL (3.9 mmol/L) with shaking or sweating', 'Readings over 300 mg/dL, or any foot sore that is not healing'],
      who: 'Your doctor or diabetes educator. As you lose weight, medicines may need lowering, so check in before big changes.' },
    { id: 'prediab', name: 'Prediabetes / insulin resistance', ex: ['highgi'], carb: 'low',
      diet: ['Losing 5–7% of body weight can return blood sugar to normal for many people.', 'Choose low-GI carbs: millets, oats, legumes, brown rice in modest portions.', 'Avoid sugary drinks, sweets and refined flour snacks.'],
      exercise: ['150 minutes a week of brisk walking or similar, plus strength training twice a week.', 'Walk after your largest meal.'],
      flags: ['Excessive thirst, frequent urination or blurred vision'],
      who: 'Your doctor, with a repeat HbA1c in 3–6 months.' },
    { id: 't1d', name: 'Type 1 diabetes', policy: 'clearance', carb: 'low',
      diet: ['Carb counting and insulin doses must be adjusted together with your care team as calories change.', 'Keep meal timing consistent.'],
      exercise: ['Check glucose before, during and after exercise; aerobic work tends to lower glucose, heavy lifting can raise it.', 'Always carry fast-acting carbs.'],
      flags: ['Glucose under 70 mg/dL or ketones present', 'Vomiting or abdominal pain with high readings: seek urgent care'],
      who: 'Your endocrinologist before starting a calorie deficit.' },
    { id: 'htn', name: 'High blood pressure', ex: ['salty'], block: ['maxeffort'],
      diet: ['Follow a DASH-style diet: vegetables, fruit, legumes, low-fat dairy, whole grains.', 'Keep sodium under about 2,000 mg a day (roughly one level teaspoon of salt in total).', 'Limit pickles, papad, chips, instant noodles, processed meats and alcohol.'],
      exercise: ['Aerobic activity most days lowers blood pressure.', 'Strength training is fine: breathe out on effort and never hold your breath; avoid maximal lifts.'],
      flags: ['Do not exercise if BP is above 180/110', 'Chest pain, severe headache or vision changes: seek urgent care'],
      who: 'Your doctor, especially if you take BP medicines that affect heart rate.' },
    { id: 'chol', name: 'High cholesterol', ex: ['redmeat'],
      diet: ['Add soluble fibre daily: oats, beans, lentils, apples, psyllium.', 'Swap saturated fats (ghee, butter, fried food, fatty meat) for nuts, seeds, mustard or olive oil.', 'Eat oily fish twice a week if you eat fish.'],
      exercise: ['Regular cardio raises HDL; aim for 150–300 minutes a week.'],
      flags: ['Chest pain or breathlessness on exertion'],
      who: 'Your doctor, with a lipid profile recheck after 3 months.' },
    { id: 'heart', name: 'Heart disease (or previous heart attack)', ex: ['salty', 'redmeat'], block: ['maxeffort', 'hiit'], policy: 'clearance',
      diet: ['Heart-healthy pattern: vegetables, legumes, whole grains, fish, nuts; low salt and saturated fat.', 'Follow any fluid limit your cardiologist has set.'],
      exercise: ['Get medical clearance first; a supervised cardiac rehab programme is ideal.', 'Keep intensity moderate (you can talk in full sentences). No sprints or max lifts.'],
      flags: ['Stop at once for chest pain, pressure, palpitations, dizziness or unusual breathlessness'],
      who: 'Your cardiologist before you begin.' },
    { id: 'pcos', name: 'PCOS', ex: ['highgi'], carb: 'low',
      diet: ['Losing 5–10% of body weight often improves cycles and symptoms.', 'Low-GI carbs and protein at every meal help steady insulin.', 'Regular meal times; limit sweets and refined flour.'],
      exercise: ['Strength training 2–3 times a week improves insulin sensitivity.', 'Combine with brisk walking or cycling most days.'],
      flags: ['Very heavy or absent periods for 3+ months'],
      who: 'Your gynaecologist or endocrinologist.' },
    { id: 'hypo', name: 'Hypothyroidism',
      diet: ['Take levothyroxine on an empty stomach, 30–60 minutes before food.', 'Keep calcium, iron, soy and coffee about 4 hours away from the tablet.', 'Cooked cabbage-family vegetables are fine in normal amounts.'],
      exercise: ['Weight loss can be slower at first; consistency with strength and cardio still works.'],
      flags: ['Extreme fatigue, swelling or feeling cold all the time despite medicine'],
      who: 'Your doctor, with TSH checked as advised.' },
    { id: 'hyper', name: 'Hyperthyroidism', policy: 'nodeficit', block: ['hiit', 'maxeffort'],
      diet: ['Weight loss is not advised until thyroid levels are controlled; you may need more calories, not fewer.', 'Avoid iodine or kelp supplements unless prescribed.'],
      exercise: ['Keep exercise light until your doctor says levels are stable.'],
      flags: ['Racing heartbeat, chest pain, or shaking at rest'],
      who: 'Your endocrinologist before starting any weight plan.' },
    { id: 'nafld', name: 'Fatty liver (NAFLD)', ex: ['highgi'], carb: 'low',
      diet: ['Losing 7–10% of body weight markedly reduces liver fat.', 'Avoid alcohol, sugary drinks and fruit juices; limit fried food.', 'A Mediterranean-style pattern works well.'],
      exercise: ['Both cardio and strength training reduce liver fat, even before weight changes.'],
      flags: ['Yellow eyes or skin, dark urine or swelling of the belly'],
      who: 'Your doctor or hepatologist.' },
    { id: 'ckd', name: 'Kidney disease', ex: ['salty'], policy: 'lowprotein',
      diet: ['Protein, potassium and phosphorus limits are individual; work with a renal dietitian.', 'This plan caps protein at a moderate level; do not take protein powders.', 'Avoid salt substitutes (they are high in potassium) and limit processed food.'],
      exercise: ['Moderate cardio and light strength training are usually encouraged.'],
      flags: ['Swelling, reduced urine or breathlessness'],
      who: 'Your nephrologist and a renal dietitian.' },
    { id: 'asthma', name: 'Asthma',
      diet: ['No specific diet needed; a healthy weight often improves symptoms.'],
      exercise: ['Warm up for 10–15 minutes and use your inhaler before exercise if prescribed.', 'Avoid very cold, dry air and high-pollution times; swimming and cycling are well tolerated.'],
      flags: ['Wheezing that does not settle with your inhaler'],
      who: 'Your doctor if exercise triggers symptoms often.' },
    { id: 'knee', name: 'Knee pain / arthritis', block: ['impact'],
      diet: ['Every 1 kg lost takes about 4 kg of load off the knee with each step.', 'Oily fish, colourful vegetables and a healthy weight help joint pain.'],
      exercise: ['Choose low-impact cardio: cycling, swimming, walking on flat ground.', 'Strengthen quads and glutes (sit-to-stand, glute bridges, step-ups to a low step).', 'Skip jumping and running until pain-free; mild discomfort (2–3/10) that settles within a day is okay.'],
      flags: ['A swollen, hot or locked knee'],
      who: 'A physiotherapist for a tailored strength programme.' },
    { id: 'back', name: 'Lower back pain', block: ['spinal'],
      diet: ['No specific diet; reducing belly weight lowers strain on the back.'],
      exercise: ['Stay active; bed rest slows recovery.', 'Build core and hip strength: bird-dog, dead bug, glute bridge, side plank.', 'Avoid heavy spinal loading (deadlifts, heavy squats) and jerky twisting until pain-free.'],
      flags: ['Numbness around the groin, loss of bladder or bowel control, or leg weakness: seek urgent care'],
      who: 'A physiotherapist if pain lasts beyond 6 weeks.' },
    { id: 'gout', name: 'Gout / high uric acid', ex: ['redmeat'], policy: 'gentle',
      diet: ['Limit red and organ meat, shellfish, beer and sugary drinks.', 'Drink 2.5–3 L of water a day unless told otherwise.', 'Low-fat dairy and cherries may help; avoid crash diets, which can trigger attacks.'],
      exercise: ['Rest the joint during a flare; resume low-impact activity after.'],
      flags: ['A hot, red, very painful joint with fever'],
      who: 'Your doctor about uric-acid-lowering medicine.' },
    { id: 'gerd', name: 'Acidity / GERD',
      diet: ['Eat smaller meals and finish dinner 2–3 hours before bed.', 'Limit very spicy, fried and fatty food, coffee, alcohol and fizzy drinks.'],
      exercise: ['Avoid intense core work or inversions right after eating.'],
      flags: ['Trouble swallowing, vomiting blood or black stools'],
      who: 'Your doctor or gastroenterologist.' },
    { id: 'ibs', name: 'IBS / gut sensitivity',
      diet: ['Regular meals, plenty of water, and increase fibre slowly.', 'A short low-FODMAP trial with a dietitian can identify trigger foods.'],
      exercise: ['Walking and yoga can ease symptoms.'],
      flags: ['Blood in stool, weight loss without trying, or night-time symptoms'],
      who: 'Your doctor or gastroenterologist.' },
    { id: 'anemia', name: 'Anaemia (low iron)', block: ['hiit'],
      diet: ['Eat iron-rich foods: lentils, beans, dark greens, eggs, meat or fish.', 'Pair them with vitamin C (lemon, amla, guava, citrus) and keep tea and coffee away from meals.'],
      exercise: ['Keep intensity light to moderate until haemoglobin improves.'],
      flags: ['Breathlessness at rest, chest pain or fainting'],
      who: 'Your doctor to find the cause and treat it.' },
    { id: 'preg', name: 'Pregnant', policy: 'nodeficit', block: ['impact', 'maxeffort', 'hiit', 'supine'],
      diet: ['Pregnancy is not the time for a weight-loss diet; this plan uses maintenance-level calories.', 'Add about 300 kcal a day in the 2nd and 3rd trimesters, folate and iron as prescribed, and avoid raw or undercooked foods.'],
      exercise: ['With your doctor\'s OK, aim for 150 minutes of moderate activity a week.', 'Avoid lying flat on your back after the first trimester, contact sports and hot yoga.'],
      flags: ['Bleeding, fluid leaking, dizziness, chest pain or painful contractions: stop and call your doctor'],
      who: 'Your obstetrician before starting any exercise programme.' },
    { id: 'bf', name: 'Breastfeeding', policy: 'gentle',
      diet: ['Lose weight gently (no more than about 0.5 kg a week) and do not go below 1,800 kcal.', 'Drink to thirst and keep up protein and calcium.'],
      exercise: ['Return gradually; feed or pump before workouts for comfort.'],
      flags: ['A drop in milk supply'],
      who: 'Your doctor or a lactation consultant.' },
    { id: 'ed', name: 'Eating disorder (current or past)', policy: 'ed',
      diet: ['Your plan shows regular, balanced meals with no calorie numbers or weight targets.', 'Recovery works best with a doctor, therapist and dietitian who specialise in eating disorders.'],
      exercise: ['Exercise for strength, energy and enjoyment, not to burn off food.'],
      flags: ['Dizziness, fainting, or feeling unable to stop restricting, bingeing or purging: please contact your doctor'],
      who: 'An eating-disorder specialist. Your local health service or a national eating-disorder helpline can connect you.' }
  ];

  // Exercise library: id -> [name, how-to cue, equipment, flags]
  // equipment: none, db (dumbbells), gym, bar (pull-up bar), band, chair
  FP.EX = {
    legpress: ['Leg press', 'Feet shoulder-width on the platform; lower until knees reach about 90°, push through your heels.', 'gym', ['spinal_light']],
    gobsquat: ['Goblet squat', 'Hold one dumbbell at your chest, sit hips back and down, chest up, stand tall.', 'db', []],
    bbsquat: ['Barbell back squat', 'Bar on upper back, brace your core, squat to parallel, drive up.', 'gym', ['spinal', 'maxeffort']],
    rdl: ['Romanian deadlift (dumbbells)', 'Soft knees, push hips back keeping a flat back, feel the hamstrings, squeeze glutes to stand.', 'db', ['spinal']],
    dbbench: ['Dumbbell bench or floor press', 'Lie on a bench or the floor, press dumbbells up over your chest, lower slowly.', 'db', []],
    latpd: ['Lat pulldown', 'Pull the bar to your upper chest, elbows down and back, control the return.', 'gym', []],
    dbrow: ['One-arm dumbbell row', 'One hand on a bench, pull the dumbbell toward your hip, keep your back flat.', 'db', []],
    cablerow: ['Seated cable row', 'Sit tall, pull the handle to your belly, squeeze shoulder blades.', 'gym', []],
    ohp: ['Dumbbell shoulder press', 'Seated or standing, press dumbbells overhead without arching your back.', 'db', []],
    lunge: ['Reverse lunge', 'Step back, lower the back knee toward the floor, push through the front heel.', 'none', []],
    stepup: ['Step-up', 'Step onto a sturdy low step or bench, drive through the top leg, step down slowly.', 'none', []],
    hipthrust: ['Hip thrust', 'Upper back on a bench, feet flat, drive hips up and squeeze glutes at the top.', 'none', []],
    bridge: ['Glute bridge', 'Lie on your back, knees bent, lift hips until your body forms a straight line, pause, lower.', 'none', ['supine']],
    latraise: ['Lateral raise', 'Light dumbbells, raise arms out to shoulder height, slow on the way down.', 'db', []],
    plank: ['Plank', 'Forearms under shoulders, body in a straight line, squeeze glutes and brace.', 'none', []],
    deadbug: ['Dead bug', 'On your back, arms up, knees at 90°; slowly lower opposite arm and leg while keeping your low back down.', 'none', ['supine']],
    birddog: ['Bird-dog', 'On hands and knees, reach one arm and the opposite leg out long, hold 2 seconds, switch.', 'none', []],
    sidepl: ['Side plank', 'On one forearm, hips lifted, body straight. Knees down to make it easier.', 'none', []],
    sitstand: ['Sit-to-stand from a chair', 'Sit on the edge of a chair, stand up without using your hands, sit back down slowly.', 'chair', []],
    wallpush: ['Wall push-up', 'Hands on a wall at shoulder height, lower your chest toward it, push back.', 'none', []],
    inclpush: ['Incline push-up', 'Hands on a bench, table or step, body straight, lower chest to the edge, press up.', 'none', []],
    pushup: ['Push-up', 'Hands under shoulders, body straight, lower chest to a fist-height above the floor, press up.', 'none', []],
    archer: ['Archer push-up', 'Wide hands; lower toward one hand while the other arm stays straight. Alternate sides.', 'none', []],
    calf: ['Standing calf raise', 'Hold a wall for balance, rise onto your toes, lower slowly.', 'none', []],
    bwsquat: ['Bodyweight squat', 'Feet shoulder-width, sit back and down as far as is comfortable, stand tall.', 'none', []],
    splitsq: ['Bulgarian split squat', 'Rear foot on a bench, lower the back knee, keep your front heel down.', 'none', []],
    pistol: ['Pistol squat to a box', 'On one leg, sit back to a box or chair, stand up on the same leg.', 'none', []],
    invrow: ['Inverted row', 'Lie under a sturdy table or low bar, pull your chest up to it with a straight body.', 'none', []],
    pullup: ['Pull-up', 'Hang from the bar, pull your chin over it, lower all the way.', 'bar', []],
    negpull: ['Pull-up negatives', 'Jump or step to the top position, lower yourself over 4–5 seconds.', 'bar', []],
    dips: ['Dips (bars or two sturdy chairs)', 'Lower until elbows are about 90°, press up; keep shoulders down.', 'none', []],
    pike: ['Pike push-up', 'Hips high in an inverted V, bend elbows to lower your head toward the floor, press up.', 'none', []],
    hollow: ['Hollow body hold', 'On your back, lift shoulders and legs, press low back to the floor.', 'none', ['supine']],
    lsit: ['L-sit hold', 'Hands on parallel bars or the floor, lift your legs straight out in front.', 'none', []],
    hswall: ['Wall handstand hold', 'Kick up with your back to a wall, arms locked, body tight.', 'none', ['maxeffort']],
    mclimb: ['Mountain climbers (slow)', 'From a high plank, drive knees toward your chest one at a time.', 'none', []],
    jacks: ['Jumping jacks', 'Jump feet out while raising arms, jump back in.', 'none', ['impact']],
    stepjack: ['Step jacks', 'Step one foot out while raising arms, return, switch sides; no jumping.', 'none', []],
    burpee: ['Burpee', 'Squat, hands down, jump feet back, jump back in, stand and jump.', 'none', ['impact', 'hiit']],
    sqreach: ['Squat to overhead reach', 'Squat down, stand and reach both arms overhead.', 'none', []],
    march: ['Marching on the spot', 'Lift knees to hip height, swing arms, keep a steady rhythm.', 'none', []],
    bandrow: ['Band row', 'Anchor a resistance band, pull the handles to your ribs, squeeze shoulder blades.', 'band', []],
    bandpress: ['Band chest press', 'Band behind your back, press forward until arms are straight.', 'band', []]
  };
  // safer swaps when a flag is blocked
  FP.SWAP = { bbsquat: 'gobsquat', rdl: 'bridge', jacks: 'stepjack', burpee: 'sqreach', hswall: 'pike', bridge: 'birddog', deadbug: 'birddog', hollow: 'plank', pistol: 'stepup' };

  FP.GEAR = {
    0: ['Walking, running or cycling outdoors where it is safe', 'Bodyweight workouts at home', 'Filled water bottles or a backpack with books as weights', 'Stairs in your building for step-ups'],
    1: ['A set of resistance bands', 'A yoga or exercise mat', 'A skipping rope (skip it if you have knee pain or are pregnant)', 'A doorframe pull-up bar'],
    2: ['Adjustable dumbbells or a basic gym membership', 'Good running or training shoes', 'A step counter on your phone or a basic fitness band'],
    3: ['A full gym membership plus a few sessions with a certified personal trainer', 'A bicycle or indoor bike trainer', 'A sports watch with heart-rate tracking', 'Periodic consultations with a registered dietitian']
  };

  FP.AREA_TIPS = {
    metro: ['Most gyms offer a trial day; try one before you commit.', 'Grocery apps make high-protein staples easy; skip ready-meal sauces, which hide sugar and salt.', 'Walk or cycle short trips instead of taking a cab.'],
    town: ['Use local parks, school grounds or a quiet road early in the morning for walks and runs.', 'Buy vegetables and fruit fresh from the market; they are cheaper and more nutritious in season.'],
    village: ['Fields, open roads and farm work count as training; add a daily brisk walk.', 'Home staples like dal, millets, eggs, curd and seasonal vegetables already make an excellent diet.', 'Use bricks, buckets or a sturdy bag of grain as weights.']
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* Lab tests read from medical reports: [id, name, unit, input step, group] */
(function (G) {
  G.FP.LABS = [
    ['hba1c', 'HbA1c', '%', 0.1, 'Sugar'], ['fbs', 'Fasting glucose', 'mg/dL', 1, 'Sugar'], ['ppbs', 'Post-meal glucose (2 h)', 'mg/dL', 1, 'Sugar'],
    ['sbp', 'Blood pressure (top)', 'mmHg', 1, 'Heart'], ['dbp', 'Blood pressure (bottom)', 'mmHg', 1, 'Heart'],
    ['tc', 'Total cholesterol', 'mg/dL', 1, 'Lipids'], ['ldl', 'LDL cholesterol', 'mg/dL', 1, 'Lipids'], ['hdl', 'HDL cholesterol', 'mg/dL', 1, 'Lipids'], ['tg', 'Triglycerides', 'mg/dL', 1, 'Lipids'],
    ['tsh', 'TSH', 'mIU/L', 0.01, 'Thyroid'], ['hb', 'Haemoglobin', 'g/dL', 0.1, 'Blood'], ['ferritin', 'Ferritin', 'ng/mL', 1, 'Blood'],
    ['vitd', 'Vitamin D', 'ng/mL', 0.1, 'Vitamins'], ['b12', 'Vitamin B12', 'pg/mL', 1, 'Vitamins'],
    ['uric', 'Uric acid', 'mg/dL', 0.1, 'Kidney'], ['creat', 'Creatinine', 'mg/dL', 0.01, 'Kidney'], ['egfr', 'eGFR', 'mL/min', 1, 'Kidney'],
    ['alt', 'ALT (SGPT)', 'U/L', 1, 'Liver'], ['ast', 'AST (SGOT)', 'U/L', 1, 'Liver']
  ];
})(typeof window !== 'undefined' ? window : globalThis);

/* Ayurveda, current-eating habits, skin & hair */
(function (G) {
  const FP = G.FP;

  // Short dosha quiz: each answer index maps to vata(0) / pitta(1) / kapha(2)
  FP.DOSHA_QUIZ = [
    ['Body frame', ['Slim, light, hard to gain weight', 'Medium, muscular', 'Broad, solid, gains weight easily']],
    ['Skin', ['Dry, rough, cool', 'Warm, oily, prone to redness or acne', 'Thick, smooth, cool and moist']],
    ['Appetite and digestion', ['Irregular, sometimes bloated', 'Strong; irritable if a meal is late', 'Steady but slow; can skip meals easily']],
    ['Sleep', ['Light, wakes easily', 'Moderate, sound', 'Deep and long; slow to wake']],
    ['Under stress you tend to be', ['Anxious or worried', 'Irritable or impatient', 'Withdrawn or sluggish']]
  ];
  FP.DOSHA = {
    vata: { name: 'Vata', about: 'Air and space: light, dry and changeable. Benefits from warmth, routine and grounding food.',
      favour: 'Warm, cooked, moist meals; soups, khichdi, dal, ghee in moderation, cooked root vegetables, oats, ripe sweet fruit, warm milk with spices',
      reduce: 'Cold, raw and dry foods; skipped meals; excess caffeine; crackers and puffed snacks',
      routine: ['Eat at the same times every day; don’t skip meals.', 'Prefer warm water and herbal teas (ginger, cumin).', 'Gentle, steady exercise such as walking, yoga and strength work; avoid overtraining.', 'Wind down early; a warm oil foot massage at night can help sleep.'] },
    pitta: { name: 'Pitta', about: 'Fire and water: hot, sharp and intense. Benefits from cooling, calming food and habits.',
      favour: 'Cooling foods: cucumber, leafy greens, coconut water, sweet fruit, buttermilk, moong dal, rice, barley, mint and coriander',
      reduce: 'Very spicy, sour, fried and fermented foods; excess tea, coffee and alcohol; eating late when very hungry',
      routine: ['Never skip lunch; make it your main meal.', 'Avoid intense workouts in midday heat; swim, cycle or train in the morning or evening.', 'Add cooling herbs such as coriander, fennel and mint.', 'Take short breaks to cool down; keep evenings calm.'] },
    kapha: { name: 'Kapha', about: 'Earth and water: steady, heavy and stable. Benefits from lightness, warmth and activity.',
      favour: 'Light, warm, spiced food: millets, barley, lentils, steamed vegetables, leafy greens, ginger, black pepper, turmeric, apples and pears',
      reduce: 'Heavy, oily, sweet and cold foods; excess dairy, fried snacks and sweets; daytime naps after meals',
      routine: ['Eat a light breakfast and an early, light dinner.', 'Exercise daily with some vigorous work: brisk walking, running, circuits.', 'Start the day with warm water, and with lemon if it suits your stomach.', 'Wake early and keep active; avoid long naps.'] }
  };
  FP.AYUR_GENERAL = [
    'Make lunch, when digestion is strongest, the main meal; keep dinner light and at least 2–3 hours before bed.',
    'Eat freshly cooked, warm food; sit down, eat slowly and stop at about three-quarters full.',
    'Use digestive spices: cumin, coriander, fennel, ginger, ajwain and turmeric.',
    'Sip warm water through the day rather than ice-cold drinks with meals.',
    'Eat seasonal, local produce and follow a regular daily routine (dinacharya).',
    'Herbal supplements (for example triphala, ashwagandha, guggul) can interact with medicines, including thyroid, diabetes and blood-pressure drugs. Take them only with advice from a qualified Ayurvedic practitioner and your doctor.'
  ];

  // Current eating habits: [key, question, options [value, label]]
  FP.HABITS = [
    ['sugarTea', 'Tea or coffee with sugar', [['0', 'None'], ['1', '1–2 cups a day'], ['3', '3 or more cups']]],
    ['outside', 'Restaurant, takeaway or junk food', [['rare', 'Rarely'], ['week', 'Once a week'], ['often', 'Few times a week'], ['daily', 'Daily']]],
    ['sweetDrinks', 'Soft drinks, packaged juice or energy drinks', [['never', 'Never'], ['some', 'Sometimes'], ['daily', 'Daily']]],
    ['fried', 'Fried snacks (samosa, chips, pakora, namkeen)', [['rare', 'Rarely'], ['week', 'Weekly'], ['daily', 'Daily']]],
    ['sweets', 'Sweets, desserts or biscuits', [['rare', 'Rarely'], ['week', 'Weekly'], ['daily', 'Daily']]],
    ['late', 'Eating after 10 pm', [['no', 'No'], ['some', 'Sometimes'], ['often', 'Often']]],
    ['waterNow', 'Water you drink now', [['low', 'Under 5 glasses'], ['mid', '5–8 glasses'], ['high', '9+ glasses']]]
  ];

  // Skin and hair concerns
  FP.SKIN_TYPES = [['normal', 'Normal'], ['oily', 'Oily'], ['dry', 'Dry'], ['combo', 'Combination'], ['sensitive', 'Sensitive']];
  FP.SKIN = {
    acne: { name: 'Acne or breakouts', food: ['Cut sugary drinks, sweets and refined flour; high-sugar diets are linked to more acne.', 'Some people break out with milk, whey or chocolate; notice whether cutting back for 4–6 weeks helps.', 'Zinc and omega-3 foods: pumpkin seeds, chickpeas, walnuts, flaxseed, fish.'], care: ['Wash twice a day with a gentle cleanser; don’t scrub or pick.', 'Use non-comedogenic (oil-free) moisturiser and sunscreen.', 'Change pillowcases twice a week; keep phone screens clean.'], see: 'A dermatologist if acne is painful, cystic, scarring or not better after 3 months.' },
    dull: { name: 'Dull or tired skin', food: ['Vitamin C foods every day: amla, guava, oranges, lemon, capsicum.', 'Colourful vegetables and fruit for antioxidants.', 'Drink enough water to keep urine pale.'], care: ['Sleep 7–9 hours; poor sleep shows on skin first.', 'Daily sunscreen; exfoliate gently once or twice a week at most.'], see: 'A doctor if dullness comes with fatigue or pale skin (check iron).' },
    pigment: { name: 'Pigmentation or uneven tone', food: ['Vitamin C and antioxidant-rich foods; limit sugar.', 'Green tea and tomatoes (lycopene) support skin’s sun defence.'], care: ['Broad-spectrum SPF 30+ every day, reapplied outdoors; this matters most.', 'Avoid harsh bleaching creams and unprescribed steroid creams.'], see: 'A dermatologist for melasma or patches that spread.' },
    dry: { name: 'Dry or flaky skin', food: ['Healthy fats: nuts, seeds, avocado, olive or mustard oil, fish.', 'Enough water through the day.'], care: ['Short lukewarm showers; moisturise within 3 minutes of washing.', 'Use fragrance-free creams with ceramides or glycerin.'], see: 'A doctor if very itchy, cracked or with rashes.' },
    circles: { name: 'Dark circles', food: ['Iron-rich foods with vitamin C; reduce salt at night to limit puffiness.'], care: ['Regular 7–9 hour sleep; limit late-night screens.', 'Sunscreen and a gentle eye cream; treat allergies if you rub your eyes.'], see: 'A doctor if with fatigue (check haemoglobin and thyroid).' },
    ageing: { name: 'Early lines or ageing', food: ['Protein at every meal for collagen; vitamin C foods daily.', 'Colourful fruit and vegetables; limit sugar and alcohol.'], care: ['Daily sunscreen (most visible ageing is sun damage); don’t smoke.', 'A night cream with retinol can help; start slowly and avoid during pregnancy.'], see: 'A dermatologist for prescription treatments.' }
  };
  FP.HAIR = {
    fall: { name: 'Hair fall', food: ['Enough protein: aim for your daily target; crash diets often cause hair fall 2–3 months later.', 'Iron, zinc and B12: lentils, greens, eggs, pumpkin seeds, dairy or fish.', 'Don’t take high-dose biotin or vitamin A without a test; excess can worsen hair fall and skew blood tests.'], care: ['Gentle combing; avoid tight hairstyles and frequent heat styling.', 'Manage stress and sleep; hair responds 2–3 months after changes.'], see: 'A doctor or dermatologist if fall is sudden or patchy. Ask for haemoglobin, ferritin, thyroid (TSH), vitamin D and B12 tests.' },
    dandruff: { name: 'Dandruff', food: ['Limit sugar and greasy food; include zinc and omega-3 foods.'], care: ['Use an anti-dandruff shampoo with ketoconazole, zinc pyrithione or selenium sulfide 2–3 times a week; leave on for 3–5 minutes.', 'Wash oil out within a few hours if you oil your scalp.'], see: 'A dermatologist if the scalp is red, itchy or spreading.' },
    thin: { name: 'Thinning hair', food: ['Protein, iron, zinc and vitamin D-rich foods; avoid extreme calorie cuts.'], care: ['Be gentle when washing and drying; avoid tight styles.'], see: 'A dermatologist early; treatments such as minoxidil work best when started early.' },
    grey: { name: 'Early greying', food: ['B12, copper and iron foods: dairy, eggs, nuts, seeds, lentils, leafy greens; amla for vitamin C.'], care: ['Don’t smoke; manage stress.'], see: 'A doctor to check B12, thyroid and vitamin D if greying starts before about 25–30.' },
    dryhair: { name: 'Dry or frizzy hair', food: ['Healthy fats and enough water.'], care: ['Condition after every wash; limit heat tools and harsh colouring.', 'Use a silk or satin pillowcase; trim split ends every 8–10 weeks.'], see: '' }
  };
  FP.GLOW_DAILY = ['Drink your water target', 'Protein at every meal', '2 servings of fruit, one rich in vitamin C', 'Sunscreen in the morning', '7–9 hours of sleep'];
})(typeof window !== 'undefined' ? window : globalThis);
