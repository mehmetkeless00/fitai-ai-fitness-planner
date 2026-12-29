import { alternativeExercises } from './alternativeExercises.js';

// Normalized exercise name → demo data. Keys must be lowercase + trimmed.
// instructions: { en: {...}, tr: {...} } — getExerciseDemo returns the right language flat.
export const exerciseMediaMap = {
  'barbell bench press': {
    category: 'chest',
    icon: 'fitness-outline',
    equipment: ['Barbell', 'Bench', 'Rack'],
    instructions: {
      en: {
        setup: 'Lie flat on bench with feet on floor, eyes under bar',
        movement: 'Lower bar to mid-chest, pause briefly, press bar straight up',
        breathing: 'Inhale while lowering, exhale while pressing',
        commonMistake: 'Bouncing bar off chest or lowering to neck instead of chest',
        safety: 'Use spotter for heavy weights, keep shoulders pinned to bench',
      },
      tr: {
        setup: 'Sırtüstü bankta uzanın, ayaklar yerde, gözler barın altında olsun',
        movement: 'Barı göğsün ortasına indirin, kısa bekleyin, düz yukarı itin',
        breathing: 'İndirirken nefes alın, iterken nefes verin',
        commonMistake: 'Barı göğüsten zıplatmak veya göğüs yerine boyuna doğru indirmek',
        safety: 'Ağır yüklerde refakatçi kullanın, omuzları banktan kaldırmayın',
      },
    },
  },
  'incline barbell bench press': {
    category: 'chest',
    icon: 'fitness-outline',
    equipment: ['Barbell', 'Incline Bench', 'Rack'],
    instructions: {
      en: {
        setup: 'Set bench to 30-45 degrees, lie back, grip bar wider than shoulder width above upper chest',
        movement: 'Lower bar to upper chest, pause briefly, press directly upward',
        breathing: 'Inhale while lowering, exhale while pressing',
        commonMistake: 'Bar drifting too high or not touching chest',
        safety: 'Use spotter for heavy loads, keep shoulder blades retracted and depressed',
      },
      tr: {
        setup: 'Bankı 30-45 dereceye ayarlayın, uzanın, barı üst göğsün üstünde omuzdan geniş kavrayın',
        movement: 'Barı üst göğse indirin, kısa bekleyin, düz yukarı itin',
        breathing: 'İndirirken nefes alın, iterken nefes verin',
        commonMistake: 'Barın çok yüksek gitmesi veya göğse değmemek',
        safety: 'Ağır yüklerde refakatçi kullanın, kürek kemiklerini geri ve aşağı tutun',
      },
    },
  },
  'dumbbell chest fly': {
    category: 'chest',
    icon: 'fitness-outline',
    equipment: ['Dumbbells', 'Bench'],
    instructions: {
      en: {
        setup: 'Lie flat on bench, dumbbells above chest with slight elbow bend, palms facing each other',
        movement: 'Arc dumbbells out and down until chest stretch is felt, squeeze chest to return',
        breathing: 'Inhale while opening, exhale while closing',
        commonMistake: 'Turning it into a press by bending elbows too much',
        safety: 'Do not go below shoulder level, keep slight elbow bend throughout',
      },
      tr: {
        setup: 'Sırtüstü bankta uzanın, dumbbell\'ler göğsün üstünde, dirsekler hafif bükülü, avuçlar karşılıklı',
        movement: 'Dumbbell\'leri yay çizerek göğüs gerginliği hissedene kadar açın, göğüsü sıkarak geri getirin',
        breathing: 'Açarken nefes alın, kapatırken nefes verin',
        commonMistake: 'Dirsekleri çok bükerek press harekete dönüştürmek',
        safety: 'Omuz seviyesinin altına inmeyin, hafif dirsek bükülmesini koruyun',
      },
    },
  },
  'cable chest fly': {
    category: 'chest',
    icon: 'fitness-outline',
    equipment: ['Cable Machine'],
    instructions: {
      en: {
        setup: 'Stand between two cables set at shoulder height, grip handles, step forward',
        movement: 'Arc handles together in front of chest, squeeze pecs, return with control',
        breathing: 'Exhale while closing, inhale while opening',
        commonMistake: 'Bending elbows too much or using too much weight',
        safety: 'Keep slight bend in elbows throughout, control the opening phase',
      },
      tr: {
        setup: 'İki kablo makinesinin ortasında, omuz hizasında tutacakları kavrayın, öne adım atın',
        movement: 'Tutacakları göğüs önünde yay çizerek birleştirin, göğüs kasını sıkın, kontrollü açın',
        breathing: 'Birleştirirken nefes verin, açarken nefes alın',
        commonMistake: 'Dirseği çok bükmek veya çok ağır yük kullanmak',
        safety: 'Dirsekte hafif bükülmeyi koruyun, açılma fazını kontrol edin',
      },
    },
  },
  'incline dumbbell flyes': {
    category: 'chest',
    icon: 'fitness-outline',
    equipment: ['Dumbbells', 'Bench'],
    instructions: {
      en: {
        setup: 'Set bench to 30-45 degrees, hold dumbbells at chest height with slight elbow bend',
        movement: 'Arc dumbbells upward and together in a flying motion, return to start',
        breathing: 'Exhale while bringing dumbbells together, inhale while returning',
        commonMistake: 'Bending elbows too much or not feeling chest contraction',
        safety: 'Control the weight throughout the movement, do not bounce',
      },
      tr: {
        setup: 'Bankı 30-45 derece eğin, dumbbell\'leri göğüs hizasında tutun, dirsekler hafif bükülü',
        movement: 'Dumbbell\'leri kuş kanadı gibi yay çizerek birleştirin, başlangıca dönün',
        breathing: 'Birleştirirken nefes verin, açarken nefes alın',
        commonMistake: 'Dirseği çok bükmek veya göğüs kasını hissetmemek',
        safety: 'Hareketi boyunca kontrolü kaybetmeyin, sıçratmayın',
      },
    },
  },
  'push ups': {
    category: 'chest',
    icon: 'fitness-outline',
    equipment: ['Bodyweight'],
    instructions: {
      en: {
        setup: 'Hands slightly wider than shoulder width, body in straight line from head to heels',
        movement: 'Lower body until chest nearly touches ground, press back to start',
        breathing: 'Inhale while lowering, exhale while pressing up',
        commonMistake: 'Hips sagging, elbows flaring wide, or not reaching full depth',
        safety: 'Maintain rigid body position throughout, engage core',
      },
      tr: {
        setup: 'Eller omuzdan biraz geniş, baş ile topuklar arasında düz bir çizgi oluşturun',
        movement: 'Göğüs zemine neredeyse değene kadar inin, başlangıca itin',
        breathing: 'İnerken nefes alın, iterken nefes verin',
        commonMistake: 'Kalçanın düşmesi, dirseğin dışa açılması veya tam derinliğe ulaşamamak',
        safety: 'Hareket boyunca vücudu düz tutun, core\'u sıkın',
      },
    },
  },
  'barbell rows': {
    category: 'back',
    icon: 'barbell-outline',
    equipment: ['Barbell'],
    instructions: {
      en: {
        setup: 'Hinge at hips with barbell at shins, feet hip-width apart, neutral spine',
        movement: 'Row bar to lower chest, drive elbows back and up, retract shoulder blades',
        breathing: 'Inhale at bottom, exhale while rowing up',
        commonMistake: 'Rounding lower back or using arm strength instead of back',
        safety: 'Maintain neutral spine throughout, do not let bar drift away from body',
      },
      tr: {
        setup: 'Kalçadan öne eğilin, halter bacak önünde, ayaklar kalça genişliğinde, sırt nötr',
        movement: 'Barı alt göğse doğru çekin, dirsekleri geri ve yukarı sürün, kürek kemiklerini birleştirin',
        breathing: 'Altta nefes alın, yukarı çekerken nefes verin',
        commonMistake: 'Beli yuvarlayarak çekmek veya sırt yerine kol kuvveti kullanmak',
        safety: 'Sırtı nötr tutun, barın vücuttan uzaklaşmasına izin vermeyin',
      },
    },
  },
  'barbell row': {
    category: 'back',
    icon: 'barbell-outline',
    equipment: ['Barbell'],
    instructions: {
      en: {
        setup: 'Hinge at hips with barbell at shins, feet hip-width apart, neutral spine',
        movement: 'Row bar to lower chest, drive elbows back and up, retract shoulder blades',
        breathing: 'Inhale at bottom, exhale while rowing up',
        commonMistake: 'Rounding lower back or using arm strength instead of back',
        safety: 'Maintain neutral spine throughout, do not let bar drift away from body',
      },
      tr: {
        setup: 'Kalçadan öne eğilin, halter bacak önünde, ayaklar kalça genişliğinde, sırt nötr',
        movement: 'Barı alt göğse doğru çekin, dirsekleri geri ve yukarı sürün, kürek kemiklerini birleştirin',
        breathing: 'Altta nefes alın, yukarı çekerken nefes verin',
        commonMistake: 'Beli yuvarlayarak çekmek veya sırt yerine kol kuvveti kullanmak',
        safety: 'Sırtı nötr tutun, barın vücuttan uzaklaşmasına izin vermeyin',
      },
    },
  },
  'pull-ups': {
    category: 'back',
    icon: 'barbell-outline',
    equipment: ['Pull-up Bar'],
    instructions: {
      en: {
        setup: 'Grip bar slightly wider than shoulder width, arms fully extended',
        movement: 'Pull until chest reaches bar, lower with control to full extension',
        breathing: 'Exhale while pulling up, inhale while lowering',
        commonMistake: 'Kipping (swinging body) or not reaching full range of motion',
        safety: 'Control the descent to avoid shoulder strain, use assistance band if needed',
      },
      tr: {
        setup: 'Barı omuzdan biraz geniş kavrayın, kollar tamamen açık',
        movement: 'Göğsünüz bara değene kadar çekin, kontrollü olarak tamamen inin',
        breathing: 'Çekerken nefes verin, inerken nefes alın',
        commonMistake: 'Vücudu sallamak veya tam hareket aralığını tamamlamamak',
        safety: 'İnişi kontrol edin, gerekirse yardımcı bant kullanın',
      },
    },
  },
  'pull ups': {
    category: 'back',
    icon: 'barbell-outline',
    equipment: ['Pull-up Bar'],
    instructions: {
      en: {
        setup: 'Grip bar slightly wider than shoulder width with overhand grip, arms extended',
        movement: 'Pull body up until chest reaches bar, lower with control',
        breathing: 'Exhale while pulling up, inhale while lowering',
        commonMistake: 'Kipping motion or partial range of motion',
        safety: 'Control descent to protect shoulders, use assistance if needed',
      },
      tr: {
        setup: 'Barı omuzdan biraz geniş üstten kavrayın, kollar uzanmış',
        movement: 'Göğsünüz bara değene kadar çekin, kontrollü inin',
        breathing: 'Çekerken nefes verin, inerken nefes alın',
        commonMistake: 'Vücut sallama veya eksik hareket aralığı',
        safety: 'İnişi kontrol edin, gerekirse yardımcı bant kullanın',
      },
    },
  },
  'lat pulldown': {
    category: 'back',
    icon: 'barbell-outline',
    equipment: ['Cable Machine'],
    instructions: {
      en: {
        setup: 'Sit with thighs under pad, grip bar slightly wider than shoulder width',
        movement: 'Pull bar down to upper chest by driving elbows down and back',
        breathing: 'Exhale while pulling down, inhale while returning',
        commonMistake: 'Pulling to abdomen instead of upper chest or using momentum',
        safety: 'Control the weight, maintain upright posture throughout',
      },
      tr: {
        setup: 'Uylukları peddin altında olacak şekilde oturun, barı omuzdan biraz geniş kavrayın',
        movement: 'Dirsekleri aşağı ve geriye sürerek barı üst göğse çekin',
        breathing: 'Aşağı çekerken nefes verin, dönerken nefes alın',
        commonMistake: 'Barı üst göğüs yerine karına çekmek veya momentum kullanmak',
        safety: 'Ağırlığı kontrol edin, hareket boyunca dik oturun',
      },
    },
  },
  'single arm dumbbell row': {
    category: 'back',
    icon: 'barbell-outline',
    equipment: ['Dumbbell', 'Bench'],
    instructions: {
      en: {
        setup: 'Place one hand and knee on bench, other foot on floor, dumbbell hanging',
        movement: 'Row dumbbell to hip by driving elbow up and back, squeeze shoulder blade, lower',
        breathing: 'Exhale while rowing up, inhale while lowering',
        commonMistake: 'Rotating torso excessively or using bicep instead of back',
        safety: 'Keep spine neutral, initiate movement from shoulder blade',
      },
      tr: {
        setup: 'Bir el ve dizi bankta, diğer ayak yerde, dumbbell serbest sarkıyor',
        movement: 'Dirseği yukarı ve geriye çekerek dumbbell\'i kalça hizasına çekin, kürek kemiğini sıkın',
        breathing: 'Çekerken nefes verin, indirirken nefes alın',
        commonMistake: 'Gövdeyi aşırı döndürmek veya sırt yerine biseps kullanmak',
        safety: 'Omurgayı nötr tutun, hareketi kürek kemiğinden başlatın',
      },
    },
  },
  'seated cable row': {
    category: 'back',
    icon: 'barbell-outline',
    equipment: ['Cable Machine'],
    instructions: {
      en: {
        setup: 'Sit with feet on platform, slight knee bend, grip handle with arms extended',
        movement: 'Pull handle to lower chest, drive elbows back, squeeze shoulder blades together',
        breathing: 'Exhale while pulling, inhale while extending',
        commonMistake: 'Rocking torso back or shrugging shoulders during pull',
        safety: 'Keep torso still and upright, control the return',
      },
      tr: {
        setup: 'Ayaklar platformda, dizler hafif bükülü, tutacağı kollar uzanmış şekilde kavrayın',
        movement: 'Tutacağı alt göğse çekin, dirsekleri geriye sürün, kürek kemiklerini birleştirin',
        breathing: 'Çekerken nefes verin, uzatırken nefes alın',
        commonMistake: 'Gövdeyi sallamak veya çekim sırasında omuzları yukarı almak',
        safety: 'Gövdeyi sabit ve dik tutun, dönüşü kontrol edin',
      },
    },
  },
  'squat': {
    category: 'legs',
    icon: 'barbell-outline',
    equipment: ['Barbell', 'Rack'],
    instructions: {
      en: {
        setup: 'Feet shoulder-width apart, barbell on upper back, chest up, core braced',
        movement: 'Descend to at least parallel depth, knees tracking over toes, stand up powerfully',
        breathing: 'Inhale before descent, hold during squat, exhale while standing',
        commonMistake: 'Knees caving inward or not reaching proper depth',
        safety: 'Keep chest up and core engaged, do not let knees collapse inward',
      },
      tr: {
        setup: 'Ayaklar omuz genişliğinde, halter üst sırtta, göğüs yukarı, core sıkılı',
        movement: 'En az paralele kadar inin, dizler ayak parmakları üzerinde, güçlüce kalkın',
        breathing: 'İnmeden önce nefes alın, squat sırasında tutun, kalkarken verin',
        commonMistake: 'Dizlerin içe çökmesi veya yeterli derinliğe inilmemesi',
        safety: 'Göğsü yukarıda tutun, core\'u sıkın, dizlerin içe çökmesine izin vermeyin',
      },
    },
  },
  'barbell back squat': {
    category: 'legs',
    icon: 'barbell-outline',
    equipment: ['Barbell', 'Rack'],
    instructions: {
      en: {
        setup: 'Feet shoulder-width apart, barbell on upper back, chest up, core braced',
        movement: 'Descend below parallel, drive through heels to stand powerfully',
        breathing: 'Inhale before descent, hold during squat, exhale at top',
        commonMistake: 'Knees caving inward, forward lean, or excessive forward knee travel',
        safety: 'Maintain neutral spine, do not let knees collapse inward',
      },
      tr: {
        setup: 'Ayaklar omuz genişliğinde, halter üst sırtta, göğüs yukarı, core sıkılı',
        movement: 'Paralelin altına kadar inin, topuklardan basarak güçlüce kalkın',
        breathing: 'İnmeden önce nefes alın, squat sırasında tutun, kalkarken verin',
        commonMistake: 'Dizlerin içe çökmesi, öne eğilmek veya dizlerin çok öne geçmesi',
        safety: 'Nötr omurga koruyun, dizlerin içe çökmesine izin vermeyin',
      },
    },
  },
  'back squat': {
    category: 'legs',
    icon: 'barbell-outline',
    equipment: ['Barbell', 'Rack'],
    instructions: {
      en: {
        setup: 'Feet shoulder-width apart, barbell on upper back, chest up, core braced',
        movement: 'Descend below parallel, drive through heels to stand powerfully',
        breathing: 'Inhale before descent, hold during squat, exhale at top',
        commonMistake: 'Knees caving inward, forward lean, or excessive forward knee travel',
        safety: 'Maintain neutral spine, do not let knees collapse inward',
      },
      tr: {
        setup: 'Ayaklar omuz genişliğinde, halter üst sırtta, göğüs yukarı, core sıkılı',
        movement: 'Paralelin altına kadar inin, topuklardan basarak güçlüce kalkın',
        breathing: 'İnmeden önce nefes alın, squat sırasında tutun, kalkarken verin',
        commonMistake: 'Dizlerin içe çökmesi, öne eğilmek veya dizlerin çok öne geçmesi',
        safety: 'Nötr omurga koruyun, dizlerin içe çökmesine izin vermeyin',
      },
    },
  },
  'goblet squat': {
    category: 'legs',
    icon: 'barbell-outline',
    equipment: ['Dumbbell or Kettlebell'],
    instructions: {
      en: {
        setup: 'Hold dumbbell or kettlebell vertically at chest height, feet shoulder-width apart',
        movement: 'Squat down keeping elbows inside knees, drive through heels to stand',
        breathing: 'Inhale before descent, exhale while standing',
        commonMistake: 'Letting elbows flare outward or not reaching full depth',
        safety: 'Keep chest tall throughout, brace core before descending',
      },
      tr: {
        setup: 'Dumbbell veya kettlebell\'i dikey olarak göğüs hizasında tutun, ayaklar omuz genişliğinde',
        movement: 'Dirsekler dizlerin içinde kalacak şekilde inin, topuklardan basarak kalkın',
        breathing: 'İnmeden önce nefes alın, kalkarken nefes verin',
        commonMistake: 'Dirseklerin dışa açılması veya yeterli derinliğe inilmemesi',
        safety: 'Hareket boyunca göğsü yukarıda tutun, inmeden önce core\'u sıkın',
      },
    },
  },
  'dumbbell squat': {
    category: 'legs',
    icon: 'barbell-outline',
    equipment: ['Dumbbells'],
    instructions: {
      en: {
        setup: 'Hold dumbbells at shoulder height, feet shoulder-width apart',
        movement: 'Squat down keeping chest up and weight in heels, return to start',
        breathing: 'Inhale before squat, exhale while standing',
        commonMistake: 'Leaning forward excessively or shallow depth',
        safety: 'Keep dumbbells stable and at shoulder height throughout',
      },
      tr: {
        setup: 'Dumbbell\'leri omuz hizasında tutun, ayaklar omuz genişliğinde',
        movement: 'Göğsü yukarıda tutarak ve ağırlığı topuklara vererek squat yapın',
        breathing: 'Squat öncesi nefes alın, kalkarken nefes verin',
        commonMistake: 'Aşırı öne eğilmek veya yeterli derinliğe inmemek',
        safety: 'Dumbbell\'leri hareket boyunca sabit ve omuz hizasında tutun',
      },
    },
  },
  'sumo squat': {
    category: 'legs',
    icon: 'barbell-outline',
    equipment: ['Bodyweight or Dumbbell'],
    instructions: {
      en: {
        setup: 'Feet wider than shoulder width, toes turned out 45 degrees, weight at center',
        movement: 'Squat tracking knees over toes, keep chest up, drive through heels',
        breathing: 'Inhale before descent, exhale while standing',
        commonMistake: 'Knees caving inward or excessive forward lean',
        safety: 'Ensure comfortable foot position, do not force turnout',
      },
      tr: {
        setup: 'Ayaklar omuzdan geniş, parmak uçları 45 derece dışa dönük, ağırlık ortada',
        movement: 'Dizleri ayak parmakları üzerinde tutarak inin, göğsü yukarıda tut, topuklardan kalk',
        breathing: 'İnmeden önce nefes alın, kalkarken nefes verin',
        commonMistake: 'Dizlerin içe çökmesi veya aşırı öne eğilmek',
        safety: 'Rahat bir ayak pozisyonu sağlayın, dönüşü zorlamayın',
      },
    },
  },
  'bulgarian split squat': {
    category: 'legs',
    icon: 'barbell-outline',
    equipment: ['Dumbbells or Barbell', 'Bench'],
    instructions: {
      en: {
        setup: 'Stand lunge-distance from bench, rest back foot on it, hold dumbbells at sides',
        movement: 'Lower rear knee toward ground keeping front shin vertical, drive through front heel',
        breathing: 'Inhale while lowering, exhale while standing',
        commonMistake: 'Standing too close to bench or front knee caving inward',
        safety: 'Use a stable bench, start light to find balance',
      },
      tr: {
        setup: 'Banktan adım mesafesinde durun, arka ayağı banka koyun, dumbbell\'leri yanlarda tutun',
        movement: 'Ön bacağın incik kemiği dik kalacak şekilde arka dizi yere doğru indirin, ön topuktan kalkın',
        breathing: 'İnerken nefes alın, kalkarken nefes verin',
        commonMistake: 'Banka çok yakın durmak veya ön dizin içe çökmesi',
        safety: 'Sağlam bir bank kullanın, denge bulmak için hafif başlayın',
      },
    },
  },
  'lunges': {
    category: 'legs',
    icon: 'walk-outline',
    equipment: ['Bodyweight or Dumbbells'],
    instructions: {
      en: {
        setup: 'Stand tall, step forward with one foot into a staggered stance',
        movement: 'Lower back knee toward ground, front knee at 90 degrees, push off front foot to return',
        breathing: 'Inhale while lowering, exhale while pushing back up',
        commonMistake: 'Front knee caving inward or leaning too far forward',
        safety: 'Keep torso upright, ensure front heel stays grounded',
      },
      tr: {
        setup: 'Dik durun, bir ayakla ileri adım atın',
        movement: 'Arka dizi yere doğru indirin, ön diz 90 derecede, ön ayaktan iterek geri dönün',
        breathing: 'İnerken nefes alın, kalkarken nefes verin',
        commonMistake: 'Ön dizin içe çökmesi veya aşırı öne eğilmek',
        safety: 'Gövdeyi dik tutun, ön topuğun yerde kalmasını sağlayın',
      },
    },
  },
  'lunge': {
    category: 'legs',
    icon: 'walk-outline',
    equipment: ['Bodyweight or Dumbbells'],
    instructions: {
      en: {
        setup: 'Stand tall, step forward with one foot into a staggered stance',
        movement: 'Lower back knee toward ground, front knee at 90 degrees, push off front foot to return',
        breathing: 'Inhale while lowering, exhale while pushing back up',
        commonMistake: 'Front knee caving inward or leaning too far forward',
        safety: 'Keep torso upright, ensure front heel stays grounded',
      },
      tr: {
        setup: 'Dik durun, bir ayakla ileri adım atın',
        movement: 'Arka dizi yere doğru indirin, ön diz 90 derecede, ön ayaktan iterek geri dönün',
        breathing: 'İnerken nefes alın, kalkarken nefes verin',
        commonMistake: 'Ön dizin içe çökmesi veya aşırı öne eğilmek',
        safety: 'Gövdeyi dik tutun, ön topuğun yerde kalmasını sağlayın',
      },
    },
  },
  'dumbbell lunges': {
    category: 'legs',
    icon: 'walk-outline',
    equipment: ['Dumbbells'],
    instructions: {
      en: {
        setup: 'Stand tall holding dumbbells at sides, step forward with one foot',
        movement: 'Lower back knee toward ground, front knee at 90 degrees, push off front foot to return',
        breathing: 'Inhale while lowering, exhale while pushing back up',
        commonMistake: 'Front knee caving inward or leaning too far forward',
        safety: 'Keep torso upright, ensure front heel stays grounded',
      },
      tr: {
        setup: 'Dumbbell\'leri yanlarda tutarak dik durun, bir ayakla ileri adım atın',
        movement: 'Arka dizi yere doğru indirin, ön diz 90 derecede, ön ayaktan iterek geri dönün',
        breathing: 'İnerken nefes alın, kalkarken nefes verin',
        commonMistake: 'Ön dizin içe çökmesi veya aşırı öne eğilmek',
        safety: 'Gövdeyi dik tutun, ön topuğun yerde kalmasını sağlayın',
      },
    },
  },
  'deadlift': {
    category: 'fullbody',
    icon: 'barbell-outline',
    equipment: ['Barbell'],
    instructions: {
      en: {
        setup: 'Feet hip-width apart, bar over mid-foot, shoulders over bar, neutral spine',
        movement: 'Drive through heels and stand tall, extending hips and knees simultaneously',
        breathing: 'Inhale before lift, exhale as you drive through the floor',
        commonMistake: 'Rounding lower back or pulling with arms instead of legs',
        safety: 'Maintain neutral spine throughout, keep bar close to body',
      },
      tr: {
        setup: 'Ayaklar kalça genişliğinde, bar ayak ortasında, omuzlar barın üstünde, sırt nötr',
        movement: 'Topuklardan bastırarak dik durun, kalça ve dizleri aynı anda açın',
        breathing: 'Kaldırmadan önce nefes alın, yere basarken nefes verin',
        commonMistake: 'Beli yuvarlayarak kaldırmak veya bacak yerine kollarla çekmek',
        safety: 'Sırtı nötr tutun, barı vücuda yakın tutun',
      },
    },
  },
  'romanian deadlift': {
    category: 'legs',
    icon: 'barbell-outline',
    equipment: ['Barbell'],
    instructions: {
      en: {
        setup: 'Stand with feet hip-width apart, slight knee bend, barbell in front of thighs',
        movement: 'Hinge at hips and lower bar along legs, maintain neutral spine, return to start',
        breathing: 'Inhale while lowering, exhale while driving hips forward',
        commonMistake: 'Rounding lower back or bending knees too much',
        safety: 'Feel hamstring stretch but do not round lower back',
      },
      tr: {
        setup: 'Ayaklar kalça genişliğinde, dizler hafif bükülü, halter uyluk önünde',
        movement: 'Kalçadan öne eğilerek barı bacak boyunca indirin, sırt nötr, başlangıca dönün',
        breathing: 'İndirirken nefes alın, kalçayı öne iterken nefes verin',
        commonMistake: 'Beli yuvarlayarak eğilmek veya dizleri çok bükmek',
        safety: 'Arka uyluk gerilmesini hissedin ancak beli yuvarlayarak zorlamayın',
      },
    },
  },
  'leg press': {
    category: 'legs',
    icon: 'fitness-outline',
    equipment: ['Leg Press Machine'],
    instructions: {
      en: {
        setup: 'Position feet shoulder-width apart on platform, hands on handles',
        movement: 'Lower weight until thighs are parallel to floor, press through heels to extend',
        breathing: 'Inhale while lowering, exhale while pressing',
        commonMistake: 'Lowering too far (knees over toes) or locking knees at top',
        safety: 'Keep knees aligned over toes, do not lock out knees completely',
      },
      tr: {
        setup: 'Ayakları platform üzerinde omuz genişliğinde yerleştirin, elleri tutacaklarda tutun',
        movement: 'Uyluğunuz zemine paralel gelene kadar indirin, topuklardan iterek uzatın',
        breathing: 'İndirirken nefes alın, iterken nefes verin',
        commonMistake: 'Çok indirerek dizleri ayak parmaklarından öne geçirmek veya üstte kilitleme',
        safety: 'Dizleri ayak parmakları üzerinde tutun, dizleri tamamen kilitlemeyin',
      },
    },
  },
  'leg curl': {
    category: 'legs',
    icon: 'fitness-outline',
    equipment: ['Leg Curl Machine'],
    instructions: {
      en: {
        setup: 'Lie face down on the machine with the pad just above your ankles, grip the handles',
        movement: 'Curl heels toward glutes, squeeze hamstrings at top, return with control',
        breathing: 'Exhale while curling up, inhale while lowering',
        commonMistake: 'Lifting hips off the pad or using momentum',
        safety: 'Control the eccentric portion, avoid locking knees fully at extension',
      },
      tr: {
        setup: 'Makineye yüzüstü yatın, ped ayak bileklerinizin hemen üstünde olsun, kolları tutun',
        movement: 'Topukları kalçaya doğru kıvırın, üstte arka uyluk kasını sıkın, kontrollü inin',
        breathing: 'Kıvırırken nefes verin, indirirken nefes alın',
        commonMistake: 'Kalçaları pedden kaldırmak veya momentum kullanmak',
        safety: 'İniş fazını kontrol edin, uzanmada dizleri tamamen kilitlemeyin',
      },
    },
  },
  'lying leg curl': {
    category: 'legs',
    icon: 'fitness-outline',
    equipment: ['Leg Curl Machine'],
    instructions: {
      en: {
        setup: 'Lie prone in machine with pad just above ankles, grip handles',
        movement: 'Curl heels toward glutes, squeeze hamstrings at top, lower with control',
        breathing: 'Exhale while curling up, inhale while lowering',
        commonMistake: 'Lifting hips off the pad or using momentum',
        safety: 'Keep hips pressed down, control the eccentric portion',
      },
      tr: {
        setup: 'Makinede yüzüstü yatın, ped ayak bileklerinin üstünde, tutacakları kavrayın',
        movement: 'Topukları kalçaya doğru kıvırın, üstte arka uyluk kasını sıkın, kontrollü inin',
        breathing: 'Kıvırırken nefes verin, indirirken nefes alın',
        commonMistake: 'Kalçaları pedden kaldırmak veya momentum kullanmak',
        safety: 'Kalçaları aşağı bastırın, iniş fazını kontrol edin',
      },
    },
  },
  'leg extension': {
    category: 'legs',
    icon: 'fitness-outline',
    equipment: ['Leg Extension Machine'],
    instructions: {
      en: {
        setup: 'Sit in machine with back supported, pad just above ankles, thighs flat on seat',
        movement: 'Extend legs until straight, squeeze quads at top, lower with control',
        breathing: 'Exhale while extending, inhale while lowering',
        commonMistake: 'Using momentum or not achieving full extension',
        safety: 'Avoid forcefully locking knees, control the descent',
      },
      tr: {
        setup: 'Sırt destekli oturun, ped ayak bileklerinin üstünde, uyluklar koltuğa düz',
        movement: 'Bacakları düzlene kadar uzatın, üstte quads\'ı sıkın, kontrollü indirin',
        breathing: 'Uzatırken nefes verin, indirirken nefes alın',
        commonMistake: 'Momentum kullanmak veya tam uzatmayı sağlayamamak',
        safety: 'Dizleri zorla kilitlemeyin, inişi kontrol edin',
      },
    },
  },
  'calf raises': {
    category: 'legs',
    icon: 'walk-outline',
    equipment: ['Optional Dumbbells'],
    instructions: {
      en: {
        setup: 'Stand tall on a flat floor, feet hip-width apart, dumbbells at your sides',
        movement: 'Rise onto the balls of your feet as high as possible, pause, then lower your heels to the floor slowly',
        breathing: 'Exhale while rising, inhale while lowering',
        commonMistake: 'Bouncing through reps or bending the knees to help',
        safety: 'Start without weight; stand near a wall if you need help with balance',
      },
      tr: {
        setup: 'Düz zeminde dik durun, ayaklar kalça genişliğinde, dambıllar yanlarda olsun',
        movement: 'Ayak uçlarınızda olabildiğince yükselin, kısa bekleyin, topuklarınızı yavaşça yere indirin',
        breathing: 'Yükselirken nefes verin, inerken nefes alın',
        commonMistake: 'Yaylanarak yapmak veya dizleri bükerek yardım almak',
        safety: 'Önce ağırlıksız başlayın; denge için gerekirse duvara yakın durun',
      },
    },
  },
  'hip thrust': {
    category: 'legs',
    icon: 'barbell-outline',
    equipment: ['Barbell', 'Bench'],
    instructions: {
      en: {
        setup: 'Sit against bench with shoulder blades on edge, barbell over hips, feet flat',
        movement: 'Drive hips up until body is parallel to floor, squeeze glutes at top, lower',
        breathing: 'Exhale while thrusting up, inhale while lowering',
        commonMistake: 'Hyperextending lower back at top or not squeezing glutes',
        safety: 'Use a pad on the barbell for comfort, keep chin tucked throughout',
      },
      tr: {
        setup: 'Kürek kemikleri bankın kenarında, halter kalçalar üstünde, ayaklar düz yerde',
        movement: 'Vücut zemine paralel gelene kadar kalçayı itin, üstte glute\'ları sıkın, indirin',
        breathing: 'İterken nefes verin, indirirken nefes alın',
        commonMistake: 'Üstte beli hipereksansiyon yapmak veya glute\'ları sıkmamak',
        safety: 'Halter için ped kullanın, çene boyunca içe çekili kalsın',
      },
    },
  },
  'glute bridge': {
    category: 'legs',
    icon: 'body-outline',
    equipment: ['Bodyweight or Barbell'],
    instructions: {
      en: {
        setup: 'Lie on back with knees bent, feet flat on floor hip-width apart, arms at sides',
        movement: 'Drive hips up until body forms straight line from shoulders to knees, squeeze glutes',
        breathing: 'Exhale while lifting, inhale while lowering',
        commonMistake: 'Hyperextending back or pushing through toes instead of heels',
        safety: 'Keep core engaged, do not let hips rotate',
      },
      tr: {
        setup: 'Sırtüstü yatın, dizler bükülü, ayaklar kalça genişliğinde yerde, kollar yanlarda',
        movement: 'Omuzlardan dizlere düz çizgi oluşana kadar kalçayı kaldırın, glute\'ları sıkın',
        breathing: 'Kaldırırken nefes verin, indirirken nefes alın',
        commonMistake: 'Sırtı hipereksansiyon yapmak veya topuk yerine parmak uçlarından itmek',
        safety: 'Core\'u sıkın, kalçaların dönmesine izin vermeyin',
      },
    },
  },
  'step-ups': {
    category: 'legs',
    icon: 'walk-outline',
    equipment: ['Box or Bench', 'Optional Dumbbells'],
    instructions: {
      en: {
        setup: 'Stand facing a box or bench, arms at sides or holding dumbbells',
        movement: 'Step onto box with one foot, drive other knee up, step back down with control',
        breathing: 'Exhale while stepping up, inhale while stepping down',
        commonMistake: 'Pushing off the lower foot or leaning forward excessively',
        safety: 'Use a stable surface, ensure full foot placement on box',
      },
      tr: {
        setup: 'Kutu veya banka dönük durun, kollar yanlarda veya dumbbell tutuyorsunuz',
        movement: 'Bir ayakla kutuya çıkın, diğer dizi yukarı alın, kontrollü inin',
        breathing: 'Çıkarken nefes verin, inerken nefes alın',
        commonMistake: 'Alttaki ayaktan itmek veya aşırı öne eğilmek',
        safety: 'Sağlam bir yüzey kullanın, ayağı kutuya tam basın',
      },
    },
  },
  'step ups': {
    category: 'legs',
    icon: 'walk-outline',
    equipment: ['Box or Bench', 'Optional Dumbbells'],
    instructions: {
      en: {
        setup: 'Stand facing a box or bench, arms at sides or holding dumbbells',
        movement: 'Step onto box with one foot, drive other knee up, step back down with control',
        breathing: 'Exhale while stepping up, inhale while stepping down',
        commonMistake: 'Pushing off the lower foot or leaning forward excessively',
        safety: 'Use a stable surface, ensure full foot placement on box',
      },
      tr: {
        setup: 'Kutu veya banka dönük durun, kollar yanlarda veya dumbbell tutuyorsunuz',
        movement: 'Bir ayakla kutuya çıkın, diğer dizi yukarı alın, kontrollü inin',
        breathing: 'Çıkarken nefes verin, inerken nefes alın',
        commonMistake: 'Alttaki ayaktan itmek veya aşırı öne eğilmek',
        safety: 'Sağlam bir yüzey kullanın, ayağı kutuya tam basın',
      },
    },
  },
  'dumbbell shoulder press': {
    category: 'shoulders',
    icon: 'fitness-outline',
    equipment: ['Dumbbells'],
    instructions: {
      en: {
        setup: 'Stand or sit tall with dumbbells at shoulder height, palms facing forward',
        movement: 'Press dumbbells overhead in a slight arc until arms are extended, lower with control',
        breathing: 'Exhale while pressing up, inhale while lowering',
        commonMistake: 'Arching lower back excessively or pressing straight up instead of slight arc',
        safety: 'Engage core throughout, do not hyperextend lower back',
      },
      tr: {
        setup: 'Dik durun veya oturun, dumbbell\'ler omuz hizasında, avuç içleri öne dönük',
        movement: 'Dumbbell\'leri hafif bir yay yaparak baş üstüne itin, kontrollü indirin',
        breathing: 'İterken nefes verin, indirirken nefes alın',
        commonMistake: 'Beli aşırı kemertmek veya dumbbell\'leri yay yerine düz yukarı itmek',
        safety: 'Core\'u boyunca sıkın, beli hipereksansiyon yapmayın',
      },
    },
  },
  'overhead press': {
    category: 'shoulders',
    icon: 'fitness-outline',
    equipment: ['Barbell', 'Rack'],
    instructions: {
      en: {
        setup: 'Stand with feet hip-width apart, barbell at shoulder height, overhand grip just outside the shoulders',
        movement: 'Press bar overhead in a straight line, do not lean back excessively',
        breathing: 'Exhale while pressing up, inhale while lowering',
        commonMistake: 'Arching lower back excessively or incomplete lockout at top',
        safety: 'Brace core tightly, avoid hyperextension of lower back',
      },
      tr: {
        setup: 'Ayaklar kalça genişliğinde, halter omuz hizasında, eller omuzlardan biraz geniş, üstten tutuş',
        movement: 'Barı başın üstüne düz bir çizgide itin, aşırı geriye yaslanmayın',
        breathing: 'İterken nefes verin, indirirken nefes alın',
        commonMistake: 'Beli aşırı kemertmek veya kolları tam uzatmamak',
        safety: 'Core\'u sıkıca sıkın, belin hipereksansiyon yapmasından kaçının',
      },
    },
  },
  'lateral raises': {
    category: 'shoulders',
    icon: 'fitness-outline',
    equipment: ['Dumbbells'],
    instructions: {
      en: {
        setup: 'Stand with feet hip-width apart, dumbbells at sides, slight elbow bend',
        movement: 'Raise dumbbells to shoulder height in a controlled arc, lower slowly',
        breathing: 'Exhale while raising, inhale while lowering',
        commonMistake: 'Using momentum or swinging dumbbells',
        safety: 'Use light weight, focus on shoulder muscle contraction',
      },
      tr: {
        setup: 'Ayaklar kalça genişliğinde, dumbbell\'ler yanlarda, dirsekler hafif bükülü',
        movement: 'Dumbbell\'leri kontrollü bir yay çizerek omuz hizasına kaldırın, yavaşça indirin',
        breathing: 'Kaldırırken nefes verin, indirirken nefes alın',
        commonMistake: 'Momentum kullanmak veya dumbbell\'leri sallamak',
        safety: 'Hafif ağırlık kullanın, omuz kasılmasına odaklanın',
      },
    },
  },
  'cable lateral raise': {
    category: 'shoulders',
    icon: 'fitness-outline',
    equipment: ['Cable Machine'],
    instructions: {
      en: {
        setup: 'Stand beside cable machine, handle set low, grip with arm crossing body',
        movement: 'Raise arm out to side to shoulder height, lower with control',
        breathing: 'Exhale while raising, inhale while lowering',
        commonMistake: 'Shrugging shoulder or using too much weight',
        safety: 'Keep tension constant from cable, control the full range',
      },
      tr: {
        setup: 'Kablo makinesinin yanında durun, tutacak alçak ayarlı, kol gövdeyi çapraz geçer',
        movement: 'Kolu omuz hizasına kadar yana kaldırın, kontrollü indirin',
        breathing: 'Kaldırırken nefes verin, indirirken nefes alın',
        commonMistake: 'Omuzu yukarı almak veya çok ağır yük kullanmak',
        safety: 'Kablodan sabit gerilim sağlayın, tam aralığı kontrol edin',
      },
    },
  },
  'face pulls': {
    category: 'shoulders',
    icon: 'fitness-outline',
    equipment: ['Cable Machine', 'Rope Attachment'],
    instructions: {
      en: {
        setup: 'Set cable at face height with rope attachment, grip overhand, step back slightly',
        movement: 'Pull rope toward face, splitting hands to ear level, elbows flared outward at top',
        breathing: 'Exhale while pulling, inhale while returning',
        commonMistake: 'Pulling to chin instead of nose level or using too much weight',
        safety: 'Use light weight, focus on rear delt contraction and external rotation',
      },
      tr: {
        setup: 'Kabloyu yüz hizasına ip eki ile ayarlayın, üstten kavrayın, hafif geriye adım atın',
        movement: 'İpi yüze doğru çekin, elleri kulak hizasına ayırın, dirsekler üstte dışa açık',
        breathing: 'Çekerken nefes verin, dönerken nefes alın',
        commonMistake: 'Çene değil burun hizasına çekmek veya çok ağır yük kullanmak',
        safety: 'Hafif ağırlık kullanın, arka omuz kasılması ve dış rotasyona odaklanın',
      },
    },
  },
  'barbell curls': {
    category: 'arms',
    icon: 'fitness-outline',
    equipment: ['Barbell'],
    instructions: {
      en: {
        setup: 'Stand with feet hip-width apart, barbell at hip height with underhand grip',
        movement: 'Curl bar to shoulder height by bending elbows, squeeze biceps at top, lower slowly',
        breathing: 'Exhale while curling up, inhale while lowering',
        commonMistake: 'Using momentum or moving elbows away from body',
        safety: 'Keep elbows pinned to sides throughout the entire movement',
      },
      tr: {
        setup: 'Ayaklar kalça genişliğinde, halter kalça hizasında, avuç içleri yukarı dönük',
        movement: 'Dirseği bükerek barı omuz hizasına kaldırın, üstte bisepsi sıkın, yavaşça indirin',
        breathing: 'Kaldırırken nefes verin, indirirken nefes alın',
        commonMistake: 'Momentum kullanmak veya dirsekleri vücuttan uzaklaştırmak',
        safety: 'Dirsekleri hareket boyunca vücuda yapışık tutun',
      },
    },
  },
  'bicep curls': {
    category: 'arms',
    icon: 'fitness-outline',
    equipment: ['Dumbbells'],
    instructions: {
      en: {
        setup: 'Stand upright with dumbbells at sides, palms facing forward',
        movement: 'Curl dumbbells to shoulder height, squeeze biceps, lower with control',
        breathing: 'Exhale while curling up, inhale while lowering',
        commonMistake: 'Swinging dumbbells or using too much weight',
        safety: 'Keep elbows pinned to sides, control the eccentric portion',
      },
      tr: {
        setup: 'Dik durun, dumbbell\'ler yanlarda, avuç içleri öne dönük',
        movement: 'Dumbbell\'leri omuz hizasına kaldırın, bisepsi sıkın, kontrollü indirin',
        breathing: 'Kaldırırken nefes verin, indirirken nefes alın',
        commonMistake: 'Dumbbell\'leri sallamak veya çok ağır yük kullanmak',
        safety: 'Dirsekleri vücuda yapışık tutun, iniş fazını kontrol edin',
      },
    },
  },
  'hammer curls': {
    category: 'arms',
    icon: 'fitness-outline',
    equipment: ['Dumbbells'],
    instructions: {
      en: {
        setup: 'Stand with dumbbells at sides, palms facing your body (neutral grip)',
        movement: 'Curl dumbbells up keeping neutral wrist position, squeeze at top, lower slowly',
        breathing: 'Exhale while curling up, inhale while lowering',
        commonMistake: 'Rotating the wrist or swinging the body',
        safety: 'Keep elbows stationary at sides, use controlled tempo',
      },
      tr: {
        setup: 'Dumbbell\'ler yanlarda, avuç içleri vücuda dönük (nötr tutuş)',
        movement: 'Bilek pozisyonunu koruyarak dumbbell\'leri kaldırın, üstte sıkın, yavaşça indirin',
        breathing: 'Kaldırırken nefes verin, indirirken nefes alın',
        commonMistake: 'Bileği döndürmek veya vücudu sallamak',
        safety: 'Dirsekleri yanlarda sabit tutun, kontrollü tempo kullanın',
      },
    },
  },
  'concentration curls': {
    category: 'arms',
    icon: 'fitness-outline',
    equipment: ['Dumbbell'],
    instructions: {
      en: {
        setup: 'Sit on bench, lean forward, brace back of upper arm against inner thigh',
        movement: 'Curl dumbbell up toward shoulder, squeeze bicep at top, lower with control',
        breathing: 'Exhale while curling up, inhale while lowering',
        commonMistake: 'Moving upper arm away from thigh or swinging body',
        safety: 'Fully isolate the bicep, use lighter weight for better form',
      },
      tr: {
        setup: 'Bankta oturun, öne eğilin, üst kolun arkasını iç uyluğa dayayın',
        movement: 'Dumbbell\'i omuza doğru kıvırın, üstte bisepsi sıkın, kontrollü indirin',
        breathing: 'Kıvırırken nefes verin, indirirken nefes alın',
        commonMistake: 'Üst kolu uyluğundan ayırmak veya vücudu sallamak',
        safety: 'Bisepsi tam izole edin, daha iyi form için hafif ağırlık kullanın',
      },
    },
  },
  'tricep rope pushdown': {
    category: 'arms',
    icon: 'fitness-outline',
    equipment: ['Cable Machine', 'Rope Attachment'],
    instructions: {
      en: {
        setup: 'Stand facing cable machine with rope at chest height, elbows bent at sides',
        movement: 'Push rope down until arms are fully extended, squeeze triceps, return to start',
        breathing: 'Exhale while pushing down, inhale while returning',
        commonMistake: 'Using too much weight or leaning body to create momentum',
        safety: 'Keep elbows pinned to sides throughout the movement',
      },
      tr: {
        setup: 'Kablo makinesine dönük durun, ip göğüs hizasında, dirsekler yanlarda bükülü',
        movement: 'İpi kollar tamamen açılana kadar aşağı itin, tricepsi sıkın, başlangıca dönün',
        breathing: 'Aşağı iterken nefes verin, dönerken nefes alın',
        commonMistake: 'Fazla ağırlık kullanmak veya vücudu öne eğerek momentum kazanmak',
        safety: 'Dirsekleri hareket boyunca vücuda yapışık tutun',
      },
    },
  },
  'tricep pushdown': {
    category: 'arms',
    icon: 'fitness-outline',
    equipment: ['Cable Machine'],
    instructions: {
      en: {
        setup: 'Stand facing cable machine, bar or rope at chest height, elbows at sides',
        movement: 'Push bar down until arms fully extended, squeeze triceps, return with control',
        breathing: 'Exhale while pushing down, inhale while returning',
        commonMistake: 'Using too much weight or bending forward to assist',
        safety: 'Keep elbows pinned to sides, use controlled tempo',
      },
      tr: {
        setup: 'Kablo makinesine dönük durun, bar veya ip göğüs hizasında, dirsekler yanlarda',
        movement: 'Barı kollar tamamen açılana kadar aşağı itin, tricepsi sıkın, kontrollü dönün',
        breathing: 'Aşağı iterken nefes verin, dönerken nefes alın',
        commonMistake: 'Fazla ağırlık kullanmak veya yardım için öne eğilmek',
        safety: 'Dirsekleri vücuda yapışık tutun, kontrollü tempo kullanın',
      },
    },
  },
  'tricep dips': {
    category: 'arms',
    icon: 'fitness-outline',
    equipment: ['Dip Station or Bench'],
    instructions: {
      en: {
        setup: 'Grip parallel bars or bench with hands, body straight, feet together',
        movement: 'Lower body by bending elbows to 90 degrees, press back up to start',
        breathing: 'Inhale while lowering, exhale while pressing up',
        commonMistake: 'Leaning too far forward or not reaching proper depth',
        safety: 'Keep shoulders down, do not shrug them up',
      },
      tr: {
        setup: 'Paralel barları veya bankı kavrayın, vücut düz, ayaklar birleşik',
        movement: 'Dirsekleri 90 dereceye bükerek vücudu indirin, başlangıca itin',
        breathing: 'İnerken nefes alın, iterken nefes verin',
        commonMistake: 'Çok fazla öne eğilmek veya yeterli derinliğe ulaşamamak',
        safety: 'Omuzları aşağıda tutun, yukarı çekmeyin',
      },
    },
  },
  'tricep overhead extension': {
    category: 'arms',
    icon: 'fitness-outline',
    equipment: ['Dumbbell or EZ Bar'],
    instructions: {
      en: {
        setup: 'Sit or stand holding dumbbell overhead with both hands, elbows close to head',
        movement: 'Lower weight behind head by bending elbows, extend arms back to start',
        breathing: 'Inhale while lowering, exhale while extending',
        commonMistake: 'Elbows flaring wide or arching lower back',
        safety: 'Keep elbows close to ears, brace core to protect lower back',
      },
      tr: {
        setup: 'Oturun veya ayakta durun, her iki elle dumbbell\'i başın üstünde tutun, dirsekler başa yakın',
        movement: 'Dirseği bükerek ağırlığı başın arkasına indirin, kolları uzatarak başlangıca dönün',
        breathing: 'İndirirken nefes alın, uzatırken nefes verin',
        commonMistake: 'Dirseğin dışa açılması veya beli kemertmek',
        safety: 'Dirsekleri kulaklara yakın tutun, beli korumak için core\'u sıkın',
      },
    },
  },
  'plank': {
    category: 'core',
    icon: 'body-outline',
    equipment: ['Bodyweight'],
    instructions: {
      en: {
        setup: 'Position forearms on ground, elbows under shoulders, body in straight line',
        movement: 'Hold position with core braced and breathing steadily, do not let hips rise or sag',
        breathing: 'Breathe steadily throughout the hold',
        commonMistake: 'Hips too high, too low, or holding your breath',
        safety: 'Stop if lower back pain occurs, start with shorter holds and build up',
      },
      tr: {
        setup: 'Onderkolları yere koyun, dirsekler omuzların altında, vücut düz bir çizgide',
        movement: 'Core sıkılı ve nefes düzenli olarak tutun, kalçaların yükselmesine veya düşmesine izin vermeyin',
        breathing: 'Tutma boyunca düzenli nefes alın',
        commonMistake: 'Kalçanın çok yüksek veya düşük olması ya da nefesi tutmak',
        safety: 'Bel ağrısı durumunda durdurun, kısa sürelerle başlayıp artırın',
      },
    },
  },
  'crunches': {
    category: 'core',
    icon: 'body-outline',
    equipment: ['Bodyweight'],
    instructions: {
      en: {
        setup: 'Lie on back, knees bent, feet flat on floor, hands lightly behind head',
        movement: 'Curl shoulders off floor by contracting abs, lower with control',
        breathing: 'Exhale while crunching up, inhale while lowering',
        commonMistake: 'Pulling on neck with hands or using momentum to swing up',
        safety: 'Keep lower back on the floor, do not yank the neck',
      },
      tr: {
        setup: 'Sırtüstü yatın, dizler bükülü, ayaklar yerde, eller hafifçe başın arkasında',
        movement: 'Karın kaslarını kasarak omuzları yerden kaldırın, kontrollü inin',
        breathing: 'Kasılırken nefes verin, indirirken nefes alın',
        commonMistake: 'Ellerle boynu çekmek veya momentum kullanmak',
        safety: 'Beli yerde tutun, boynu zorlamayın',
      },
    },
  },
  'crunch': {
    category: 'core',
    icon: 'body-outline',
    equipment: ['Bodyweight'],
    instructions: {
      en: {
        setup: 'Lie on back, knees bent, feet flat on floor, hands lightly behind head',
        movement: 'Curl shoulders off floor by contracting abs, lower with control',
        breathing: 'Exhale while crunching up, inhale while lowering',
        commonMistake: 'Pulling on neck with hands or using momentum to swing up',
        safety: 'Keep lower back on the floor, do not yank the neck',
      },
      tr: {
        setup: 'Sırtüstü yatın, dizler bükülü, ayaklar yerde, eller hafifçe başın arkasında',
        movement: 'Karın kaslarını kasarak omuzları yerden kaldırın, kontrollü inin',
        breathing: 'Kasılırken nefes verin, indirirken nefes alın',
        commonMistake: 'Ellerle boynu çekmek veya momentum kullanmak',
        safety: 'Beli yerde tutun, boynu zorlamayın',
      },
    },
  },
  'mountain climbers': {
    category: 'cardio',
    icon: 'walk-outline',
    equipment: ['Bodyweight'],
    instructions: {
      en: {
        setup: 'Start in high plank position, wrists under shoulders, body in straight line',
        movement: 'Alternate driving knees toward chest in a running motion, keep hips level',
        breathing: 'Breathe rhythmically with movement throughout',
        commonMistake: 'Letting hips rise up or losing core engagement',
        safety: 'Start slow, focus on form before increasing speed',
      },
      tr: {
        setup: 'Yüksek plank pozisyonunda başlayın, bilekler omuzların altında, vücut düz',
        movement: 'Dizleri sırayla göğse doğru koşar adımla sürün, kalçaları düz tutun',
        breathing: 'Hareketle uyumlu ritmik nefes alın',
        commonMistake: 'Kalçanın yükselmesi veya core bağlantısının kopması',
        safety: 'Yavaş başlayın, hız artırmadan önce form üzerine odaklanın',
      },
    },
  },
  'kettlebell swings': {
    category: 'fullbody',
    icon: 'barbell-outline',
    equipment: ['Kettlebell'],
    instructions: {
      en: {
        setup: 'Feet slightly wider than shoulder width, kettlebell between feet on floor',
        movement: 'Hike kettlebell back, explosively snap hips forward to swing bell to chest height',
        breathing: 'Exhale at hip snap, inhale on backswing',
        commonMistake: 'Squatting the swing or using arm strength instead of hip drive',
        safety: 'Keep back flat throughout, let hips generate all the power',
      },
      tr: {
        setup: 'Ayaklar omuzdan biraz geniş, kettlebell ayaklar arasında yerde',
        movement: 'Kettlebell\'i geri alın, kalçayı patlayıcı şekilde öne iterek göğüs hizasına sallayın',
        breathing: 'Kalça itişinde nefes verin, geri salınışta nefes alın',
        commonMistake: 'Hareketi squat\'a dönüştürmek veya kalça yerine kol kuvveti kullanmak',
        safety: 'Sırtı düz tutun, tüm gücü kalçadan üretin',
      },
    },
  },
  'running': {
    category: 'cardio',
    icon: 'walk-outline',
    equipment: ['Treadmill or Outdoors'],
    instructions: {
      en: {
        setup: 'Proper running shoes, shoulders relaxed, arms at 90 degrees',
        movement: 'Land midfoot with each stride, maintain steady cadence',
        breathing: 'Breathe rhythmically matching your stride',
        commonMistake: 'Overstriding or excessive tension in shoulders',
        safety: 'Warm up properly, maintain upright posture',
      },
      tr: {
        setup: 'Uygun koşu ayakkabıları, omuzlar rahat, kollar 90 derecede',
        movement: 'Her adımda ayağın ortasına basın, sabit bir ritmi koruyun',
        breathing: 'Adımlarınızla uyumlu ritmik nefes alın',
        commonMistake: 'Çok uzun adım atmak veya omuzları gereğinden fazla germek',
        safety: 'Düzgün ısının, dik duruşu koruyun',
      },
    },
  },
  'walking': {
    category: 'cardio',
    icon: 'walk-outline',
    equipment: ['Outdoors or Treadmill'],
    instructions: {
      en: {
        setup: 'Upright posture, natural arm swing, eyes forward',
        movement: 'Step heel-first, transfer weight smoothly through foot',
        breathing: 'Maintain steady, natural breathing pattern',
        commonMistake: 'Slouching or shuffling feet',
        safety: 'Wear proper footwear, maintain steady pace',
      },
      tr: {
        setup: 'Dik duruş, doğal kol sallama, gözler ileri baksın',
        movement: 'Önce topukla adım atın, ağırlığı ayak boyunca yumuşakça aktarın',
        breathing: 'Sabit ve doğal bir nefes ritmi koruyun',
        commonMistake: 'Öne eğilmek veya ayakları sürümek',
        safety: 'Uygun ayakkabı giyin, sabit bir tempo koruyun',
      },
    },
  },
  'cycling': {
    category: 'cardio',
    icon: 'bicycle-outline',
    equipment: ['Bicycle or Stationary Bike'],
    instructions: {
      en: {
        setup: 'Seat height allows slight knee bend at bottom of pedal stroke',
        movement: 'Pedal in smooth circles, maintain consistent cadence',
        breathing: 'Maintain steady breathing throughout',
        commonMistake: 'Only pushing down instead of pedaling in smooth circles',
        safety: 'Adjust bike properly to prevent knee strain',
      },
      tr: {
        setup: 'Koltuk yüksekliği, pedal en alttayken dizi hafif büküyor olsun',
        movement: 'Pedalları pürüzsüz daireler çizerek çevirin, sabit tempo koruyun',
        breathing: 'Boyunca sabit nefes alın',
        commonMistake: 'Sadece aşağı itmek, daireler çizmeden pedal çevirmek',
        safety: 'Diz zorlanmasını önlemek için bisikleti doğru ayarlayın',
      },
    },
  },
  'stretching': {
    category: 'flexibility',
    icon: 'body-outline',
    equipment: ['None'],
    instructions: {
      en: {
        setup: 'Position body to feel gentle stretch in target muscle',
        movement: 'Hold stretch at mild tension level, do not bounce',
        breathing: 'Breathe deeply and slowly throughout the hold',
        commonMistake: 'Bouncing or holding in a painful range',
        safety: 'Stretch only to mild discomfort, never to pain',
      },
      tr: {
        setup: 'Hedef kasta hafif bir gerilme hissi oluşturacak pozisyon alın',
        movement: 'Hafif bir gerilimde tutun, zıplatmayın',
        breathing: 'Tutma boyunca derin ve yavaş nefes alın',
        commonMistake: 'Zıplatmak veya ağrılı bir aralıkta tutmak',
        safety: 'Yalnızca hafif rahatsızlık hissine kadar esneyin, asla ağrıya kadar değil',
      },
    },
  },
  'yoga': {
    category: 'flexibility',
    icon: 'body-outline',
    equipment: ['Yoga Mat'],
    instructions: {
      en: {
        setup: 'Move slowly and intentionally between poses',
        movement: 'Hold poses with proper alignment and muscle engagement',
        breathing: 'Synchronize breath with movement, use deep belly breathing',
        commonMistake: 'Forcing poses beyond comfortable range',
        safety: 'Listen to your body, modifications are always available',
      },
      tr: {
        setup: 'Pozlar arasında yavaş ve bilinçli hareket edin',
        movement: 'Pozları doğru hizalama ve kas aktivasyonuyla tutun',
        breathing: 'Nefesi hareketle senkronize edin, derin karın nefesi alın',
        commonMistake: 'Pozları rahat aralığın ötesine zorlamak',
        safety: 'Vücudunuzu dinleyin, her zaman modifikasyon seçenekleri mevcuttur',
      },
    },
  },
  'ab wheel rollout': {
    category: 'core',
    icon: 'body-outline',
    equipment: ['Ab Wheel'],
    instructions: {
      en: {
        setup: 'Kneel on a mat, grip the wheel handles with both hands directly under shoulders',
        movement: 'Roll the wheel forward slowly as far as you can control, then pull back using your abs',
        breathing: 'Inhale while rolling out, exhale while pulling back in',
        commonMistake: 'Letting the hips sag so the lower back arches at full extension',
        safety: 'Keep core braced and back flat throughout; shorten the range if your lower back rounds or aches',
      },
      tr: {
        setup: 'Mat üzerinde diz çökün, tekerlek kollarını iki elinizle omuzların tam altında kavrayın',
        movement: 'Tekerleği kontrol edebildiğiniz kadar yavaşça öne yuvarlayın, karın kaslarınızı kullanarak geri çekin',
        breathing: 'Öne açılırken nefes alın, geri çekilirken nefes verin',
        commonMistake: 'Tam açılmada kalçayı düşürüp belin çukurlaşmasına izin vermek',
        safety: 'Hareket boyunca kor bölgesini sıkı ve sırtı düz tutun; beliniz bükülüyor veya ağrıyorsa mesafeyi kısaltın',
      },
    },
  },
  'hanging leg raises': {
    category: 'core',
    icon: 'body-outline',
    equipment: ['Pull-up Bar'],
    instructions: {
      en: {
        setup: 'Hang from a pull-up bar with straight arms, shoulders engaged, legs together',
        movement: 'Raise your legs together until thighs pass parallel, lower slowly with control',
        breathing: 'Exhale while raising the legs, inhale while lowering',
        commonMistake: 'Swinging and using momentum instead of the abs',
        safety: 'Keep the movement slow and controlled; bend the knees to make it easier if your grip or core fatigues',
      },
      tr: {
        setup: 'Barfiks barından düz kollarla asılın, omuzlar aktif, bacaklar bitişik olsun',
        movement: 'Bacaklarınızı birlikte uyluklar paraleli geçene kadar kaldırın, kontrollü şekilde yavaşça indirin',
        breathing: 'Bacakları kaldırırken nefes verin, indirirken nefes alın',
        commonMistake: 'Karın kasları yerine sallanarak momentum kullanmak',
        safety: 'Hareketi yavaş ve kontrollü tutun; kavramanız veya kor bölgeniz yorulursa dizleri bükerek kolaylaştırın',
      },
    },
  },
  'dumbbell bench press': {
    category: 'chest',
    icon: 'fitness-outline',
    equipment: ['Dumbbells', 'Bench'],
    instructions: {
      en: {
        setup: 'Lie flat on bench with a dumbbell in each hand at chest level, feet planted on floor',
        movement: 'Press both dumbbells straight up until arms are extended, lower with control to chest level',
        breathing: 'Inhale while lowering, exhale while pressing',
        commonMistake: 'Letting the dumbbells drift apart or drop too fast on the way down',
        safety: 'Keep wrists stacked over elbows; start light to master the balance, and never drop the weights onto your chest',
      },
      tr: {
        setup: 'Sırtüstü bankta uzanın, her elde göğüs hizasında bir dumbbell, ayaklar yere basılı olsun',
        movement: 'İki dumbbell\'ı kollar uzanana kadar düz yukarı itin, kontrollü şekilde göğüs hizasına indirin',
        breathing: 'İndirirken nefes alın, iterken nefes verin',
        commonMistake: 'Dumbbell\'ların birbirinden uzaklaşmasına veya inişte hızlı düşmesine izin vermek',
        safety: 'Bilekleri dirseklerin üzerinde hizalı tutun; dengeyi öğrenmek için hafif başlayın, ağırlıkları asla göğsünüze bırakmayın',
      },
    },
  },
  'incline dumbbell press': {
    category: 'chest',
    icon: 'fitness-outline',
    equipment: ['Dumbbells', 'Incline Bench'],
    instructions: {
      en: {
        setup: 'Set bench to 30-45 degrees, lie back with a dumbbell in each hand beside your upper chest, feet planted on floor',
        movement: 'Press both dumbbells up over your upper chest until arms are extended, lower with control to chest level',
        breathing: 'Inhale while lowering, exhale while pressing',
        commonMistake: 'Setting the bench too steep, which shifts the work to the shoulders, or lowering too fast',
        safety: 'Keep wrists stacked over elbows and shoulder blades pulled back and down; start light to master the balance',
      },
      tr: {
        setup: 'Bankı 30-45 dereceye ayarlayın, her elde üst göğsün yanında bir dumbbell ile uzanın, ayaklar yere basılı olsun',
        movement: 'İki dumbbell\'ı kollar uzanana kadar üst göğsün üzerine itin, kontrollü şekilde göğüs hizasına indirin',
        breathing: 'İndirirken nefes alın, iterken nefes verin',
        commonMistake: 'Bankı fazla dik ayarlayıp yükü omuzlara kaydırmak veya ağırlıkları hızlı indirmek',
        safety: 'Bilekleri dirseklerin üzerinde hizalı, kürek kemiklerini geri ve aşağıda tutun; dengeyi öğrenmek için hafif başlayın',
      },
    },
  },
  'skull crusher': {
    category: 'arms',
    icon: 'fitness-outline',
    equipment: ['Barbell or EZ Bar', 'Bench'],
    instructions: {
      en: {
        setup: 'Lie flat on bench holding the bar above your shoulders with arms extended, hands about shoulder-width apart',
        movement: 'Bend only the elbows to lower the bar toward your forehead, then extend arms back to start',
        breathing: 'Inhale while lowering, exhale while extending',
        commonMistake: 'Letting the elbows flare wide or moving the upper arms',
        safety: 'Lower slowly and with control, start light, and use a spotter for heavy weights',
      },
      tr: {
        setup: 'Sırtüstü bankta uzanın, barı kollar uzanmış halde omuzların üstünde, yaklaşık omuz genişliğinde tutun',
        movement: 'Yalnızca dirsekleri bükerek barı alnınıza doğru indirin, sonra kolları uzatarak başlangıca dönün',
        breathing: 'İndirirken nefes alın, uzatırken nefes verin',
        commonMistake: 'Dirseklerin dışa açılması veya üst kolların oynaması',
        safety: 'Yavaş ve kontrollü indirin, hafif başlayın, ağır yüklerde refakatçi kullanın',
      },
    },
  },
  ...alternativeExercises,
};

