// Must describe what the code really does. Update it together with the `track()`
// calls, the sign-in methods, and anything that sends data off the device.
export const privacyPolicy = {
  en: {
    title: 'Privacy Policy',
    effective: 'Effective: December 2026',
    summary:
      'FitFlow works without an account. Your profile, plans and check-ins stay on your device unless you sign in on the website to sync them.',
    sections: [
      {
        heading: 'What this policy covers',
        body: 'This policy covers the FitFlow mobile app and the FitFlow website. Where they differ, we say so.',
      },
      {
        heading: 'Data stored on your device',
        body: 'Your plans are created on your device. The app and the website keep this data in their own storage there:',
        list: [
          'Your profile (age, gender, height, weight, goal, diet, allergies and notes)',
          'Your workout and meal plans',
          'Your check-ins (weight and completed workouts)',
          'Your settings (such as language and units)',
        ],
        note: 'We cannot see this data. To remove it, delete the app or clear the website data in your browser.',
      },
      {
        heading: 'Website statistics',
        body: 'The website uses Vercel Web Analytics to count visits. It does not use cookies. The mobile app has no analytics. The website statistics include:',
        list: [
          'The page visited and the page you came from',
          'Approximate location (such as country), browser, operating system and device type',
          'When a plan is created or a PDF is downloaded, with the chosen language and, for a plan, the chosen fitness goal',
        ],
        note: 'Your name, age, weight, allergies and check-ins are never part of these statistics.',
      },
      {
        heading: 'Optional account on the website',
        body: 'When sign-in is available on the website, you can create an account to sync your data. The mobile app has no account. If you sign in, our provider Supabase stores:',
        list: [
          'Your email address and, if you use Google, the basic profile Google shares (such as your name and photo)',
          'Your plans, including the profile details in them',
          'Your check-ins',
        ],
        note: 'This data is sent over an encrypted connection and is used only for signing in and syncing. To delete your account and everything in it, email us.',
      },
      {
        heading: 'What happens when you sign in, delete or sign out',
        body: 'If you use an account on the website:',
        list: [
          'Plans and check-ins already in the browser without an account move into the first account that signs in there and are uploaded. If someone else made them, clear the website data before you sign in',
          'Each account’s data is kept separately in the browser',
          'The app shows your newest 10 plans. Older plans can remain in your account',
          'Deleting a plan removes its content from your account. Only its ID and its creation and deletion dates remain, so that your other devices delete it too. Offline devices do this the next time they sync',
          'Signing out hides your data but does not erase it from the browser, and it is not encrypted there. On a shared computer, clear the website data as well. Changes that have not been synced yet are then lost',
        ],
      },
      {
        heading: 'Sharing your plan',
        body: 'The PDF of your plan is made on your device. You decide where it goes, and we cannot see it.',
      },
      {
        heading: 'What we do not do',
        body: 'We do not sell your data, show ads, or share your data with advertisers.',
      },
      {
        heading: "Children's privacy",
        body: 'FitFlow is for people aged 13 and over. A plan cannot be created for a younger age.',
      },
      {
        heading: 'Changes to this policy',
        body: 'If this policy changes, we will publish the new version on this page with a new date.',
      },
    ],
    contactHeading: 'Contact',
    contactText: 'Questions about this policy? Email us at',
  },
  tr: {
    title: 'Gizlilik Politikası',
    effective: 'Geçerlilik: Aralık 2026',
    summary:
      'FitFlow hesap olmadan çalışır. Web sitesinde eşitleme için giriş yapmadığın sürece profilin, planların ve takip kayıtların cihazında kalır.',
    sections: [
      {
        heading: 'Bu politika neyi kapsar?',
        body: 'Bu politika FitFlow mobil uygulamasını ve FitFlow web sitesini kapsar. İkisi arasında fark olan yerlerde bunu belirtiyoruz.',
      },
      {
        heading: 'Cihazında saklanan veriler',
        body: 'Planların cihazında oluşturulur. Uygulama ve web sitesi şu verileri cihazındaki kendi depolama alanında saklar:',
        list: [
          'Profilin (yaş, cinsiyet, boy, kilo, hedef, beslenme tercihi, alerjiler ve notlar)',
          'Antrenman ve beslenme planların',
          'Takip kayıtların (kilo ve tamamlanan antrenmanlar)',
          'Ayarların (dil ve birimler gibi)',
        ],
        note: 'Bu verileri göremeyiz. Silmek için uygulamayı kaldır veya tarayıcında site verilerini temizle.',
      },
      {
        heading: 'Web sitesi istatistikleri',
        body: 'Web sitesi, ziyaretleri saymak için Vercel Web Analytics kullanır. Çerez kullanmaz. Mobil uygulamada analiz aracı yoktur. Web sitesi istatistikleri şunları içerir:',
        list: [
          'Ziyaret edilen sayfa ve geldiğin sayfa',
          'Yaklaşık konum (ülke gibi), tarayıcı, işletim sistemi ve cihaz türü',
          'Plan oluşturulduğunda veya PDF indirildiğinde seçilen dil; plan için ayrıca seçilen fitness hedefi',
        ],
        note: 'Adın, yaşın, kilon, alerjilerin ve takip kayıtların bu istatistiklerde hiçbir zaman yer almaz.',
      },
      {
        heading: 'Web sitesinde isteğe bağlı hesap',
        body: 'Web sitesinde giriş özelliği açık olduğunda, verilerini eşitlemek için hesap oluşturabilirsin. Mobil uygulamada hesap yoktur. Giriş yaparsan hizmet sağlayıcımız Supabase şunları saklar:',
        list: [
          'E-posta adresin ve Google ile girersen Google’ın paylaştığı temel profil bilgileri (adın ve fotoğrafın gibi)',
          'İçindeki profil bilgileriyle birlikte planların',
          'Takip kayıtların',
        ],
        note: 'Bu veriler şifreli bağlantıyla gönderilir ve yalnızca giriş ve eşitleme için kullanılır. Hesabını ve içindeki her şeyi silmek için bize e-posta gönder.',
      },
      {
        heading: 'Giriş yaptığında, sildiğinde ve çıkış yaptığında ne olur?',
        body: 'Web sitesinde hesap kullanıyorsan:',
        list: [
          'Tarayıcıda hesap olmadan oluşturulmuş planlar ve takip kayıtları, orada ilk giriş yapan hesaba geçer ve yüklenir. Bunları başka biri oluşturduysa giriş yapmadan önce site verilerini temizle',
          'Her hesabın verisi tarayıcıda ayrı tutulur',
          'Uygulama en yeni 10 planını gösterir. Daha eski planların hesabında kalabilir',
          'Bir planı sildiğinde içeriği hesabından kaldırılır. Yalnızca kimlik numarası ile oluşturulma ve silinme tarihleri kalır; böylece diğer cihazların da planı siler. Çevrimdışı cihazlar bunu bir sonraki eşitlemede yapar',
          'Çıkış yapmak verilerini gizler ama tarayıcıdan silmez; veriler orada şifrelenmez. Ortak bir bilgisayarda site verilerini de temizle. Henüz eşitlenmemiş değişiklikler o zaman kaybolur',
        ],
      },
      {
        heading: 'Planını paylaşma',
        body: 'Planının PDF’i cihazında oluşturulur. Nereye gönderileceğine sen karar verirsin, biz göremeyiz.',
      },
      {
        heading: 'Yapmadıklarımız',
        body: 'Verilerini satmayız, reklam göstermeyiz ve verilerini reklamverenlerle paylaşmayız.',
      },
      {
        heading: 'Çocukların gizliliği',
        body: 'FitFlow 13 yaş ve üzeri içindir. Daha küçük bir yaş için plan oluşturulamaz.',
      },
      {
        heading: 'Bu politikadaki değişiklikler',
        body: 'Bu politika değişirse yeni sürümünü yeni tarihiyle bu sayfada yayımlarız.',
      },
    ],
    contactHeading: 'İletişim',
    contactText: 'Bu politika hakkında soruların mı var? Bize e-posta gönder:',
  },
};
