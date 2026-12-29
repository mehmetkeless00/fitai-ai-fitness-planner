# Next.js yükseltme planı

Durum: **onay bekliyor.** Bu belge yalnızca plandır; hiçbir paket yükseltilmedi. Bilgiler 29 Aralık 2026 tarihli.

## Neden

- Web uygulaması Next.js 14.2.35 kullanıyor. Next.js 14 artık desteklenmiyor; yeni güvenlik düzeltmeleri yalnızca 15 ve 16'ya geliyor.
- `next/font`, derleme sırasında yazı tiplerini Google'dan indiriyor. 29 Aralık'ta Google uzantısız bir adres döndürünce CI derlemesi bir kez kırıldı, yeniden çalıştırınca geçti. Yükseltmenin bunu çözüp çözmediği denemede kontrol edilmeli.

## Hangi sürüm

| | 15.5.31 | 16.5.3 |
|---|---|---|
| Destek | Yalnızca bakım | Aktif destek |
| Node.js | 18.18+ | 20.9+ (CI 20 kullanıyor) |
| En eski Safari | – | 16.4 |
| Derleyici | Webpack | Turbopack (`--webpack` ile eskisine dönülebilir) |

**Öneri: doğrudan 16.5.x.** 15'e geçmek de React 19 işini gerektirir, ama kısa süre sonra ikinci bir yükseltme ister. Denemede çözülemeyen bir sorun çıkarsa 15.5.x ara durak olur.

## Bu projeyi ne kadar etkiliyor

| Değişiklik | Bizde durum |
|---|---|
| `cookies`, `headers`, `params`, `searchParams` artık asenkron | Kullanılmıyor |
| `middleware` → `proxy`, `next/image`, `rewrites`, Server Actions | Kullanılmıyor |
| `fetch` ve GET önbellek varsayılanları | Tek sunucu adresi `POST /api/generate-plan`; etkilenmez |
| `next lint` kaldırıldı | `apps/web/package.json` içindeki `lint` komutu silinmeli veya değiştirilmeli |
| Turbopack varsayılan | Özel webpack ayarı yok; `transpilePackages` ile `@fitflow/core` denenmeli |
| **React 19** | **Asıl risk, aşağıda** |

### Asıl risk: React 19

- Kök `package.json` React 18.3.1'i, mobil uygulama 19.1.0'ı kullanıyor. Mobildeki Metro ayarı (`disableHierarchicalLookup`) bu ikiliğe göre kurulu.
- Web'i 19'a almak kök bağımlılıkları ve kilit dosyasını değiştirir, yani **mobil paketi de etkileyebilir**.
- Mobilin React sürümü Expo SDK 54'e bağlı; yükseltme sırasında değiştirilmemeli.

## Adımlar

Her adım ayrı commit, hepsi tek dalda (`chore/next-16`).

1. **Deneme:** Dalı aç, `next`, `react` ve `react-dom` sürümlerini yükselt. Kilit dosyasında yalnızca beklenen paketlerin değiştiğini kontrol et.
2. **Uyarlama:** `lint` komutunu düzelt. Turbopack ile derle; sorun çıkarsa `--webpack` ile devam et ve nedenini not al.
3. **Mobil kontrolü:** iOS paketini dışa aktar. React'in tek kopya ve 19.1.0 olduğunu doğrula; Expo Doctor 16/18'de kalmalı.
4. **Web kontrolü:** Aşağıdaki liste, önce yerelde sonra Vercel Preview'da.
5. **Yayın:** PR, onay, birleştirme, canlı kontrol.

## Kabul koşulları

- [ ] Core ve web testleri, production build ve CI başarılı
- [ ] Chrome ve Safari'de plan oluşturma, beş sekme, PDF (Türkçe karakterlerle), menü, koyu görünüm, EN/TR
- [ ] Önceki sürümle kaydedilmiş plan ve takip kayıtları açılıyor
- [ ] Hesap girişi kapalı
- [ ] Sayfa boyutları belirgin artmamış (bugün ana sayfa 240 kB, sonuç sayfası 384 kB)
- [ ] iOS paketi oluşuyor, React tek kopya
- [ ] `npm audit` içinde `next` uyarısı kalmamış

## Geri dönüş

Veritabanı veya kayıt biçimi değişmiyor. Sorun çıkarsa Vercel'de önceki yayına dönmek ve birleştirmeyi geri almak yeterli; kullanıcı verisi etkilenmez.

## Zamanlama

TestFlight hazırlığıyla aynı anda yapılmamalı, çünkü kök React sürümü mobil paketi etkileyebilir. İlk TestFlight sürümünden sonra ya da ondan önce tamamen bitirilerek yapılmalı.

Kaynaklar: [15'e geçiş](https://nextjs.org/docs/app/guides/upgrading/version-15) · [16'ya geçiş](https://nextjs.org/docs/app/guides/upgrading/version-16) · [Destek politikası](https://nextjs.org/support-policy)
