# Exercise media coverage

Audit of 29 December 2026, commit 2634a7d. Names come from every plan the generator can make (6 goals, 4 levels, 3 to 6 days a week: 96 plans). "Main" is the number of those plans that contain the exercise, "Alt" the number that offer it as a swap. Web and mobile registries match for every ID (checked by `exerciseVideo.test.js`).

- Names a plan can show: 98. With a photo: 97. With a clip: 26.
- Media IDs: 87 photos, 19 clips.
- EN and TR instructions complete: 120 of 120.

Priority: P1 = main exercise without a clip, P2 = swap exercise, P3 = cyclic cardio or not offered by any plan.

| Exercise | ID | Group | Equipment | Main | Alt | Photo | Clip | EN/TR | Priority | Issue |
|---|---|---|---|---|---|---|---|---|---|---|
| Barbell Bench Press | bench-press | chest | Barbell, Bench, Rack | 64 | 16 | yes | yes | yes | done |  |
| Dumbbell Curls | dumbbell-curl | arms | Dumbbells | 64 | 16 | yes | yes | yes | done |  |
| Barbell Back Squat | back-squat | legs | Barbell, Rack | 64 | 0 | yes | yes | yes | done |  |
| Barbell Bent-Over Row | barbell-row | back | Barbell | 64 | 0 | yes | yes | yes | done |  |
| Tricep Rope Pushdown | tricep-pushdown | arms | Cable Machine, Rope Attachment | 64 | 0 | yes | yes | yes | done |  |
| Barbell Deadlift | deadlift | fullbody | Barbell | 48 | 0 | yes | yes | yes | done |  |
| Face Pulls | face-pull | shoulders | Cable Machine, Rope Attachment | 48 | 0 | yes | **no** | yes | P1 | Clips rejected three times (rope drops to the waist). Photo stays. |
| Leg Extension | leg-extension | legs | Leg Extension Machine | 48 | 0 | yes | yes | yes | done |  |
| Leg Press | leg-press | legs | Leg Press Machine | 32 | 64 | yes | yes | yes | done |  |
| Dumbbell Shoulder Press | dumbbell-shoulder-press | shoulders | Dumbbells | 32 | 16 | yes | yes | yes | done |  |
| Pull-ups or Lat Pulldown | pull-up | back | Pull-up Bar | 32 | 0 | yes | yes | yes | done | Feet come close to the floor at the bottom; a bent-knee replacement is already planned. |
| Incline Dumbbell Flyes | incline-dumbbell-fly | chest | Dumbbells, Bench | 32 | 0 | yes | **no** | yes | P1 | Downloaded clip rejected: elbows bend to about 90°, reads as a press. |
| Calf Raises | calf-raise | legs | Bodyweight, Barbell, or Machine | 32 | 0 | yes | yes | yes | done | Media shows dumbbells on a flat floor; text lists no dumbbells and describes a step edge. |
| Light Walk, Yoga, or Stretching | walking | cardio | Outdoors or Treadmill | 32 | 0 | yes | **no** | yes | P3 (cyclic) |  |
| Pull-ups | pull-up | back | Pull-up Bar | 32 | 0 | yes | yes | yes | done | Feet come close to the floor at the bottom; a bent-knee replacement is already planned. |
| Leg Curl | lying-leg-curl | legs | Leg Curl Machine | 32 | 0 | yes | yes | yes | done | Text says "lie prone or sit"; media shows prone only. |
| Hip Thrusts or Glute Bridges | hip-thrust | legs | Barbell, Bench | 32 | 0 | yes | yes | yes | done | Clip is shallow; a deeper replacement is already planned in Flow. |
| Ab Wheel Rollout | ab-wheel | core | Ab Wheel | 32 | 0 | yes | yes | yes | done |  |
| Steady-State Cardio | running | cardio | Treadmill or Outdoors | 32 | 0 | yes | **no** | yes | P3 (cyclic) |  |
| Dumbbell Bench Press | dumbbell-bench-press | chest | Dumbbells, Bench | 16 | 64 | yes | yes | yes | done |  |
| Dumbbell Rows | one-arm-row | back | Dumbbell, Bench | 16 | 64 | yes | yes | yes | done |  |
| Barbell Curls | barbell-curl | arms | Barbell | 16 | 64 | yes | **no** | yes | P1 |  |
| Romanian Deadlift | romanian-deadlift | legs | Barbell | 16 | 48 | yes | yes | yes | done |  |
| Cable Flyes | cable-fly | chest | Cable Machine | 16 | 32 | yes | **no** | yes | P1 |  |
| Hanging Leg Raises | hanging-leg-raise | core | Pull-up Bar | 16 | 32 | yes | **no** | yes | P1 |  |
| Goblet Squats | goblet-squat | legs | Dumbbell or Kettlebell | 16 | 16 | yes | yes | yes | done |  |
| Incline Dumbbell Bench | incline-dumbbell-press | chest | Dumbbells, Incline Bench | 16 | 0 | yes | yes | yes | done |  |
| Light Cardio | walking | cardio | Outdoors or Treadmill | 16 | 0 | yes | **no** | yes | P3 (cyclic) |  |
| Light Walk or Stretch Session | walking | cardio | Outdoors or Treadmill | 16 | 0 | yes | **no** | yes | P3 (cyclic) |  |
| Incline Dumbbell Press | incline-dumbbell-press | chest | Dumbbells, Incline Bench | 16 | 0 | yes | yes | yes | done |  |
| Ab Wheel Rollout or Hanging Leg Raises | ab-wheel | core | Ab Wheel | 16 | 0 | yes | yes | yes | done |  |
| Overhead Press | overhead-press | shoulders | Barbell, Rack | 16 | 0 | yes | **no** | yes | P1 | Two downloaded clips rejected (knee dip; bar behind the head). Text says "neutral grip", a barbell needs an overhand grip. |
| Lateral Raises | lateral-raise | shoulders | Dumbbells | 16 | 0 | yes | **no** | yes | P1 |  |
| Yoga Flow or Stretching Session | yoga | flexibility | Yoga Mat | 16 | 0 | yes | **no** | yes | photo is enough |  |
| HIIT - Intervals | running | cardio | Treadmill or Outdoors | 16 | 0 | yes | **no** | yes | P3 (cyclic) |  |
| Yoga/Flexibility Flow | yoga | flexibility | Yoga Mat | 16 | 0 | yes | **no** | yes | photo is enough |  |
| Smith Machine Squat | smith-machine-squat | legs | Smith Machine | 0 | 64 | yes | **no** | yes | P2 |  |
| Machine Press | machine-chest-press | chest | Chest Press Machine | 0 | 64 | yes | **no** | yes | P2 |  |
| Machine Row | machine-row | back | Row Machine | 0 | 64 | yes | **no** | yes | P2 |  |
| Cable Curls | cable-curl | arms | Cable Machine | 0 | 64 | yes | **no** | yes | P2 |  |
| Assisted Pull-ups | assisted-pull-up | back | Assisted Pull-up Machine | 0 | 64 | yes | **no** | yes | P2 |  |
| Resistance Band Pull-ups | band-pull-up | back | Pull-up Bar, Resistance Band | 0 | 64 | yes | **no** | yes | P2 |  |
| Dips | dip | arms | Dip Station or Bench | 0 | 64 | yes | **no** | yes | P2 |  |
| Swimming | swimming | cardio | Pool | 0 | 64 | yes | **no** | yes | P3 (cyclic) |  |
| Lat Pulldown | lat-pulldown | back | Cable Machine | 0 | 48 | yes | **no** | yes | P2 |  |
| Trap Bar Deadlift | trap-bar-deadlift | fullbody | Trap Bar | 0 | 48 | yes | **no** | yes | P2 |  |
| Light cycling | cycling | cardio | Bicycle or Stationary Bike | 0 | 48 | yes | **no** | yes | P3 (cyclic) |  |
| Machine Flyes | machine-fly | chest | Chest Fly Machine | 0 | 48 | yes | **no** | yes | P2 |  |
| Overhead Extension | overhead-tricep-extension | arms | Dumbbell or EZ Bar | 0 | 48 | yes | **no** | yes | P2 |  |
| Reverse Pec Deck | reverse-pec-deck | shoulders | Rear Delt Machine | 0 | 48 | yes | **no** | yes | P2 |  |
| Band Pull-aparts | band-pull-apart | shoulders | Resistance Band | 0 | 48 | yes | **no** | yes | P2 |  |
| Good Mornings | good-morning | legs | Barbell, Rack | 0 | 48 | yes | **no** | yes | P2 |  |
| Cable Crunches | cable-crunch | core | Cable Machine, Rope Attachment | 0 | 48 | yes | **no** | yes | P2 |  |
| Machine Shoulder Press | machine-shoulder-press | shoulders | Shoulder Press Machine | 0 | 48 | yes | **no** | yes | P2 |  |
| Incline Barbell Press | incline-bench-press | chest | Barbell, Incline Bench, Rack | 0 | 32 | yes | **no** | yes | P2 |  |
| Machine Incline Press | machine-incline-press | chest | Incline Press Machine | 0 | 32 | yes | **no** | yes | P2 |  |
| Elliptical | elliptical | cardio | Elliptical Machine | 0 | 32 | yes | **no** | yes | P3 (cyclic) |  |
| Barbell Overhead Press | overhead-press | shoulders | Barbell, Rack | 0 | 32 | yes | **no** | yes | P1 | Two downloaded clips rejected (knee dip; bar behind the head). Text says "neutral grip", a barbell needs an overhand grip. |
| Hack Squat | hack-squat | legs | Hack Squat Machine | 0 | 32 | yes | **no** | yes | P2 |  |
| Sissy Squats | sissy-squat | legs | Bodyweight | 0 | 32 | yes | **no** | yes | P2 |  |
| Front Squats (light) | front-squat | legs | Barbell, Rack | 0 | 32 | yes | **no** | yes | P2 |  |
| Leg Press Calf Raises | none | legs | Leg Press Machine | 0 | 32 | **no** | **no** | yes | P2 | No photo yet; app shows the icon fallback. |
| Smith Machine Calf Raises | smith-machine-calf-raise | legs | Smith Machine, Step | 0 | 32 | yes | **no** | yes | P2 |  |
| Mobility work | mobility | flexibility | Yoga Mat | 0 | 32 | yes | **no** | yes | photo is enough |  |
| Seal Row | seal-row | back | Raised Bench, Barbell or Dumbbells | 0 | 32 | yes | **no** | yes | P2 |  |
| Machine Curls | machine-curl | arms | Biceps Curl Machine | 0 | 32 | yes | **no** | yes | P2 |  |
| Romanian Deadlift (light) | romanian-deadlift | legs | Barbell | 0 | 32 | yes | yes | yes | done |  |
| Bulgarian Split Squats | bulgarian-split-squat | legs | Dumbbells or Barbell, Bench | 0 | 32 | yes | **no** | yes | P2 |  |
| Smith Machine Hip Thrusts | smith-machine-hip-thrust | legs | Smith Machine, Bench | 0 | 32 | yes | **no** | yes | P2 |  |
| Running | running | cardio | Treadmill or Outdoors | 0 | 32 | yes | **no** | yes | P3 (cyclic) |  |
| Cycling | cycling | cardio | Bicycle or Stationary Bike | 0 | 32 | yes | **no** | yes | P3 (cyclic) |  |
| Rowing | rowing | cardio | Rowing Machine | 0 | 32 | yes | **no** | yes | P3 (cyclic) |  |
| Push-ups | push-up | chest | Bodyweight | 0 | 16 | yes | **no** | yes | P2 |  |
| Treadmill | running | cardio | Treadmill or Outdoors | 0 | 16 | yes | **no** | yes | P3 (cyclic) |  |
| Bike | cycling | cardio | Bicycle or Stationary Bike | 0 | 16 | yes | **no** | yes | P3 (cyclic) |  |
| Jump rope | jump-rope | cardio | Jump Rope | 0 | 16 | yes | **no** | yes | P3 (cyclic) |  |
| Barbell Rows | barbell-row | back | Barbell | 0 | 16 | yes | yes | yes | done |  |
| Cable Rows | seated-cable-row | back | Cable Machine | 0 | 16 | yes | **no** | yes | P2 |  |
| Tricep Machine | tricep-machine | arms | Triceps Machine | 0 | 16 | yes | **no** | yes | P2 |  |
| Yoga | yoga | flexibility | Yoga Mat | 0 | 16 | yes | **no** | yes | photo is enough |  |
| Dumbbell Flyes | dumbbell-fly | chest | Dumbbells, Bench | 0 | 16 | yes | **no** | yes | P2 |  |
| Leg Curls | lying-leg-curl | legs | Leg Curl Machine | 0 | 16 | yes | yes | yes | done | Text says "lie prone or sit"; media shows prone only. |
| Leg Press (high reps) | leg-press | legs | Leg Press Machine | 0 | 16 | yes | yes | yes | done |  |
| Smith Machine Squat (high reps) | smith-machine-squat | legs | Smith Machine | 0 | 16 | yes | **no** | yes | P2 |  |
| Decline Sit-ups | decline-sit-up | core | Decline Bench | 0 | 16 | yes | **no** | yes | P2 |  |
| Cable Lateral Raises | cable-lateral-raise | shoulders | Cable Machine | 0 | 16 | yes | **no** | yes | P2 |  |
| Machine Lateral Raises | machine-lateral-raise | shoulders | Lateral Raise Machine | 0 | 16 | yes | **no** | yes | P2 |  |
| Overhead Tricep Extension | overhead-tricep-extension | arms | Dumbbell or EZ Bar | 0 | 16 | yes | **no** | yes | P2 |  |
| Foam rolling | foam-rolling | flexibility | Foam Roller | 0 | 16 | yes | **no** | yes | photo is enough |  |
| Incline treadmill walk | incline-walk | cardio | Outdoors or Treadmill | 0 | 16 | yes | **no** | yes | P3 (cyclic) | Photo is right, but text and equipment come from "walking" (Outdoors or Treadmill, no incline). |
| Plank | plank | core | Bodyweight | 0 | 16 | yes | **no** | yes | photo is enough |  |
| Dead Bug | dead-bug | core | Yoga Mat | 0 | 16 | yes | **no** | yes | P2 |  |
| Sprint intervals on bike | cycling | cardio | Stationary Bike | 0 | 16 | yes | **no** | yes | P3 (cyclic) |  |
| Rowing intervals | rowing | cardio | Rowing Machine | 0 | 16 | yes | **no** | yes | P3 (cyclic) |  |
| Jump rope intervals | jump-rope | cardio | Jump Rope | 0 | 16 | yes | **no** | yes | P3 (cyclic) |  |
| Pilates | pilates | flexibility | Yoga Mat | 0 | 16 | yes | **no** | yes | photo is enough |  |
| Tai Chi | tai-chi | flexibility | None | 0 | 16 | yes | **no** | yes | P3 (cyclic) |  |
| Dynamic stretching | dynamic-stretching | flexibility | None | 0 | 16 | yes | **no** | yes | photo is enough |  |
| pull ups | pull-up | back | Pull-up Bar | 0 | 0 | yes | yes | yes | done | Feet come close to the floor at the bottom; a bent-knee replacement is already planned. |
| squat | back-squat | legs | Barbell, Rack | 0 | 0 | yes | yes | yes | done |  |
| back squat | back-squat | legs | Barbell, Rack | 0 | 0 | yes | yes | yes | done |  |
| dumbbell squat | dumbbell-squat | legs | Dumbbells | 0 | 0 | yes | **no** | yes | P3 |  |
| sumo squat | sumo-squat | legs | Bodyweight or Dumbbell | 0 | 0 | yes | **no** | yes | P3 |  |
| lunges | lunge | legs | Bodyweight or Dumbbells | 0 | 0 | yes | **no** | yes | P3 |  |
| lunge | lunge | legs | Bodyweight or Dumbbells | 0 | 0 | yes | **no** | yes | P3 |  |
| dumbbell lunges | lunge | legs | Dumbbells | 0 | 0 | yes | **no** | yes | P3 |  |
| lying leg curl | lying-leg-curl | legs | Leg Curl Machine | 0 | 0 | yes | yes | yes | done | Text says "lie prone or sit"; media shows prone only. |
| glute bridge | glute-bridge | legs | Bodyweight or Barbell | 0 | 0 | yes | **no** | yes | P3 |  |
| step-ups | step-up | legs | Box or Bench, Optional Dumbbells | 0 | 0 | yes | **no** | yes | P3 |  |
| step ups | step-up | legs | Box or Bench, Optional Dumbbells | 0 | 0 | yes | **no** | yes | P3 |  |
| hammer curls | hammer-curl | arms | Dumbbells | 0 | 0 | yes | **no** | yes | P3 |  |
| concentration curls | concentration-curl | arms | Dumbbell | 0 | 0 | yes | **no** | yes | P3 |  |
| tricep pushdown | tricep-pushdown | arms | Cable Machine | 0 | 0 | yes | yes | yes | done |  |
| crunches | crunch | core | Bodyweight | 0 | 0 | yes | **no** | yes | P3 |  |
| crunch | crunch | core | Bodyweight | 0 | 0 | yes | **no** | yes | P3 |  |
| mountain climbers | mountain-climber | cardio | Bodyweight | 0 | 0 | yes | **no** | yes | P3 |  |
| kettlebell swings | kettlebell-swing | fullbody | Kettlebell | 0 | 0 | yes | **no** | yes | P3 |  |
| stretching | stretching | flexibility | None | 0 | 0 | yes | **no** | yes | photo is enough |  |
| skull crusher | skull-crusher | arms | Barbell or EZ Bar, Bench | 0 | 0 | yes | **no** | yes | P3 |  |
| seated leg curl | none | legs | Leg Curl Machine | 0 | 0 | **no** | **no** | yes | P3 | No usable photo: the generated one puts the ankle roller on the front of the leg (leg extension setup). |
