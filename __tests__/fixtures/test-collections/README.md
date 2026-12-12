# UISqueezy test collection'ları

Hepsi Figma'nın kendi DTCG export biçiminde (`*.tokens.json`, paylaşılan `Value.tokens.updated.tokens.json` ile aynı yapı). Her dosya bir **mod**. Figma'da Variables > Import ile ya da UISqueezy'nin import ekranıyla yüklenebilir.

| Klasör | Kullanıcı | Token | Neyi test eder | Beklenen sonuç |
|---|---|---|---|---|
| `01-freelancer-ilk-import` | Tek başına çalışan tasarımcı, ilk proje | 27 | Düz, alias'sız küçük set. İlk import ve ilk Sync to Figma | Tek collection, 27 variable, adlar ve scope'lar aynen |
| `02-ajans-marka-alias` | Ajans, tek marka | 99 (25 alias) | core → semantic → component alias zinciri, gizli (hiddenFromPublishing) core değerleri | Alias'lar Figma'da alias olarak kalır, çözülmüş değere düşmez |
| `03-urun-ekibi-light-dark` | Ürün ekibi, tema | 30 × 2 mod | Light ve Dark aynı variableId'ler, farklı değerler. Alfa renk, boolean, opacity | Tek collection, iki mod (Light, Dark). Mod sayısı sınırlı planda (Starter) modesLimited uyarısı |
| `04-sinir-durumlar` | Kötü veri getiren kullanıcı | 26 | Türkçe karakter, boşluk, büyük harf, `05` ile `5`, 100+ karakterlik ad, alfa 0, boş scope, negatif sayı, boş string, emoji, gölge string'i, boolean, kırık alias, tip uyumsuz alias, kökte grupsuz token | Kırık ve tip uyumsuz alias için anlaşılır hata ya da uyarı, gölge "unsupported", geri kalanlar sorunsuz |
| `05-kurumsal-buyuk-set` | Kurumsal, 4 marka | 1.141 (80 alias) | Performans, büyük manifest, ilerleme mesajları, limitler | Sync zaman aşımına uğramadan biter, sayılar doğru |
| `06-guncelleme-cakisma` | Mevcut kullanıcı (senin dosyan) | 220 | `1-once` yükle, sync et. Sonra Figma'da `2-sonra` ile güncelle ve Pull yap | Değer değişikliği (blue/50), alias hedefi değişikliği (spacing/100), yeniden adlandırma (purple/80 → 90, aynı id), silinen (lime/05, z-index/toast), yeni eklenen (brand-new/500, size/7x-large). mexican-red'i UISqueezy'de de değiştirirsen çakışma incelemesi açılmalı |
| `07-bos-collection` | Boş dosya | 0 | Boş import ve boş sync | Hata vermeden "0 token" |

Notlar:
- `04` bilerek bozuk alias içeriyor. Figma'nın kendi import'u bu dosyayı reddedebilir. Bu durumda UISqueezy import'u ile dene.
- `06/2-sonra` dosyasındaki değişen token'ların `$description` alanında ne değiştiği yazıyor.
- Dosyalar bir script ile üretildi. Alias hedefleri, variableId tekilliği ve Light/Dark eşleşmesi kontrol edildi.
