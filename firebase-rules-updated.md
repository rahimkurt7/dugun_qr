# Güncellenmiş Firebase Kuralları

## Firestore Kuralları

Firebase Console > Firestore Database > Rules bölümüne şu kuralları ekleyin:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /photos/{document} {
      allow read, write: if true;
    }
    match /test/{document} {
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

## Test Adımları:

1. **Firebase Console'da kuralları güncelleyin**
2. **Uygulamayı yenileyin**
3. **Console'da şu mesajları kontrol edin:**
   - "AdminPanel: Fetching photos for eventId: [eventId]"
   - "AdminPanel: Query snapshot received, size: [number]"
   - "AdminPanel: Document data: [data]"

## Hata Ayıklama:

Eğer hala fotoğraflar görünmüyorsa:
1. **Console'da hata mesajları var mı?**
2. **EventId doğru mu?**
3. **Firestore'da veri var mı?**

Firebase Console > Firestore Database > Data sekmesinde `photos` koleksiyonunu kontrol edin. 