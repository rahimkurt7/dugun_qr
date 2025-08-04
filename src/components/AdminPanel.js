import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { Download, Eye, Users, Calendar, Image as ImageIcon } from 'lucide-react';
import { db } from '../firebase';
import toast from 'react-hot-toast';
import JSZip from 'jszip';

const AdminPanel = () => {
  const { eventId } = useParams();
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const q = query(
      collection(db, 'photos'),
      where('eventId', '==', eventId),
      orderBy('uploadedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const photosData = [];
      querySnapshot.forEach((doc) => {
        photosData.push({
          id: doc.id,
          ...doc.data()
        });
      });
      setPhotos(photosData);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching photos:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [eventId]);

  const downloadImage = async (url, filename) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      toast.success('Fotoğraf indirildi!');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('İndirme başarısız oldu');
    }
  };

  const downloadAllPhotos = async () => {
    const zip = new JSZip();
    let downloadCount = 0;

    for (const photoGroup of photos) {
      for (const photo of photoGroup.photos) {
        try {
          const response = await fetch(photo.url);
          const blob = await response.blob();
          const filename = `${photoGroup.guestName}_${photo.name}`;
          zip.file(filename, blob);
          downloadCount++;
        } catch (error) {
          console.error('Error downloading photo:', error);
        }
      }
    }

    if (downloadCount > 0) {
      const content = await zip.generateAsync({ type: 'blob' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(content);
      link.download = `düğün_fotoğrafları_${eventId}.zip`;
      link.click();
      toast.success(`${downloadCount} fotoğraf ZIP dosyası olarak indirildi!`);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Bilinmiyor';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleString('tr-TR');
  };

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
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Admin Paneli</h1>
              <p className="text-gray-600">Etkinlik ID: {eventId}</p>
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
                <div className="text-sm text-gray-600">Fotoğraf</div>
              </div>
            </div>
          </div>

          {photos.length > 0 && (
            <button
              onClick={downloadAllPhotos}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              Tüm Fotoğrafları İndir (ZIP)
            </button>
          )}
        </div>

        {photos.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-2xl p-8 text-center">
            <ImageIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Henüz Fotoğraf Yok</h2>
            <p className="text-gray-600">Misafirler fotoğraf yüklediğinde burada görünecek</p>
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
                        <span>{photoGroup.photos.length} fotoğraf</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {photoGroup.photos.map((photo, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={photo.url}
                        alt={photo.name}
                        className="w-full h-32 object-cover rounded-lg cursor-pointer transition-transform group-hover:scale-105"
                        onClick={() => {
                          setSelectedPhoto(photo);
                          setShowModal(true);
                        }}
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all rounded-lg flex items-center justify-center">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              downloadImage(photo.url, `${photoGroup.guestName}_${photo.name}`);
                            }}
                            className="p-2 bg-white rounded-full shadow-lg hover:bg-gray-100 transition-colors"
                          >
                            <Download className="w-4 h-4 text-gray-700" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedPhoto(photo);
                              setShowModal(true);
                            }}
                            className="p-2 bg-white rounded-full shadow-lg hover:bg-gray-100 transition-colors"
                          >
                            <Eye className="w-4 h-4 text-gray-700" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && selectedPhoto && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-semibold text-gray-800">Fotoğraf Önizleme</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <div className="p-4">
              <img
                src={selectedPhoto.url}
                alt={selectedPhoto.name}
                className="w-full h-auto max-h-[70vh] object-contain"
              />
            </div>
            <div className="p-4 border-t flex justify-between items-center">
              <div className="text-sm text-gray-600">
                {selectedPhoto.name} • {Math.round(selectedPhoto.size / 1024)}KB
              </div>
              <button
                onClick={() => downloadImage(selectedPhoto.url, selectedPhoto.name)}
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