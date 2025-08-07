import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { Download, Eye, Users, Calendar, Image as ImageIcon, Video, Play, MessageCircle, Mic, Lock, Unlock } from 'lucide-react';
import { db } from '../firebase';
import toast from 'react-hot-toast';

const AdminPanel = () => {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [showPasswordForm, setShowPasswordForm] = useState(true);

  // Sabit event ID
  const eventId = 'dugun2024';
  
  // Admin şifresi (gerçek uygulamada bu daha güvenli olmalı)
  const ADMIN_PASSWORD = 'alikubra2025';

  useEffect(() => {
    // Sayfa yüklendiğinde şifre kontrolü yap
    const savedAuth = localStorage.getItem('adminAuthenticated');
    if (savedAuth === 'true') {
      setIsAuthenticated(true);
      setShowPasswordForm(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;

    console.log('AdminPanel: Fetching photos for eventId:', eventId);
    
    // Önce tüm verileri çekelim (debug için)
    const allPhotosQuery = query(collection(db, 'photos'));
    const allPhotosUnsubscribe = onSnapshot(allPhotosQuery, (querySnapshot) => {
      console.log('AdminPanel: All photos in database:', querySnapshot.size);
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        console.log('AdminPanel: All document:', { id: doc.id, eventId: data.eventId, guestName: data.guestName });
      });
    });

    // Sonra filtrelenmiş sorguyu çalıştıralım (orderBy olmadan)
    const q = query(
      collection(db, 'photos'),
      where('eventId', '==', eventId)
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      console.log('AdminPanel: Filtered query snapshot received, size:', querySnapshot.size);
      const photosData = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        console.log('AdminPanel: Filtered document data:', data);
        photosData.push({
          id: doc.id,
          ...data
        });
      });
      console.log('AdminPanel: Processed photos data:', photosData);
      setPhotos(photosData);
      setLoading(false);
    }, (error) => {
      console.error('AdminPanel: Error fetching photos:', error);
      setLoading(false);
    });

    return () => {
      unsubscribe();
      allPhotosUnsubscribe();
    };
  }, [isAuthenticated]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      setShowPasswordForm(false);
      localStorage.setItem('adminAuthenticated', 'true');
      toast.success('Giriş başarılı!');
    } else {
      toast.error('Yanlış şifre!');
      setPassword('');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setShowPasswordForm(true);
    localStorage.removeItem('adminAuthenticated');
    toast.success('Çıkış yapıldı!');
  };

  const downloadSingleFile = async (url, filename) => {
    try {
      console.log('Opening file in new tab:', filename, 'from URL:', url);
      
      // CORS sorununu çözmek için yeni sekmede aç
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      
      // Link'i gizli olarak ekle ve tıkla
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Dosya yeni sekmede açıldı! Sağ tıklayıp "Farklı Kaydet" seçeneğini kullanabilirsiniz.');
      console.log('File opened in new tab successfully');
    } catch (error) {
      console.error('Download error:', error);
      toast.error(`Dosya açılamadı: ${error.message}`);
    }
  };

  const downloadAllFiles = async () => {
    try {
      console.log('Starting bulk download for', photos.length, 'photo groups');
      
      let totalFiles = 0;
      
      // Toplam dosya sayısını hesapla
      photos.forEach(photoGroup => {
        totalFiles += photoGroup.photos.length;
      });
      
      if (totalFiles === 0) {
        toast.error('İndirilecek dosya bulunamadı');
        return;
      }
      
      // CORS sorunu nedeniyle ZIP indirme yerine tüm dosyaları yeni sekmede aç
      toast.success(`${totalFiles} dosya için linkler hazırlanıyor...`);
      
      // Her dosya için ayrı link oluştur
      const downloadLinks = [];
      
      for (const photoGroup of photos) {
        for (const media of photoGroup.photos) {
          const filename = `${photoGroup.guestName}_${media.name}`;
          downloadLinks.push({
            url: media.url,
            filename: filename,
            guestName: photoGroup.guestName
          });
        }
      }
      
      // Tüm linkleri yeni sekmede aç
      downloadLinks.forEach((link, index) => {
        setTimeout(() => {
          const a = document.createElement('a');
          a.href = link.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.style.display = 'none';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }, index * 500); // Her 500ms'de bir dosya aç
      });
      
      toast.success(`${totalFiles} dosya yeni sekmelerde açılıyor! Her dosyayı manuel olarak indirebilirsiniz.`);
      console.log('Bulk download links opened successfully');
      
    } catch (error) {
      console.error('Failed to prepare bulk download:', error);
      toast.error(`Toplu indirme hatası: ${error.message}`);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Bilinmiyor';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleString('tr-TR');
  };

  const isVideo = (media) => {
    return media.type && media.type.startsWith('video/');
  };

  const isAudio = (media) => {
    return media.type && media.type.startsWith('audio/');
  };

  const getMediaIcon = (media) => {
    if (isVideo(media)) return <Video className="w-4 h-4" />;
    if (isAudio(media)) return <Mic className="w-4 h-4" />;
    return <ImageIcon className="w-4 h-4" />;
  };

  // Şifre formu
  if (showPasswordForm) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full">
          <div className="text-center mb-8">
            <div className="relative mb-6">
              <div className="w-24 h-24 mx-auto rounded-full overflow-hidden border-4 border-purple-200 shadow-lg">
                <img 
                  src="/anagorsel.jpg" 
                  alt="Ali & Kübra" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -top-2 -right-2">
                <Lock className="w-6 h-6 text-purple-500" />
              </div>
            </div>
            
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Admin Paneli</h1>
            <p className="text-purple-600 font-medium mb-2">Giriş Gerekli</p>
            <div className="w-20 h-1 bg-gradient-to-r from-purple-400 to-blue-500 mx-auto rounded-full mb-4"></div>
            
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-2xl p-6">
              <Lock className="w-12 h-12 text-purple-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-800 mb-2">
                Şifre ile Giriş Yapın
              </h2>
              <p className="text-gray-600 text-sm">
                Bu sayfaya erişmek için admin şifresini girmeniz gerekiyor.
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Lock className="w-4 h-4 inline mr-2 text-purple-500" />
                Admin Şifresi
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Şifrenizi girin"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-purple-500 to-blue-600 text-white rounded-xl hover:from-purple-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <Unlock className="w-5 h-5" />
              Giriş Yap
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-xs text-gray-500">
              💝 Ali & Kübra Nişan Töreni Admin Paneli
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-2xl p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Fotoğraflar yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-600 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Admin Paneli</h1>
              <p className="text-gray-600">Etkinlik ID: {eventId}</p>
              <p className="text-sm text-gray-500">Debug: {photos.length} paylaşım bulundu</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{photos.length}</div>
                <div className="text-sm text-gray-600">Misafir</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {photos.reduce((total, photo) => total + photo.photos.length, 0)}
                </div>
                <div className="text-sm text-gray-600">Medya</div>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center gap-2"
              >
                <Lock className="w-4 h-4" />
                Çıkış
              </button>
            </div>
          </div>

          {photos.length > 0 && (
            <button
              onClick={downloadAllFiles}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              Tüm Dosyaları Yeni Sekmede Aç
            </button>
          )}
        </div>

        {photos.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-2xl p-8 text-center">
            <ImageIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Henüz Medya Yok</h2>
            <p className="text-gray-600">Misafirler medya yüklediğinde burada görünecek</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {photos.map((photoGroup) => (
              <div key={photoGroup.id} className="bg-white rounded-2xl shadow-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-purple-600" />
                    <div>
                      <h3 className="font-semibold text-gray-800">{photoGroup.guestName}</h3>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {formatDate(photoGroup.uploadedAt)}
                        </span>
                        <span>{photoGroup.photos.length} medya</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Misafir Notu */}
                {photoGroup.guestNote && (
                  <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border-l-4 border-blue-400">
                    <div className="flex items-start gap-2">
                      <MessageCircle className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-blue-800 mb-1">Misafir Notu:</p>
                        <p className="text-sm text-gray-700 leading-relaxed">{photoGroup.guestNote}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {photoGroup.photos.map((media, index) => (
                    <div key={index} className="relative group">
                      {isVideo(media) ? (
                        <div className="w-full h-40 bg-gray-200 rounded-xl border-2 border-purple-100 flex items-center justify-center cursor-pointer transition-transform group-hover:scale-105"
                             onClick={() => {
                               setSelectedMedia(media);
                               setShowModal(true);
                             }}>
                          <div className="text-center">
                            <Video className="w-10 h-10 text-purple-500 mx-auto mb-2" />
                            <p className="text-xs text-gray-600">{media.name}</p>
                          </div>
                        </div>
                      ) : isAudio(media) ? (
                        <div className="w-full h-40 bg-gray-200 rounded-xl border-2 border-purple-100 flex items-center justify-center cursor-pointer transition-transform group-hover:scale-105"
                             onClick={() => {
                               setSelectedMedia(media);
                               setShowModal(true);
                             }}>
                          <div className="text-center">
                            <Mic className="w-10 h-10 text-purple-500 mx-auto mb-2" />
                            <p className="text-xs text-gray-600">{media.name}</p>
                          </div>
                        </div>
                      ) : (
                        <img
                          src={media.url}
                          alt={media.name}
                          className="w-full h-40 object-cover rounded-xl cursor-pointer transition-transform group-hover:scale-105 border-2 border-purple-100"
                          onClick={() => {
                            setSelectedMedia(media);
                            setShowModal(true);
                          }}
                        />
                      )}
                      
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all rounded-xl flex items-center justify-center">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              downloadSingleFile(media.url, `${photoGroup.guestName}_${media.name}`);
                            }}
                            className="p-2 bg-white rounded-full shadow-lg hover:bg-gray-100 transition-colors"
                            title="İndir"
                          >
                            <Download className="w-4 h-4 text-gray-700" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedMedia(media);
                              setShowModal(true);
                            }}
                            className="p-2 bg-white rounded-full shadow-lg hover:bg-gray-100 transition-colors"
                            title={isVideo(media) ? "Oynat" : isAudio(media) ? "Dinle" : "Büyüt"}
                          >
                            {isVideo(media) ? <Play className="w-4 h-4 text-gray-700" /> : isAudio(media) ? <Play className="w-4 h-4 text-gray-700" /> : <Eye className="w-4 h-4 text-gray-700" />}
                          </button>
                        </div>
                      </div>
                      
                      <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded flex items-center gap-1">
                        {getMediaIcon(media)}
                        {Math.round(media.size / 1024)}KB
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Media Preview Modal */}
      {showModal && selectedMedia && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-5xl max-h-[90vh] overflow-hidden">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-semibold text-gray-800">
                {isVideo(selectedMedia) ? 'Video Önizleme' : isAudio(selectedMedia) ? 'Ses Önizleme' : 'Fotoğraf Önizleme'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <div className="p-4">
              {isVideo(selectedMedia) ? (
                <video
                  src={selectedMedia.url}
                  controls
                  className="w-full h-auto max-h-[70vh] object-contain"
                >
                  Tarayıcınız video oynatmayı desteklemiyor.
                </video>
              ) : isAudio(selectedMedia) ? (
                <div className="text-center py-8">
                  <Mic className="w-16 h-16 text-purple-500 mx-auto mb-4" />
                  <audio
                    src={selectedMedia.url}
                    controls
                    className="w-full max-w-md mx-auto"
                  >
                    Tarayıcınız ses oynatmayı desteklemiyor.
                  </audio>
                  <p className="text-sm text-gray-600 mt-2">{selectedMedia.name}</p>
                </div>
              ) : (
                <img
                  src={selectedMedia.url}
                  alt={selectedMedia.name}
                  className="w-full h-auto max-h-[70vh] object-contain"
                />
              )}
            </div>
            <div className="p-4 border-t flex justify-between items-center">
              <div className="text-sm text-gray-600">
                {selectedMedia.name} • {Math.round(selectedMedia.size / 1024)}KB
              </div>
              <button
                onClick={() => downloadSingleFile(selectedMedia.url, selectedMedia.name)}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                İndir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel; 