// Plans are stored in English and other logic matches on those strings (muscle
// group → category, focus → rest day), so text is translated only for display.
const tr = {
  // Muscle groups
  Quadriceps: 'Ön Bacak',
  Glutes: 'Kalça',
  Hamstrings: 'Arka Bacak',
  Calves: 'Baldır',
  Chest: 'Göğüs',
  'Upper Chest': 'Üst Göğüs',
  Back: 'Sırt',
  Shoulders: 'Omuz',
  'Front Delts': 'Ön Omuz',
  'Rear Delts': 'Arka Omuz',
  Biceps: 'Ön Kol',
  Triceps: 'Arka Kol',
  Core: 'Merkez Bölge',
  Abs: 'Karın',
  'Full Body': 'Tüm Vücut',

  // Warm-up set loads
  bodyweight: 'vücut ağırlığı',
  bar: 'boş bar',

  // Warm-up
  '3 mins light cardio (walking, easy bike)': '3 dk hafif kardiyo (yürüyüş, rahat bisiklet)',
  '3 mins light cardio': '3 dk hafif kardiyo',
  '2 mins light cardio': '2 dk hafif kardiyo',
  '3 mins easy pace cardio': '3 dk rahat tempoda kardiyo',
  '2 mins light jogging or rowing': '2 dk hafif koşu veya kürek',
  'Arm circles 10x each direction': 'Kol çevirme, her yöne 10 tekrar',
  'Arm swings 10x each direction': 'Kol sallama, her yöne 10 tekrar',
  'Leg swings 10x each leg': 'Bacak sallama, her bacak 10 tekrar',
  'Bodyweight squats 10x': 'Ağırlıksız squat, 10 tekrar',
  'Push-ups 5x (or wall push-ups)': 'Şınav, 5 tekrar (veya duvar şınavı)',
  'Light push-ups 5x': 'Hafif şınav, 5 tekrar',
  'Light push-ups 8x': 'Hafif şınav, 8 tekrar',
  'Cat-cow stretches 8x': 'Kedi-inek esnemesi, 8 tekrar',
  'Band pull-aparts 15x': 'Bantla yana açış, 15 tekrar',
  'Scapular pull-ups 8x': 'Kürek kemiği barfiksi, 8 tekrar',
  'Light lateral raises 12x': 'Hafif yana açış, 12 tekrar',
  'Glute bridges 10x': 'Kalça köprüsü, 10 tekrar',
  'Glute bridges 12x': 'Kalça köprüsü, 12 tekrar',
  '2 mins dynamic stretching': '2 dk dinamik esneme',
  ' gradual pace increase over 3 mins': 'Tempoyu 3 dakikada kademeli artırın',

  // Cool-down
  'Deep breathing': 'Derin nefes',
  'Chest & Front Shoulder Stretch': 'Göğüs ve Ön Omuz Esnetme',
  'Chest Stretch': 'Göğüs Esnetme',
  'Back Stretch': 'Sırt Esnetme',
  'Shoulder Stretch': 'Omuz Esnetme',
  'Tricep Stretch': 'Arka Kol Esnetme',
  'Bicep Stretch': 'Ön Kol Esnetme',
  'Quadriceps Stretch': 'Ön Bacak Esnetme',
  'Hamstring Stretch': 'Arka Bacak Esnetme',
  'Hip Flexor Stretch': 'Kalça Fleksörü Esnetme',
  'Glute Stretch': 'Kalça Esnetme',
  'Calf Stretch': 'Baldır Esnetme',
  'Full Body Stretch': 'Tüm Vücut Esnetme',
  "Child's Pose": 'Çocuk Pozu',

  // Recovery tips
  'Focus on form over weight. Rest 48 hours before next full-body session.':
    'Ağırlıktan çok forma odaklanın. Bir sonraki tüm vücut antrenmanından önce 48 saat dinlenin.',
  'Power day - prioritize quality reps. Light cardio to promote recovery.':
    'Güç günü: kaliteli tekrarlara öncelik verin. Hafif kardiyo toparlanmayı destekler.',
  'Higher reps focus on muscle pump. Stay hydrated.':
    'Yüksek tekrarlarda kasın dolduğunu hissetmeye odaklanın. Bol su için.',
  'Prioritize sleep tonight. Hydrate well.': 'Bu gece uykunuza öncelik verin. Bol su için.',
  'Push day. Adequate protein intake crucial for recovery.':
    'İtiş günü. Toparlanmak için yeterli protein almak çok önemli.',
  'Pull day. Avoid deadlifts today to manage fatigue.':
    'Çekiş günü. Yorgunluğu kontrol etmek için bugün deadlift yapmayın.',
  'Leg day is demanding. Ensure adequate carbs and protein post-workout.':
    'Bacak günü zorludur. Antrenmandan sonra yeterli karbonhidrat ve protein alın.',
  'Lighter session to close the week. Strict form on isolation work — no swinging.':
    'Haftayı daha hafif bir antrenmanla kapatın. İzolasyon hareketlerinde formu koruyun, ağırlığı sallamayın.',
  'Intense push session. Prioritize sleep and protein.':
    'Yoğun bir itiş antrenmanı. Uykuya ve proteine öncelik verin.',
  'High volume leg day. Hydrate well.': 'Yüksek hacimli bacak günü. Bol su için.',
  'Complete rest day. Focus on sleep and hydration.': 'Tam dinlenme günü. Uykuya ve su içmeye odaklanın.',
  'Pull day. Back-dominant session.': 'Çekiş günü. Sırt ağırlıklı antrenman.',
  'Posterior chain focus. Good day to emphasize stretching.':
    'Vücudun arka zincirine odaklanın. Esneme için iyi bir gün.',
  'Focus on mobility and flexibility work.': 'Hareketlilik ve esneklik çalışmalarına odaklanın.',
  'Full rest day. Prepare mentally and physically for the upcoming week.':
    'Tam dinlenme günü. Yeni haftaya zihnen ve bedenen hazırlanın.',
  'Keep the pace conversational — this session supports recovery, not fatigue.':
    'Rahatça konuşabileceğiniz bir tempoda kalın. Bu antrenman yormak için değil, toparlanmak için.',
  'Seven sessions a week only works if this one stays genuinely easy.':
    'Haftada yedi antrenman, ancak bu seans gerçekten kolay kalırsa sürdürülebilir.',
  'Endurance training. Stay hydrated.': 'Dayanıklılık antrenmanı. Bol su için.',

  // Progression guidance
  'Week 1-2: Build base fitness. Week 3-4: Increase intensity. Week 5: Focus on recovery.':
    '1-2. hafta: Temel kondisyon kazanın. 3-4. hafta: Yoğunluğu artırın. 5. hafta: Toparlanmaya odaklanın.',
  'Week 1-2: Master form and movement. Week 3-4: Add 1-2 reps per set. Week 5: Increase weight 5-10lbs.':
    '1-2. hafta: Formu ve hareketi oturtun. 3-4. hafta: Her sete 1-2 tekrar ekleyin. 5. hafta: Ağırlığı 2,5-5 kg artırın.',
  'Focus on explosive movement. Add 1 rep to cardio each week.':
    'Patlayıcı harekete odaklanın. Kardiyoya her hafta 1 tekrar ekleyin.',
  'Week 1-2: Get a good pump. Week 3-4: Add 2-3 reps. Week 5: Increase weight.':
    '1-2. hafta: Kasın dolduğunu hissedin. 3-4. hafta: 2-3 tekrar ekleyin. 5. hafta: Ağırlığı artırın.',
  'Rest day - focus on recovery and preparing for the week ahead.':
    'Dinlenme günü: toparlanmaya ve yeni haftaya hazırlanmaya odaklanın.',
  'Week 1-2: Dial in form. Week 3-4: Add 1-2 reps or 5lbs. Week 5: Deload.':
    '1-2. hafta: Formu oturtun. 3-4. hafta: 1-2 tekrar veya 2,5 kg ekleyin. 5. hafta: Yükü hafifletin.',
  'Week 1-2: Focus on mind-muscle connection. Week 3-4: Add 1-2 reps. Week 5: Deload.':
    '1-2. hafta: Çalışan kası hissetmeye odaklanın. 3-4. hafta: 1-2 tekrar ekleyin. 5. hafta: Yükü hafifletin.',
  'Week 1-2: Form focus. Week 3-4: Add 1-2 reps or 5-10lbs to squats. Week 5: Deload.':
    "1-2. hafta: Forma odaklanın. 3-4. hafta: Squat'a 1-2 tekrar veya 2,5-5 kg ekleyin. 5. hafta: Yükü hafifletin.",
  'Week 1-2: Master form. Week 3-4: Add 1-2 reps per set. Week 5: Increase weight slightly.':
    '1-2. hafta: Formu oturtun. 3-4. hafta: Her sete 1-2 tekrar ekleyin. 5. hafta: Ağırlığı biraz artırın.',
  'Week 1-3: Build strength. Week 4: Add 2-3 reps. Week 5: Deload week.':
    '1-3. hafta: Güç kazanın. 4. hafta: 2-3 tekrar ekleyin. 5. hafta: Yük hafifletme haftası.',
  'Week 1-3: Build strength on main lifts. Week 4-5: Add reps.':
    '1-3. hafta: Ana hareketlerde güç kazanın. 4-5. hafta: Tekrar ekleyin.',
  'Recovery is crucial for progress.': 'İlerlemek için toparlanma şarttır.',
  'Week 1-3: Build strength. Week 4: Add reps. Week 5: Deload.':
    '1-3. hafta: Güç kazanın. 4. hafta: Tekrar ekleyin. 5. hafta: Yükü hafifletin.',
  'Week 1-3: Strength phase. Week 4-5: Hypertrophy phase.':
    '1-3. hafta: Güç dönemi. 4-5. hafta: Kas geliştirme dönemi.',
  'Support your training with adequate recovery.': 'Antrenmanınızı yeterli dinlenmeyle destekleyin.',
  'Sleep, hydrate, and eat well.': 'İyi uyuyun, bol su için ve iyi beslenin.',
  'Add 2-3 minutes of cardio each week, up to 45 minutes.':
    'Her hafta 2-3 dakika kardiyo ekleyin, en fazla 45 dakikaya çıkın.',
  'Keep intensity very low — this day protects the rest of your week.':
    'Yoğunluğu çok düşük tutun. Bu gün, haftanın geri kalanını korur.',

  // Equipment
  'Ab Wheel': 'Karın Tekerleği',
  Barbell: 'Halter',
  Bench: 'Sehpa',
  'Incline Bench': 'Eğimli Sehpa',
  Rack: 'Halter Sehpası',
  'Bicycle or Stationary Bike': 'Bisiklet veya Kondisyon Bisikleti',
  Bodyweight: 'Vücut Ağırlığı',
  'Bodyweight or Barbell': 'Vücut Ağırlığı veya Halter',
  'Bodyweight or Dumbbell': 'Vücut Ağırlığı veya Dambıl',
  'Bodyweight or Dumbbells': 'Vücut Ağırlığı veya Dambıl',
  'Bodyweight, Barbell, or Machine': 'Vücut Ağırlığı, Halter veya Makine',
  'Box or Bench': 'Kutu veya Sehpa',
  'Optional Dumbbells': 'İsteğe Bağlı Dambıl',
  'Cable Machine': 'Kablo Makinesi',
  'Rope Attachment': 'Halat Aparatı',
  'Dip Station or Bench': 'Dips İstasyonu veya Sehpa',
  Dumbbell: 'Dambıl',
  Dumbbells: 'Dambıl',
  'Dumbbell or EZ Bar': 'Dambıl veya EZ Bar',
  'Barbell or EZ Bar': 'Halter veya EZ Bar',
  'Dumbbell or Kettlebell': 'Dambıl veya Kettlebell',
  'Dumbbells or Barbell': 'Dambıl veya Halter',
  Kettlebell: 'Kettlebell',
  'Leg Curl Machine': 'Leg Curl Makinesi',
  'Leg Extension Machine': 'Leg Extension Makinesi',
  'Leg Press Machine': 'Leg Press Makinesi',
  None: 'Gerekmez',
  'Outdoors or Treadmill': 'Açık Hava veya Koşu Bandı',
  'Treadmill or Outdoors': 'Koşu Bandı veya Açık Hava',
  'Pull-up Bar': 'Barfiks Barı',
  'Yoga Mat': 'Yoga Matı',
  'Smith Machine': 'Smith Makinesi',
  'Hack Squat Machine': 'Hack Squat Makinesi',
  Step: 'Basamak',
  'Trap Bar': 'Trap Bar (Altıgen Bar)',
  'Chest Press Machine': 'Göğüs Press Makinesi',
  'Incline Press Machine': 'Eğimli Press Makinesi',
  'Chest Fly Machine': 'Göğüs Fly Makinesi',
  'Row Machine': 'Sırt Çekiş Makinesi',
  'Raised Bench': 'Yükseltilmiş Sehpa',
  'Barbell or Dumbbells': 'Halter veya Dambıl',
  'Assisted Pull-up Machine': 'Destekli Barfiks Makinesi',
  'Resistance Band': 'Direnç Bandı',
  'Shoulder Press Machine': 'Omuz Press Makinesi',
  'Lateral Raise Machine': 'Yana Açış Makinesi',
  'Rear Delt Machine': 'Arka Omuz Makinesi',
  'Biceps Curl Machine': 'Biceps Curl Makinesi',
  'Triceps Machine': 'Arka Kol Makinesi',
  'Decline Bench': 'Ters Eğimli Sehpa',
  Pool: 'Havuz',
  'Elliptical Machine': 'Eliptik Bisiklet',
  'Rowing Machine': 'Kürek Makinesi',
  'Jump Rope': 'Atlama İpi',
  'Stationary Bike': 'Kondisyon Bisikleti',
  'Foam Roller': 'Köpük Rulo',

  // General instructions for exercises without their own entry
  'Position yourself at the equipment with proper posture and grip': 'Ekipmanda doğru duruşu ve tutuşu alın',
  'Press or move weight away from body in a controlled manner': 'Ağırlığı kontrollü şekilde vücudunuzdan uzağa itin',
  'Exhale during the pushing phase, inhale during the return': 'İterken nefes verin, dönerken nefes alın',
  'Not using full range of motion or letting elbows flare out excessively':
    'Hareketi yarım yapmak veya dirsekleri fazla açmak',
  'Control the weight throughout, keep shoulders stable': 'Ağırlığı hep kontrol edin, omuzları sabit tutun',
  'Maintain neutral spine and engage your core': 'Omurganızı nötr tutun ve karnınızı sıkın',
  'Pull or row the weight while retracting shoulder blades': 'Kürek kemiklerini birbirine yaklaştırarak ağırlığı çekin',
  'Exhale while pulling, inhale while extending': 'Çekerken nefes verin, uzatırken nefes alın',
  'Rounding your lower back or using momentum instead of strength': 'Beli yuvarlamak veya güç yerine savurma kullanmak',
  'Keep your spine neutral, do not hyperextend lower back': 'Omurganızı nötr tutun, belinizi aşırı geriye bükmeyin',
  'Position feet shoulder-width apart with proper alignment': 'Ayaklarınızı omuz genişliğinde, düzgün hizada yerleştirin',
  'Lower and raise your body through hip and knee extension': 'Kalça ve dizlerden bükülüp açılarak alçalın ve yükselin',
  'Inhale during descent, exhale during ascent': 'İnerken nefes alın, çıkarken nefes verin',
  'Knees caving inward or not achieving proper depth': 'Dizlerin içe çökmesi veya yeterince inmemek',
  'Keep knees tracking over toes, maintain upright torso': 'Dizleri ayak uçları hizasında, gövdeyi dik tutun',
  'Stand upright with core engaged and shoulders relaxed': 'Karnınız sıkı, omuzlarınız rahat şekilde dik durun',
  'Raise weight overhead or to sides in a controlled arc': 'Ağırlığı kontrollü şekilde başınızın üstüne veya yanlara kaldırın',
  'Exhale while raising, inhale while lowering': 'Kaldırırken nefes verin, indirirken nefes alın',
  'Arching lower back excessively or using too much weight': 'Beli aşırı bükmek veya fazla ağırlık kullanmak',
  'Brace your core, avoid hyperextending lower back': 'Karnınızı sıkın, belinizi aşırı geriye bükmeyin',
  'Keep elbows pinned to your sides or in fixed position': 'Dirsekleri gövdenize yapışık veya sabit tutun',
  'Flex or extend at the elbow joint through controlled motion': 'Dirsekleri kontrollü şekilde bükün veya açın',
  'Exhale during the effort phase, inhale during the return': 'Zorlanırken nefes verin, dönerken nefes alın',
  'Swinging the weight or moving elbows away from body': 'Ağırlığı savurmak veya dirsekleri gövdeden uzaklaştırmak',
  'Control the eccentric (lowering) phase, use manageable weight': 'Ağırlığı kontrollü indirin, kaldırabileceğiniz bir ağırlık seçin',
  'Ensure proper footwear and maintain upright posture': 'Uygun ayakkabı giyin ve dik durun',
  'Maintain steady rhythm and controlled pace throughout': 'Hareket boyunca sabit bir ritim ve kontrollü bir tempo tutun',
  'Match breathing to your stride or pace naturally': 'Nefesinizi temponuza doğal şekilde uydurun',
  'Starting too fast or poor posture causing fatigue': 'Çok hızlı başlamak veya kötü duruşla erken yorulmak',
  'Warm up properly and stay hydrated': 'İyi ısının ve yeterince su için',
  'Engage your core and maintain neutral spine alignment': 'Karnınızı sıkın ve omurganızı nötr tutun',
  'Move through multiple joints using coordinated effort': 'Birden çok eklemi uyumlu şekilde birlikte çalıştırın',
  'Breathe steadily throughout, avoid holding breath': 'Hareket boyunca düzenli nefes alın, nefesinizi tutmayın',
  'Rounding lower back or losing tension in core': 'Beli yuvarlamak veya karnı gevşetmek',
  'Use proper form over heavy weight, engage entire body': 'Ağır kaldırmak yerine doğru forma öncelik verin, tüm vücudu kullanın',
  'Move slowly into position with mindful body awareness': 'Vücudunuzu dinleyerek pozisyona yavaşça geçin',
  'Hold position at mild tension, relax into the stretch': 'Hafif gerginlikte bekleyin ve esnerken gevşeyin',
  'Breathe deeply and slowly throughout the hold': 'Beklerken derin ve yavaş nefes alın',
  'Bouncing or forcing yourself into painful range': 'Yaylanmak veya ağrı verecek kadar zorlamak',
  'Stretch only to mild discomfort, never into sharp pain': 'Hafif gerginliğe kadar esneyin, keskin ağrıya asla girmeyin',
};

/** Generated plan text in the UI language; unknown text is returned unchanged. */
export function getPlanText(text, lang) {
  return (lang === 'tr' && Object.prototype.hasOwnProperty.call(tr, text) && tr[text]) || text;
}
