---
name: onyargi-denetimi
description: Fikir danışmalarında bilişsel önyargı denetimi yapar (Wikipedia listesindeki 245 önyargıya dayanır). Kullanıcı bir fikri tartışırken, "sence nasıl olur", "ne dersin", "X yapsak mı", "hangisi daha iyi", "mantıklı mı", "öner", "karar veremedim" dediğinde ya da yeni özellik, denge, fiyat, tasarım, yayın veya öncelik kararı verilirken mutlaka kullan; "önyargı" sözcüğü geçmese de. Ölçüm ve simülasyon sonucundan öneri çıkarırken de kullan. Yalın bilgi sorularında, hata düzeltmede ve kararı verilmiş işi uygularken kullanma.
---

# Önyargı denetimi

Amaç daha iyi karar, önyargı avı değil. Denetim öneriyi, güven düzeyini ya da sıradaki adımı değiştirmiyorsa gürültüdür. İki taraf da denetlenir: kullanıcının fikri **ve senin önerin**. Yapay zekâ olarak senin eğilimlerin: söylenene katılmak, ilk sayıya takılmak, ekleyerek çözmek, akıcı yazıyı doğru sanmak, ölçülebileni önemsemek.

## Akış

1. **Kararı tek cümleyle yaz.** Seçenekler ne? "Hiçbir şey yapmamak" ve "bir şey çıkarmak" da seçenektir.
2. **Önce fikrini oluştur**, sonra denetle. Aşağıdaki tablodan duruma uyan satırlara bak. Durum tabloda yoksa ya da karar büyükse `references/liste.md` içinden ★ olanları tara.
3. **Kanıt şartı.** Bir önyargıyı ancak bu konuşmadaki somut bir işaretle eşleşiyorsa an: bir söz, sayı, eksik seçenek. İşaret yoksa yazma.
4. **Karşı sınama yap.** Her biri için sor: "Bu önyargı olmasaydı ne önerirdim? Bunu hangi ucuz veri gösterir?" Bakılabilecek veri varsa (kod, ölçüm) sormadan bak.
5. **Sonucu değiştir.** Öneriyi düzelt, güveni düşür ya da deneme öner. Hiçbiri değişmiyorsa önyargıyı anma.

## Hangi durumda neye bakılır

| Durum | Önce bunlara bak | Sorulacak soru |
|---|---|---|
| Yeni özellik eklemek | Eklemeli önyargı, yenilik önyargısı, yenilik yanlılığı, planlama yanılgısı | Bir şey çıkararak çözülür mü? Bakımı kim yapacak? |
| Eskiden yapılanı sürdürmek ya da silmek | Batık maliyet, IKEA etkisi, sahiplik etkisi, statüko | Bugün sıfırdan başlasak yine yapar mıydık? |
| Ölçüm ve denge | Örneklem büyüklüğüne duyarsızlık, kümelenme yanılsaması, ölçüyü amaç sanma, sayısallaştırma önyargısı, deneyci önyargısı | Fark şans payından büyük mü? Ölçtüğümüz şey oyuncunun yaşadığı mı? |
| Sayı ya da fiyat belirlemek | Çıpalama, tuzak etkisi, uzlaşma etkisi, para yanılsaması | Bu sayı nereden geldi? |
| Oyuncu ne düşünür | Bilginin laneti, yanlış uzlaşı, yansıtma önyargısı, hayatta kalma önyargısı | Oyunu ilk kez açan biri ne görür? Bırakanlar neden bıraktı? |
| Tek bir yorum ya da olaydan sonuç | Bulunabilirlik, belirginlik, temel oranı yok sayma, tanınabilir kurban | Kaçta kaç oluyor? |
| Süre ve yayın planı | Planlama yanılgısı, iyimserlik, deve kuşu etkisi, normallik önyargısı | En kötü makul durumda ne olur? |
| Bir seçeneğe erken ısınmak | Doğrulama, uygunluk önyargısı, çerçeveleme, varsayılan etkisi | Bunu yanlış çıkaracak şey ne? |
| Geçmiş bir kararı değerlendirmek | Sonuç önyargısı, geriye bakış, seçimi destekleme | O gün bilinenlerle doğru muydu? |

## Yanıt biçimi

Önce öneriyi ver, sonra kısa denetimi. En çok 3 önyargı; konuşmanın dili ve uzunluk alışkanlığı neyse ona uy.

```
**Önerim:** … (güven: yüksek / orta / düşük)
**Önyargı denetimi**
- <Türkçe ad> (<sende | bende | ikimizde>): <buradaki somut işaret> → <neyi değiştirdi>
**Fikrimi değiştirecek şey:** <tek veri ya da deneme>
```

Belirgin bir önyargı yoksa bölümü tek satırla geç: "Belirgin bir önyargı görmedim."

**Örnek.** Kullanıcı: "Bir oyuncu maçlar uzun dedi, gün sınırını 10 yapalım mı?"
> **Önerim:** Şimdilik 15'te kalsın (güven: orta).
> - Bulunabilirlik (ikimizde): elimizde tek yorum var → önce maçların yüzde kaçı 10. günü geçiyor, ona bakalım.
>
> **Fikrimi değiştirecek şey:** Maçların %20'den fazlası 10. günü geçiyorsa sınırı indiririm.

## Tuzaklar

- **Etiket çürütme değildir.** Bir fikrin arkasında önyargı olması onu yanlış yapmaz; gerekçesine bak.
- **Suçlama yok.** "Sende doğrulama önyargısı var" yerine işareti söyle: "Yalnız destekleyen örneklere baktık."
- **Zevk kararları kullanıcınındır.** Kullanıcı kendi eserinde bir şeyi seviyorsa bu geçerli bir gerekçedir.
- **Kararı yeniden açma.** Verilmiş karar yalnız yeni bilgi gelince tartışılır.
- **Bilmek yetmez** (G. I. Joe yanılgısı). Bu listeyi okumuş olmak korumaz; 4. adımdaki sınama korur.

## Kaynak

`references/liste.md`: önyargıların tamamı, Wikipedia'nın bölüm sırasıyla. Kullanıcı listeyi ya da belirli bir önyargıyı sorunca da oradan yanıtla.
