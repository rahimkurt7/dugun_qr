# Foti - Düğün Fotoğraf Paylaşım Sistemi

Modern ve kullanıcı dostu bir düğün fotoğraf paylaşım uygulaması. Misafirler QR kod ile fotoğraf yükleyebilir, düğün sahipleri ise admin panelinden tüm fotoğrafları görüntüleyebilir ve indirebilir.

## Özellikler

### 🎯 Ana Özellikler
- **QR Kod Oluşturma**: Her düğün için benzersiz QR kod
- **Fotoğraf Yükleme**: Misafirler kolayca fotoğraf yükleyebilir
- **Admin Paneli**: Düğün sahipleri tüm fotoğrafları görüntüleyebilir
- **Toplu İndirme**: Tüm fotoğrafları ZIP dosyası olarak indirme
- **Gerçek Zamanlı**: Yeni yüklenen fotoğraflar anında görünür

### 📱 Kullanıcı Deneyimi
- Modern ve responsive tasarım
- Sürükle-bırak fotoğraf yükleme
- İsteğe bağlı misafir adı
- Fotoğraf önizleme ve modal görüntüleme
- Toast bildirimleri

### 🔧 Teknik Özellikler
- React 18
- Firebase Firestore & Storage
- Tailwind CSS
- React Router
- Real-time updates

## 🚀 Kurulum

### Yerel Geliştirme

1. **Projeyi klonlayın:**
```bash
git clone https://github.com/kullaniciadi/foti-wedding-photos.git
cd foti-wedding-photos
```

2. **Bağımlılıkları yükleyin:**
```bash
npm install
```

3. **Uygulamayı başlatın:**
```bash
npm start
```

4. **Tarayıcıda açın:**
```
http://localhost:3000
```

### Canlı Demo

Projenin canlı versiyonunu görmek için: [GitHub Pages Demo](https://kullaniciadi.github.io/foti-wedding-photos)

## Kullanım

### 1. QR Kod Oluşturma
- Ana sayfada düğün adını girin
- "Oluştur" butonuna tıklayarak benzersiz ID oluşturun
- QR kodu indirin veya URL'yi kopyalayın

### 2. Misafir Fotoğraf Yükleme
- QR kodu okutun veya URL'yi ziyaret edin
- İsteğe bağlı olarak isminizi girin
- Fotoğrafları sürükleyin veya seçin
- "Fotoğrafları Gönder" butonuna tıklayın

### 3. Admin Paneli
- Admin URL'sini ziyaret edin: `/admin/{eventId}`
- Tüm yüklenen fotoğrafları görüntüleyin
- Tek tek veya toplu olarak indirin
- Gerçek zamanlı güncellemeler

## Firebase Konfigürasyonu

Proje Firebase kullanmaktadır. `src/firebase.js` dosyasında konfigürasyon bulunmaktadır.

## Proje Yapısı

```
src/
├── components/
│   ├── QRCodeGenerator.js    # QR kod oluşturucu
│   ├── PhotoUpload.js        # Fotoğraf yükleme sayfası
│   └── AdminPanel.js         # Admin paneli
├── firebase.js               # Firebase konfigürasyonu
├── App.js                    # Ana uygulama
└── index.js                  # Giriş noktası
```

## Lisans

MIT License

## 🤝 Katkıda Bulunma

1. Bu repository'yi fork edin
2. Yeni bir branch oluşturun (`git checkout -b feature/yeni-ozellik`)
3. Değişikliklerinizi commit edin (`git commit -am 'Yeni özellik eklendi'`)
4. Branch'inizi push edin (`git push origin feature/yeni-ozellik`)
5. Pull Request oluşturun

## 🐛 Hata Bildirimi

Herhangi bir hata veya öneri için [Issue](https://github.com/kullaniciadi/foti-wedding-photos/issues) açabilirsiniz.

## 📄 Lisans

Bu proje MIT lisansı altında lisanslanmıştır. Detaylar için [LICENSE](LICENSE) dosyasına bakın.

## 🙏 Teşekkürler

- [React](https://reactjs.org/)
- [Firebase](https://firebase.google.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Lucide React](https://lucide.dev/)
- [React Hot Toast](https://react-hot-toast.com/) 