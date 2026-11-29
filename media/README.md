# Exercise media (licensed 3D animations)

FitPath shows a realistic 3D animation for an exercise when a file for it is listed in `manifest.json`. Anything not listed keeps the built-in drawing and muscle map.

## How to add your files

1. Buy or license the animations (for example ExerciseDB, MoveKit or Gym Visual). Check that the licence allows use in a public web app, and add any credit line it requires to `privacy.html` or the footer.
2. Name each file after the FitPath id below, e.g. `dbbench.gif`, `latpd.mp4`, and put it in this folder. GIF, WebP, PNG, JPG, MP4 and WebM work. Keep files under about 1 MB each (MP4 or WebP is much smaller than GIF).
3. List them in `manifest.json`:

```json
{
  "dbbench": "dbbench.gif",
  "latpd": "latpd.mp4"
}
```

4. Commit and push. The site picks them up automatically.

## Exercises to buy (47)

| FitPath id | Exercise (search this name in the library) | Muscles |
|---|---|---|
| `legpress` | Leg press | Quads, Glutes, Hamstrings, Calves |
| `gobsquat` | Goblet squat | Quads, Glutes, Hamstrings, Lower back |
| `bbsquat` | Barbell back squat | Quads, Glutes, Hamstrings, Lower back |
| `rdl` | Romanian deadlift (dumbbells) | Hamstrings, Glutes, Lower back, Forearms |
| `dbbench` | Dumbbell bench or floor press | Chest, Shoulders, Triceps |
| `latpd` | Lat pulldown | Lats, Biceps, Forearms, Traps |
| `dbrow` | One-arm dumbbell row | Lats, Traps, Biceps, Shoulders, Forearms |
| `cablerow` | Seated cable row | Lats, Traps, Biceps, Shoulders |
| `ohp` | Dumbbell shoulder press | Shoulders, Triceps, Traps |
| `lunge` | Reverse lunge | Quads, Glutes, Hamstrings, Calves |
| `stepup` | Step-up | Quads, Glutes, Hamstrings, Calves |
| `hipthrust` | Hip thrust | Glutes, Hamstrings, Quads |
| `bridge` | Glute bridge | Glutes, Hamstrings, Lower back |
| `latraise` | Lateral raise | Shoulders, Traps |
| `plank` | Plank | Abs, Obliques, Shoulders |
| `deadbug` | Dead bug | Abs, Obliques |
| `birddog` | Bird-dog | Lower back, Glutes, Abs |
| `sidepl` | Side plank | Obliques, Abs, Shoulders |
| `sitstand` | Sit-to-stand from a chair | Quads, Glutes, Hamstrings, Lower back |
| `wallpush` | Wall push-up | Chest, Shoulders, Triceps |
| `inclpush` | Incline push-up | Chest, Shoulders, Triceps, Abs |
| `pushup` | Push-up | Chest, Shoulders, Triceps, Abs |
| `archer` | Archer push-up | Chest, Shoulders, Triceps, Abs |
| `calf` | Standing calf raise | Calves |
| `bwsquat` | Bodyweight squat | Quads, Glutes, Hamstrings, Lower back |
| `splitsq` | Bulgarian split squat | Quads, Glutes, Hamstrings, Calves |
| `pistol` | Pistol squat to a box | Quads, Glutes, Hamstrings, Lower back |
| `invrow` | Inverted row | Lats, Traps, Biceps, Abs |
| `pullup` | Pull-up | Lats, Biceps, Forearms, Traps |
| `negpull` | Pull-up negatives | Lats, Biceps, Forearms, Traps |
| `dips` | Dips (bars or two sturdy chairs) | Triceps, Chest, Shoulders |
| `pike` | Pike push-up | Shoulders, Triceps, Traps |
| `hollow` | Hollow body hold | Abs, Obliques |
| `lsit` | L-sit hold | Abs, Triceps, Quads |
| `hswall` | Wall handstand hold | Shoulders, Triceps, Traps, Abs |
| `mclimb` | Mountain climbers (slow) | Abs, Quads, Shoulders |
| `jacks` | Jumping jacks | Calves, Quads, Shoulders |
| `stepjack` | Step jacks | Quads, Shoulders, Calves |
| `burpee` | Burpee | Quads, Chest, Shoulders, Abs, Calves |
| `sqreach` | Squat to overhead reach | Quads, Glutes, Shoulders |
| `march` | Marching on the spot | Quads, Calves |
| `bandrow` | Band row | Lats, Traps, Biceps, Shoulders |
| `bandpress` | Band chest press | Chest, Shoulders, Triceps |
| `run` | Running (treadmill or outdoor) | Quads, Hamstrings, Calves, Glutes, Abs |
| `walk` | Brisk walking | Quads, Calves, Glutes, Hamstrings |
| `cycle` | Cycling / stationary bike | Quads, Glutes, Calves, Hamstrings |
| `skip` | Skipping rope | Calves, Quads, Shoulders, Forearms |
