# Firebase Kuralları

## Firestore Kuralları

Firebase Console > Firestore Database > Rules bölümüne şu kuralları ekleyin:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /photos/{document} {
      allow read, write: if true;
    }
  }
}
```

## Storage Kuralları

Firebase Console > Storage > Rules bölümüne şu kuralları ekleyin:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if true;
    }
  }
}
```

## Firebase Console Adımları:

1. https://console.firebase.google.com adresine gidin
2. "puzzle-f127c" projesini seçin
3. Sol menüden "Firestore Database" seçin
4. "Rules" sekmesine tıklayın
5. Yukarıdaki Firestore kurallarını yapıştırın
6. "Publish" butonuna tıklayın
7. Sol menüden "Storage" seçin
8. "Rules" sekmesine tıklayın
9. Yukarıdaki Storage kurallarını yapıştırın
10. "Publish" butonuna tıklayın

Bu kurallar geliştirme için güvenlidir. Prodüksiyon için daha sıkı kurallar kullanmanız önerilir. 