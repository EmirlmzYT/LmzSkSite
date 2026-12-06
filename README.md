# LMZSK Spor Kulübü Web Sitesi

LMZSK için geliştirilmiş, çok branşlı yapıya hazır, admin paneli olan Next.js tabanlı resmî web sitesi.

## Teknoloji

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4
- Prisma + SQLite
- HTTP-only cookie tabanlı oturum

## Kurulum

1. Bağımlılıkları yükleyin:
```bash
npm install
```

2. Ortam dosyasını hazırlayın:
```bash
copy .env.example .env
```

3. Veritabanını oluşturun:
```bash
npm run db:push
```

4. Geliştirme sunucusunu çalıştırın:
```bash
npm run dev
```

Site: `http://localhost:3000`  
Admin: `http://localhost:3000/yonetim`

## Varsayılan İlk Giriş

`.env` içindeki değerlerle ilk `KULUP_YONETICISI` kullanıcısı otomatik oluşur:

- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `ADMIN_NAME`

## Komutlar

- `npm run dev` - geliştirme
- `npm run lint` - lint kontrolü
- `npm run build` - production build
- `npm run db:push` - Prisma schema'yi veritabanına uygular
- `npm run db:studio` - Prisma Studio

## Notlar

- Medya dosyaları `public/uploads` altına yazılır.
- İletişim formu mesajları veritabanına kaydolur.
- SMTP ayarları doluysa aynı zamanda e-posta bildirimi gönderilir.
- Windows'ta klasör yolunda Türkçe karakter varsa SQLite bağlantısında `DATABASE_URL` için mutlak yol kullanın.