// Alias map for common name variations from the plan generator
export const exerciseAliases = {
  'barbell row': 'barbell rows',
  'pull-up': 'pull-ups',
  'lunge': 'lunges',
  'dumbbell lunge': 'dumbbell lunges',
  'ab crunch': 'crunch',
  'sit up': 'crunches',
  'sit ups': 'crunches',
  'chest fly': 'dumbbell chest fly',
  'cable fly': 'cable chest fly',
  'one arm row': 'single arm dumbbell row',
  'one-arm dumbbell row': 'single arm dumbbell row',
  'dumbbell row': 'single arm dumbbell row',
  'barbell hip thrust': 'hip thrust',
  'hip thrusts': 'hip thrust',
  'glute bridges': 'glute bridge',
  'incline bench press': 'incline barbell bench press',
  'incline press': 'incline barbell bench press',
  'bulgarian split squats': 'bulgarian split squat',
  'skull crushers': 'skull crusher',
  'tricep overhead press': 'tricep overhead extension',
  'step up': 'step-ups',
  'barbell squat': 'barbell back squat',
  'cable lateral raises': 'cable lateral raise',
  'seated leg curl': 'lying leg curl',
  'tricep pushdowns': 'tricep pushdown',
  'rope pushdown': 'tricep rope pushdown',
  // Names produced by generateSmartPlan — must point directly at real map keys (one-hop lookup).
  'barbell bent-over row': 'barbell row',
  'dumbbell curls': 'bicep curls',
  'barbell deadlift': 'deadlift',
  'goblet squats': 'goblet squat',
  'dumbbell rows': 'single arm dumbbell row',
  'incline dumbbell bench': 'incline dumbbell press',
  'cable flyes': 'cable chest fly',
  'hip thrusts or glute bridges': 'hip thrust',
  'pull-ups or lat pulldown': 'pull-ups',
  'ab wheel rollout or hanging leg raises': 'ab wheel rollout',
  'light cardio': 'walking',
  'light walk or stretch session': 'walking',
  'light walk, yoga, or stretching': 'walking',
  'steady-state cardio': 'running',
  'hiit - intervals': 'running',
  'yoga flow or stretching session': 'yoga',
  'yoga/flexibility flow': 'yoga',
  // Alternatives the plan offers when an exercise is swapped
  'push-ups': 'push ups',
  'dumbbell flyes': 'dumbbell chest fly',
  'leg curls': 'leg curl',
  'cable rows': 'seated cable row',
  'barbell overhead press': 'overhead press',
  'overhead extension': 'tricep overhead extension',
  'overhead tricep extension': 'tricep overhead extension',
  'romanian deadlift (light)': 'romanian deadlift',
  'leg press (high reps)': 'leg press',
  'incline barbell press': 'incline barbell bench press',
  'dips': 'tricep dips',
  'bike': 'cycling',
  'light cycling': 'cycling',
  'treadmill': 'running',
  'smith machine squat (high reps)': 'smith machine squat',
};

