// content.js - FINAL (Tema Silinme Sorunu Giderildi)

function mainLoop() {
    // 1. Modüllerin yüklendiğinden emin ol
    if (!window.Midnight || !window.Midnight.Theme || !window.Midnight.UI) return;

    // --- KRİTİK DÜZELTME BAŞLANGICI ---
    // Gemini sayfayı yenilediğinde bizim tema class'ımızı siliyor.
    // Biz burada: "Bak bakalım kayıtlı tema body'de var mı? Yoksa hemen ekle!" diyoruz.
    // Resolve the active theme from the saved light/dark pair + the system preference.
    // (The class check below avoids re-applying the same theme on every loop.)
    const savedTheme = window.Midnight.Theme.resolveTheme();

    if (!document.body.classList.contains(savedTheme)) {
        window.Midnight.Theme.applyTheme(savedTheme);
    }
    window.Midnight.Theme.watchSystem();
    // --- KRİTİK DÜZELTME BİTİŞİ ---

    // 2. Seçilen temaya göre açık/koyu modu uygula ve gereksizleri temizle
    // (Açık temalarda koyu moda zorlamak, menü ve hover yüzeylerini bozuyordu)
    window.Midnight.Theme.applyColorScheme(savedTheme);
    window.Midnight.Theme.cleanUp();

    // Quiz tam ekran paneli görünürken CSS kapsamı için body sınıfını güncelle.
    // Panel kapandığında DOM'da kalabildiği için yüksekliğe bakıyoruz.
    const quizOpen = [...document.querySelectorAll('learning-immersive-panel')]
        .some(el => el.getBoundingClientRect().height > 0);
    if (document.body.classList.contains('midnight-quiz-active') !== quizOpen) {
        document.body.classList.toggle('midnight-quiz-active', quizOpen);
    }

    // 3. Arayüzü (Butonları) Enjekte Et
    // ui.js içindeki inject fonksiyonu zaten hava durumunu vs. kontrol ediyor.
    window.Midnight.UI.inject();
}

// --- BAŞLANGIÇ ---

// Sayfa ilk açıldığında temayı yükle
if (window.Midnight && window.Midnight.Theme) {
    window.Midnight.Theme.loadSaved();
    window.Midnight.Theme.watchSystem();
}

// Döngüyü Başlat
mainLoop();

// Değişiklikleri İzle (Gemini arka planda bir şeyleri silerse tekrar çalıştır)
const observer = new MutationObserver(() => mainLoop());
observer.observe(document.body, {
    attributes: true,
    attributeFilter: ['class'],
    childList: true,
    subtree: true
});