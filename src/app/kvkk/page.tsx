import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "KVKK Aydınlatma Metni",
  description: "LMZSK Spor Kulübü 6698 sayılı Kişisel Verilerin Korunması Kanunu aydınlatma metni.",
};

export default function KvkkPage() {
  return (
    <section className="page-shell py-12 sm:py-16">
      <article className="panel-card prose max-w-4xl space-y-4 text-sm leading-7 text-[var(--foreground)] sm:text-base">
        <h1 className="font-display text-3xl font-bold tracking-wide sm:text-5xl">
          KVKK Aydınlatma Metni
        </h1>
        <p className="text-[var(--muted)]">
          6698 sayılı Kişisel Verilerin Korunması Kanunu (&ldquo;KVKK&rdquo;) uyarınca, LMZSK Spor
          Kulübü olarak kişisel verilerinizin güvenliğine önem veriyoruz.
        </p>
        <h2 className="text-lg font-semibold">1. İşlenen Kişisel Veriler ve Amaç</h2>
        <p className="text-[var(--muted)]">
          Ön kayıt, iletişim ve bülten formları aracılığıyla paylaşılan ad-soyad, doğum yılı, veli
          bilgisi, telefon ve e-posta verileri; sporcu kayıt süreçlerinin yürütülmesi, antrenman
          planlaması ve kulüp bilgilendirmelerinin yapılması amacıyla işlenmektedir.
        </p>
        <h2 className="text-lg font-semibold">2. Küçük Yaştaki Sporcular</h2>
        <p className="text-[var(--muted)]">
          18 yaşından küçük sporculara ait bilgi ve görseller yalnızca veli/vasi açık rızası ile
          alınır ve kulüp faaliyetleri kapsamında yayımlanır.
        </p>
        <h2 className="text-lg font-semibold">3. Haklarınız</h2>
        <p className="text-[var(--muted)]">
          KVKK&apos;nın 11. maddesi kapsamındaki bilgi talep etme, düzeltme ve silme haklarınız
          için iletişim sayfamız üzerinden kulübümüze başvurabilirsiniz.
        </p>
      </article>
    </section>
  );
}