export function getExerciseDemo(exerciseName, lang = 'en') {
  if (!exerciseName) return null;
  const normalized = exerciseName.toLowerCase().trim();
  const key = exerciseAliases[normalized] || normalized;
  const entry = exerciseMediaMap[key];
  if (!entry) return null;
  const instructions = entry.instructions?.[lang] || entry.instructions?.en || {};
  return {
    category: entry.category,
    icon: entry.icon,
    equipment: entry.equipment || [],
    ...instructions,
  };
}

export function getExerciseColor(exerciseName) {
  const demo = getExerciseDemo(exerciseName);
  const colorMap = {
    chest: '#3b82f6',
    back: '#8b5cf6',
    legs: '#ef4444',
    arms: '#f59e0b',
    shoulders: '#06b6d4',
    fullbody: '#ec4899',
    cardio: '#10b981',
    flexibility: '#6366f1',
    core: '#6366f1',
  };
  return colorMap[demo?.category] || '#64748b';
}

export function getExerciseCategory(exerciseName) {
  const demo = getExerciseDemo(exerciseName);
  return demo?.category || 'exercise';
}

// Kept for backwards compatibility — prefer demo.icon from getExerciseDemo
export function getCategoryEmoji(category) {
  const emojiMap = {
    chest: '💪',
    back: '🏋️',
    legs: '🦵',
    arms: '💪',
    shoulders: '🤸',
    fullbody: '⚡',
    cardio: '🏃',
    flexibility: '🧘',
    core: '🧘',
  };
  return emojiMap[category] || '🏋️';
}

export function getCategoryLabel(category) {
  const labelMap = {
    chest: 'Chest Exercise',
    back: 'Back Exercise',
    legs: 'Leg Exercise',
    arms: 'Arm Exercise',
    shoulders: 'Shoulder Exercise',
    fullbody: 'Full Body Exercise',
    cardio: 'Cardio Exercise',
    flexibility: 'Flexibility Exercise',
    core: 'Core Exercise',
  };
  return labelMap[category] || 'Exercise';
}
