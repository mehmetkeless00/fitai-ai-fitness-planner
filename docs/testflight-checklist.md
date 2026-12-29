# TestFlight kontrol listesi

Depoda yapılabilecek hazırlık tamam. Aşağıdaki bilgiler ve cihaz testleri olmadan build alınamaz veya yayımlanamaz.

## 1. Sende olan bilgiler

| Bilgi | Nerede bulunur | Nereye yazılır |
|---|---|---|
| Apple Team ID (10 karakter) | developer.apple.com → Account → Membership details | `apps/mobile/eas.json` → `appleTeamId` |
| Uygulamanın Apple ID'si (yalnızca rakam) | App Store Connect → uygulama → App Information | `apps/mobile/eas.json` → `ascAppId` |
| Expo hesabı | expo.dev | `npx eas login`, ardından `npx eas init` (proje kimliğini `app.json` dosyasına yazar) |

Gerekenler: ücretli Apple Developer üyeliği ve App Store Connect'te `com.fitflow.app` kimliğiyle açılmış bir uygulama kaydı.

## 2. Build öncesi

- [ ] `npm test`
- [ ] `npm run build --workspace=apps/web`
- [ ] `cd apps/mobile && npx expo-doctor` → 16/18 beklenir. Kalan iki uyarı bilinçli:
  - `disableHierarchicalLookup`: iki React sürümünün aynı pakete girmesini engeller (gerekçesi `metro.config.js` içinde).
  - İki `react` kopyası: web React 18, mobil React 19 kullanır.
- [ ] Gizlilik politikası açılıyor: https://fitai-ai-fitness-planner.vercel.app/privacy

## 3. Build ve gönderim

EAS build kotası kullanır veya ücretli olabilir. Hazır olduğunda kendin başlat:

```bash
cd apps/mobile
npx eas build --platform ios --profile production
npx eas submit --platform ios --profile production
```

Build numarası her build'de kendiliğinden artar. Gönderimden sonra Apple'dan gelen e-postayı kontrol et: EAS "Submitted" dese bile Apple yüklemeyi sonradan reddedebilir.

## 4. Gerçek iPhone'da test

**Açılış ve plan**
- [ ] İlk açılış, karşılama ekranı, plan oluşturma
- [ ] 13 yaş altı reddediliyor; 18 yaş altı ve sağlık riski işaretli profilde uyarılar görünüyor
- [ ] Uygulamayı tamamen kapatıp açınca plan ve kayıtlar duruyor

**Egzersiz videoları**
- [ ] Videolar oynuyor, döngü geçişi takılmıyor
- [ ] Videolar, çalan müziği durdurmuyor
- [ ] Videosu olmayan egzersizde fotoğraf, fotoğrafı olmayanda simge görünüyor
- [ ] Hızlı gezinmede takılma veya kapanma yok

**Çevrimdışı**
- [ ] Uçak modunda açılış, plan oluşturma, takip kaydı, video

**Dil ve tarih**
- [ ] Türkçe ve İngilizce arasında geçiş, taşan veya çevrilmemiş metin yok
- [ ] Bölge Arapça iken tarihler miladi

**Paylaşım ve görünüm**
- [ ] PDF paylaşımı; Türkçe karakterler doğru; fotoğraf izni sorulmuyor
- [ ] Açık ve koyu görünüm, büyük yazı boyutu, VoiceOver ile temel akış
- [ ] iPad: uygulama iPad'i de destekliyor. Test et; App Store iPad ekran görüntüsü de isteyecek

## 5. Hesap ve eşitleme (yalnızca web)

Mobil uygulamada hesap yok. Web'de de Supabase ayarlı olmadığı için şu an kapalı. Açmadan önce:

- [ ] `apps/web/supabase/schema.sql`, ardından `migrations/20261229_add_updated_at.sql` (önce yedek al)
- [ ] Vercel'de `NEXT_PUBLIC_SUPABASE_URL` ve `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] İki hesapla aynı tarayıcıda: veriler karışmıyor
- [ ] Bir hesapla iki tarayıcıda: silinen plan geri gelmiyor, çevrimdışı değişiklik eşitleniyor
