import React, { useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { Camera, Upload, User, Send } from 'lucide-react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { storage, db } from '../firebase';
import toast from 'react-hot-toast';

const PhotoUpload = () => {
  const { eventId } = useParams();
  const [guestName, setGuestName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadedPhotos, setUploadedPhotos] = useState([]);

  const onDrop = useCallback((acceptedFiles) => {
    setUploadedPhotos(acceptedFiles);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif']
    },
    multiple: true
  });

  const handleUpload = async () => {
    if (uploadedPhotos.length === 0) {
      toast.error('Lütfen en az bir fotoğraf seçin');
      return;
    }

    setUploading(true);
    const uploadPromises = uploadedPhotos.map(async (file) => {
      try {
        const storageRef = ref(storage, `events/${eventId}/${Date.now()}_${file.name}`);
        const snapshot = await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(snapshot.ref);
        
        return {
          url: downloadURL,
          name: file.name,
          size: file.size,
          timestamp: serverTimestamp()
        };
      } catch (error) {
        console.error('Upload error:', error);
        throw error;
      }
    });

    try {
      const uploadedFiles = await Promise.all(uploadPromises);
      
      // Firestore'a kaydet
      const photoData = {
        eventId,
        guestName: guestName || 'Anonim',
        photos: uploadedFiles,
        uploadedAt: serverTimestamp()
      };

      await addDoc(collection(db, 'photos'), photoData);
      
      toast.success(`${uploadedPhotos.length} fotoğraf başarıyla yüklendi!`);
      setUploadedPhotos([]);
      setGuestName('');
    } catch (error) {
      console.error('Upload failed:', error);
      toast.error('Fotoğraf yükleme başarısız oldu');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <Camera className="w-16 h-16 text-purple-600 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Fotoğraf Yükle</h1>
          <p className="text-gray-600">Düğün anılarınızı paylaşın</p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="w-4 h-4 inline mr-2" />
              İsminiz (İsteğe bağlı)
            </label>
            <input
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Misafir adı"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Upload className="w-4 h-4 inline mr-2" />
              Fotoğraflarınızı Seçin
            </label>
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                isDragActive
                  ? 'border-purple-500 bg-purple-50'
                  : 'border-gray-300 hover:border-purple-400'
              }`}
            >
              <input {...getInputProps()} />
              <Camera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              {isDragActive ? (
                <p className="text-purple-600">Fotoğrafları buraya bırakın...</p>
              ) : (
                <div>
                  <p className="text-gray-600 mb-2">
                    Fotoğrafları sürükleyin veya tıklayarak seçin
                  </p>
                  <p className="text-sm text-gray-500">
                    JPEG, PNG, GIF dosyaları kabul edilir
                  </p>
                </div>
              )}
            </div>
          </div>

          {uploadedPhotos.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">
                Seçilen Fotoğraflar ({uploadedPhotos.length})
              </h3>
              <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                {uploadedPhotos.map((file, index) => (
                  <div key={index} className="relative">
                    <img
                      src={URL.createObjectURL(file)}
                      alt={file.name}
                      className="w-full h-20 object-cover rounded-lg"
                    />
                    <div className="absolute top-1 right-1 bg-black bg-opacity-50 text-white text-xs px-1 rounded">
                      {Math.round(file.size / 1024)}KB
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={uploading || uploadedPhotos.length === 0}
            className={`w-full py-3 px-4 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
              uploading || uploadedPhotos.length === 0
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-purple-600 text-white hover:bg-purple-700'
            }`}
          >
            {uploading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Yükleniyor...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Fotoğrafları Gönder
              </>
            )}
          </button>

          <div className="text-center">
            <p className="text-sm text-gray-500">
              Fotoğraflarınız düğün sahipleri ile paylaşılacaktır
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhotoUpload; 