import fs from "fs";
import path from "path";

const root = process.cwd();
const exts = new Set([".ts", ".tsx", ".js", ".jsx", ".md", ".json", ".mjs", ".cjs", ".css", ".prisma"]);
const skip = new Set(["node_modules", ".next"]);

const replacements = [
  ["\u00c3\u00bc", "\u00fc"],
  ["\u00c3\u009c", "\u00dc"],
  ["\u00c3\u00b6", "\u00f6"],
  ["\u00c3\u0096", "\u00d6"],
  ["\u00c3\u00a7", "\u00e7"],
  ["\u00c3\u0087", "\u00c7"],
  ["\u00c4\u00b1", "\u0131"],
  ["\u00c4\u00b0", "\u0130"],
  ["\u00c4\u009f", "\u011f"],
  ["\u00c4\u009e", "\u011e"],
  ["\u00c5\u009f", "\u015f"],
  ["\u00c5\u009e", "\u015e"],
  ["\u00c3\u00ae", "\u00ee"],
  ["\u00c3\u00a2", "\u00e2"],
  ["\u00c3\u0082", "\u00c2"],
  ["\u00c3\u008e", "\u00ce"],
  ["bran\u015fli", "bran\u015fl\u0131"],
  ["tabanlı", "tabanl\u0131"],
  ["Bağımlılıkları", "Ba\u011f\u0131ml\u0131l\u0131klar\u0131"],
  ["Veritaban\u0131n\u0131 oluşturun", "Veritaban\u0131n\u0131 olu\u015fturun"],
  ["Geliştirme", "Geli\u015ftirme"],
  ["kullanıcısı", "kullan\u0131c\u0131s\u0131"],
  ["oluşur", "olu\u015fur"],
  ["oluşturuldu", "olu\u015fturuldu"],
  ["oluşturun", "olu\u015fturun"],
  ["Yayınlanan", "Yay\u0131nlanan"],
  ["Yayınlanmış", "Yay\u0131nlanm\u0131\u015f"],
  ["Yayınlanmış", "Yay\u0131nlanm\u0131\u015f"],
  ["Yayında", "Yay\u0131nda"],
  ["Yayın", "Yay\u0131n"],
  ["Henüz", "Hen\u00fcz"],
  ["henüz", "hen\u00fcz"],
  ["Kul\u00fcb\u00fcm?z", "Kul\u00fcb\u00fcm\u00fcz"],
  ["gösterilir", "g\u00f6sterilir"],
  ["Antren\u00f6r? Kald\u0131r", "Antren\u00f6r\u00fc Kald\u0131r"],
  ["Tan\u0131t\u0131m?", "Tan\u0131t\u0131m\u0131"],
  ["ba\u011flanarak", "ba\u011flanarak"],
  ["doğru", "do\u011fru"],
  ["Sayısı", "Say\u0131s\u0131"],
  ["bran\u015flari", "bran\u015flar\u0131"],
  ["hızlıca", "h\u0131zl\u0131ca"],
  ["ilk bran\u015fi", "ilk bran\u015f\u0131"],
  ["akıyor", "ak\u0131yor"],
  ["akışla", "ak\u0131\u015fla"],
  ["akışı", "ak\u0131\u015f\u0131"],
  ["akış", "ak\u0131\u015f"],
  ["\u00d6zel sayfalar", "\u00f6zel sayfalar"],
  ["Özel", "\u00d6zel"],
  ["ihtiyaç", "ihtiya\u00e7"],
  ["duyacağı", "duyaca\u011f\u0131"],
  ["Geleneği", "Gelene\u011fi"],
  ["birleştir", "birle\u015ftir"],
  ["birleştirme", "birle\u015ftirme"],
  ["göre", "g\u00f6re"],
  ["göster", "g\u00f6ster"],
  ["dosyası", "dosyas\u0131"],
  ["yüklendi", "y\u00fcklendi"],
  ["yükleme", "y\u00fckleme"],
  ["yüklen", "y\u00fcklen"],
  ["yükleyebilirsin", "y\u00fckleyebilirsin"],
  ["Önce", "\u00d6nce"],
  ["işlemdir", "i\u015flemdir"],
  ["İki", "\u0130ki"],
  ["adımlı", "ad\u0131ml\u0131"],
  ["geri yüklendi", "geri y\u00fcklendi"],
  ["Logo dosyası", "Logo dosyas\u0131"],
  ["Dosya yüklendi", "Dosya y\u00fcklendi"],
  ["Yedek geri yüklendi", "Yedek geri y\u00fcklendi"],
  ["Revizyon geri yüklendi", "Revizyon geri y\u00fcklendi"],
  ["güncelleme", "g\u00fcncelleme"],
  ["yükleyin", "y\u00fckleyin"],
  ["hazır", "haz\u0131r"],
  ["hazır", "haz\u0131r"],
  ["başlayan", "ba\u015flayan"],
  ["resmî", "resm\u00ee"],
  ["düzeni", "d\u00fczeni"],
  ["gelişen", "geli\u015fen"],
  ["gelişim", "geli\u015fim"],
  ["buluşturan", "bulu\u015fturan"],
  ["kurmaktır", "kurmakt\u0131r"],
  ["istediğiniz", "istedi\u011finiz"],
  ["hazırdir", "haz\u0131rd\u0131r"],
  ["yapı", "yap\u0131"],
  ["Değer", "De\u011fer"],
  ["bağımsız", "ba\u011f\u0131ms\u0131z"],
  ["tutarlı", "tutarl\u0131"],
  ["blokları", "bloklar\u0131"],
  ["Detayları Aç", "Detaylar\u0131 A\u00e7"],
  ["Mesaj güncelleme", "Mesaj g\u00fcncelleme"],
  ["Mesajı", "Mesaj\u0131"],
  ["geçersiz", "ge\u00e7ersiz"],
  ["Giri\u015f yap?l?yor...", "Giri\u015f yap\u0131l\u0131yor..."],
  ["useThemeMode, ThemeProvider i\u00e7inde kullanilmalidir.", "useThemeMode, ThemeProvider i\u00e7inde kullan\u0131lmal\u0131d\u0131r."],
  ["Sunucudan geçersiz bir cevap alindi.", "Sunucudan ge\u00e7ersiz bir cevap al\u0131nd\u0131."],
  ["\u0130lk kay\u0131t oluşturuldu.", "\u0130lk kay\u0131t olu\u015fturuldu."],
  ["Seçilen revizyona geri d\u00f6n\u00fcld\u00fc.", "Se\u00e7ilen revizyona geri d\u00f6n\u00fcld\u00fc."],
  ["Revizyon geçmişi", "Revizyon ge\u00e7mi\u015fi"],
  ["Bulunamadı", "Bulunamad\u0131"],
  ["Albüm", "Alb\u00fcm"],
  ["İncelemede", "\u0130ncelemede"],
  ["İnceleme", "\u0130nceleme"],
  ["Onaylı", "Onayl\u0131"],
  ["Kopyası", "Kopyas\u0131"],
  ["Yükle", "Y\u00fckle"],
  ["Yükleniyor", "Y\u00fckleniyor"],
  ["Yüklenme", "Y\u00fcklenme"],
  ["Seçiniz", "Se\u00e7iniz"],
  ["Seçiciyi", "Se\u00e7iciyi"],
  ["Seç", "Se\u00e7"],
  ["İletişim", "\u0130leti\u015fim"],
  ["İletişime", "\u0130leti\u015fime"],
  ["Hakkımızda", "Hakk\u0131m\u0131zda"],
  ["Yönetim", "Y\u00f6netim"],
  ["Kulüp", "Kul\u00fcp"],
  ["Görsel", "G\u00f6rsel"],
];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
      continue;
    }
    if (!exts.has(path.extname(entry.name))) continue;

    let text = fs.readFileSync(full, "utf8");
    let next = text;
    for (const [from, to] of replacements) {
      next = next.split(from).join(to);
    }
    if (next !== text) {
      fs.writeFileSync(full, next, "utf8");
    }
  }
}

walk(root);
