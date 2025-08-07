import React, { useState, useCallback, useRef } from 'react';
import { Camera, Upload, Users, Heart, Sparkles, X, Plus, MessageCircle, Mic, MicOff, Play, Pause, Square } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase';
import toast from 'react-hot-toast';

const PhotoUpload = () => {
  const [guestName, setGuestName] = useState('');
  const [guestNote, setGuestNote] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false);
  
  // Ses kaydı state'leri
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingIntervalRef = useRef(null);

  // Sabit event ID
  const eventId = 'dugun2024';

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    addFiles(files);
  };

  const addFiles = (files) => {
    // Resim, video ve ses dosyalarını kabul et
    const mediaFiles = files.filter(file => 
      file.type.startsWith('image/') || 
      file.type.startsWith('video/') || 
      file.type.startsWith('audio/')
    );
    
    if (mediaFiles.length !== files.length) {
      toast.error('Sadece resim, video ve ses dosyaları yüklenebilir!');
    }
    
    const totalFiles = selectedFiles.length + mediaFiles.length;
    if (totalFiles > 10) {
      toast.error(`En fazla 10 dosya seçebilirsiniz! (${selectedFiles.length} zaten seçili)`);
      return;
    }
    
    setSelectedFiles(prev => [...prev, ...mediaFiles]);
  };

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    addFiles(files);
  }, [selectedFiles]);

  // Ses kaydı başlat
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const audioUrl = URL.createObjectURL(audioBlob);
        setAudioBlob(audioBlob);
        setAudioUrl(audioUrl);
        
        // Stream'i kapat
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorderRef.current.start();
      setIsRecording(true);
      setIsPaused(false);
      setRecordingTime(0);
      
      // Kayıt süresini takip et
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
      
      toast.success('Ses kaydı başladı!');
    } catch (error) {
      console.error('Ses kaydı başlatılamadı:', error);
      toast.error('Mikrofon erişimi reddedildi veya desteklenmiyor!');
    }
  };

  // Ses kaydını durdur
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
      
      toast.success('Ses kaydı tamamlandı!');
    }
  };

  // Ses kaydını duraklat/devam ettir
  const togglePauseRecording = () => {
    if (mediaRecorderRef.current) {
      if (isPaused) {
        mediaRecorderRef.current.resume();
        setIsPaused(false);
        recordingIntervalRef.current = setInterval(() => {
          setRecordingTime(prev => prev + 1);
        }, 1000);
      } else {
        mediaRecorderRef.current.pause();
        setIsPaused(true);
        if (recordingIntervalRef.current) {
          clearInterval(recordingIntervalRef.current);
        }
      }
    }
  };

  // Kayıt süresini formatla
  const formatRecordingTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Ses kaydını temizle
  const clearRecording = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    setIsPlaying(false);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
  };

  // Ses kaydını dosya listesine ekle
  const addRecordingToFiles = () => {
    if (audioBlob) {
      const audioFile = new File([audioBlob], `ses_kaydi_${Date.now()}.wav`, {
        type: 'audio/wav'
      });
      
      const totalFiles = selectedFiles.length + 1;
      if (totalFiles > 10) {
        toast.error('En fazla 10 dosya seçebilirsiniz!');
        return;
      }
      
      setSelectedFiles(prev => [...prev, audioFile]);
      clearRecording();
      toast.success('Ses kaydı dosya listesine eklendi!');
    }
  };

  const uploadPhotos = async () => {
    if (!guestName.trim()) {
      toast.error('Lütfen adınızı girin!');
      return;
    }
    
    if (selectedFiles.length === 0) {
      toast.error('Lütfen en az bir dosya seçin!');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const uploadedMedia = [];
      const totalFiles = selectedFiles.length;

      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        const fileName = `${Date.now()}_${file.name}`;
        const storageRef = ref(storage, `photos/${eventId}/${fileName}`);
        
        await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(storageRef);
        
        uploadedMedia.push({
          name: file.name,
          url: downloadURL,
          size: file.size,
          type: file.type // Dosya tipini de kaydet
        });

        setUploadProgress(((i + 1) / totalFiles) * 100);
      }

      // Firestore'a kaydet
      await addDoc(collection(db, 'photos'), {
        eventId: eventId,
        guestName: guestName.trim(),
        guestNote: guestNote.trim(), // Misafir notunu ekle
        photos: uploadedMedia,
        uploadedAt: serverTimestamp()
      });

      toast.success('Dosyalar başarıyla yüklendi!');
      setGuestName('');
      setGuestNote('');
      setSelectedFiles([]);
      setUploadProgress(0);
      clearRecording();
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Dosya yükleme başarısız!');
    } finally {
      setUploading(false);
    }
  };

  const removeFile = (index) => {
    setSelectedFiles(selectedFiles.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const isVideo = (file) => {
    return file.type.startsWith('video/');
  };

  const isAudio = (file) => {
    return file.type.startsWith('audio/');
  };

  const getFileIcon = (file) => {
    if (isVideo(file)) return <Camera className="w-3 h-3" />;
    if (isAudio(file)) return <Mic className="w-3 h-3" />;
    return <Camera className="w-3 h-3" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-400 via-purple-500 to-indigo-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full">
        {/* Header with Couple Image */}
        <div className="text-center mb-8">
          <div className="relative mb-6">
            <div className="w-32 h-32 mx-auto rounded-full overflow-hidden border-4 border-pink-200 shadow-lg">
              <img 
                src="/anagorsel.jpg" 
                alt="Ali & Kübra" 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -top-2 -right-2">
              <Sparkles className="w-8 h-8 text-pink-500 animate-pulse" />
            </div>
          </div>
          
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Ali & Kübra</h1>
          <p className="text-pink-600 font-medium mb-2">Nişan Töreni</p>
          <div className="w-24 h-1 bg-gradient-to-r from-pink-400 to-purple-500 mx-auto rounded-full mb-4"></div>
          
          <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-2xl p-6 mb-6">
            <Heart className="w-10 h-10 text-pink-500 mx-auto mb-3" />
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">
              Nişanımıza Hoş Geldiniz! 💕
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              Çektiğiniz fotoğraf, video ve ses kayıtlarını buradan bize gönderebilirsiniz. 
              Bu özel anlarımızı sizinle paylaşmak için sabırsızlanıyoruz!
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Users className="w-4 h-4 inline mr-2 text-pink-500" />
              Adınız
            </label>
            <input
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Misafir adınızı girin"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors"
              disabled={uploading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <MessageCircle className="w-4 h-4 inline mr-2 text-pink-500" />
              Notunuz (İsteğe bağlı)
            </label>
            <textarea
              value={guestNote}
              onChange={(e) => setGuestNote(e.target.value)}
              placeholder="Bu özel anlar için bir not bırakabilirsiniz..."
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors resize-none"
              disabled={uploading}
            />
          </div>

          {/* Ses Kaydı Bölümü */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Mic className="w-4 h-4 inline mr-2 text-pink-500" />
              Ses Kaydı (İsteğe bağlı)
            </label>
            
            {!audioBlob ? (
              <div className="border-2 border-dashed border-pink-300 rounded-xl p-4 text-center bg-pink-50">
                {!isRecording ? (
                  <div>
                    <button
                      onClick={startRecording}
                      disabled={uploading}
                      className="w-16 h-16 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-3 hover:from-pink-500 hover:to-purple-600 transition-colors disabled:opacity-50"
                    >
                      <Mic className="w-8 h-8 text-white" />
                    </button>
                    <p className="text-sm text-gray-600">Ses kaydı yapmak için tıklayın</p>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-center gap-3 mb-3">
                      <button
                        onClick={togglePauseRecording}
                        className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center hover:bg-yellow-600 transition-colors"
                      >
                        {isPaused ? <Play className="w-6 h-6 text-white" /> : <Pause className="w-6 h-6 text-white" />}
                      </button>
                      <button
                        onClick={stopRecording}
                        className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                      >
                        <Square className="w-6 h-6 text-white" />
                      </button>
                    </div>
                    <div className="text-2xl font-mono text-pink-600 mb-2">
                      {formatRecordingTime(recordingTime)}
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                      <p className="text-sm text-gray-600">Kayıt yapılıyor...</p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="border-2 border-pink-300 rounded-xl p-4 bg-pink-50">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Mic className="w-5 h-5 text-pink-500" />
                    <span className="text-sm font-medium text-gray-700">Ses Kaydı</span>
                  </div>
                  <button
                    onClick={clearRecording}
                    className="text-red-500 hover:text-red-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <audio
                  src={audioUrl}
                  controls
                  className="w-full mb-3"
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                />
                <button
                  onClick={addRecordingToFiles}
                  className="w-full px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-lg hover:from-pink-600 hover:to-purple-700 transition-colors"
                >
                  Ses Kaydını Ekle
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Camera className="w-4 h-4 inline mr-2 text-pink-500" />
              Fotoğraf, Video ve Ses Dosyalarınız (En fazla 10 adet)
            </label>
            
            {/* Drag & Drop Area */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-300 ${
                isDragOver 
                  ? 'border-pink-500 bg-pink-100 scale-105' 
                  : 'border-pink-300 hover:border-pink-400 bg-pink-50'
              }`}
            >
              <input
                type="file"
                multiple
                accept="image/*,video/*,audio/*"
                onChange={handleFileSelect}
                className="hidden"
                id="file-upload"
                disabled={uploading}
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                <div className="w-16 h-16 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Upload className="w-8 h-8 text-white" />
                </div>
                <p className="text-gray-700 font-medium mb-2">
                  {isDragOver ? 'Dosyaları buraya bırakın' : 'Dosyaları seçmek için tıklayın'}
                </p>
                <p className="text-sm text-gray-500 mb-2">veya sürükle-bırak yapın</p>
                <p className="text-xs text-gray-400">Fotoğraf, video ve ses desteklenir • Maksimum 10 dosya</p>
              </label>
            </div>
          </div>

          {selectedFiles.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-gray-700 flex items-center gap-2">
                  <Heart className="w-4 h-4 text-pink-500" />
                  Seçilen Dosyalar ({selectedFiles.length}/10)
                </h3>
                <button
                  onClick={() => setSelectedFiles([])}
                  className="text-sm text-red-500 hover:text-red-700 transition-colors"
                >
                  Tümünü Temizle
                </button>
              </div>
              
              <div className="grid grid-cols-2 gap-3 max-h-48 overflow-y-auto">
                {selectedFiles.map((file, index) => (
                  <div key={index} className="relative group">
                    {isVideo(file) ? (
                      <div className="w-full h-24 bg-gray-200 rounded-lg border-2 border-pink-200 flex items-center justify-center">
                        <div className="text-center">
                          <Camera className="w-6 h-6 text-pink-500 mx-auto mb-1" />
                          <p className="text-xs text-gray-600">{file.name}</p>
                        </div>
                      </div>
                    ) : isAudio(file) ? (
                      <div className="w-full h-24 bg-gray-200 rounded-lg border-2 border-pink-200 flex items-center justify-center">
                        <div className="text-center">
                          <Mic className="w-6 h-6 text-pink-500 mx-auto mb-1" />
                          <p className="text-xs text-gray-600">{file.name}</p>
                        </div>
                      </div>
                    ) : (
                      <img
                        src={URL.createObjectURL(file)}
                        alt={file.name}
                        className="w-full h-24 object-cover rounded-lg border-2 border-pink-200"
                      />
                    )}
                    
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all rounded-lg flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => removeFile(index)}
                          className="p-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs shadow-lg"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    
                    <div className="absolute bottom-1 left-1 bg-black bg-opacity-50 text-white text-xs px-1 rounded flex items-center gap-1">
                      {getFileIcon(file)}
                      {formatFileSize(file.size)}
                    </div>
                  </div>
                ))}
                
                {selectedFiles.length < 10 && (
                  <div className="border-2 border-dashed border-pink-300 rounded-lg h-24 flex items-center justify-center bg-pink-50 hover:bg-pink-100 transition-colors">
                    <label htmlFor="file-upload" className="cursor-pointer text-center">
                      <Plus className="w-6 h-6 text-pink-400 mx-auto mb-1" />
                      <p className="text-xs text-pink-600">Daha Fazla</p>
                    </label>
                  </div>
                )}
              </div>
            </div>
          )}

          {uploading && (
            <div className="space-y-3">
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-pink-400 to-purple-500 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600 text-center">
                Dosyalarınız yükleniyor... %{Math.round(uploadProgress)}
              </p>
            </div>
          )}

          <button
            onClick={uploadPhotos}
            disabled={uploading || !guestName.trim() || selectedFiles.length === 0}
            className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-xl hover:from-pink-600 hover:to-purple-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            <Heart className="w-5 h-5" />
            {uploading ? 'Yükleniyor...' : 'Dosyaları Gönder'}
          </button>

          <div className="text-center">
            <p className="text-xs text-gray-500">
              💝 Teşekkürler, bu özel anlarımızı bizimle paylaştığınız için!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhotoUpload; 