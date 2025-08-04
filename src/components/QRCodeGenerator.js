import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Camera, Download, Share2 } from 'lucide-react';
import toast from 'react-hot-toast';

const QRCodeGenerator = () => {
  const [eventName, setEventName] = useState('');
  const [eventId, setEventId] = useState('');

  const generateEventId = () => {
    const id = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    setEventId(id);
  };

  const uploadUrl = `${window.location.origin}/upload/${eventId}`;
  const adminUrl = `${window.location.origin}/admin/${eventId}`;

  const downloadQR = () => {
    const svg = document.querySelector('#qr-code svg');
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `qr-${eventName || eventId}.png`;
        link.href = url;
        link.click();
      });
    };
    
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('URL kopyalandı!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <Camera className="w-16 h-16 text-purple-600 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Foti</h1>
          <p className="text-gray-600">Düğün Fotoğraf Paylaşım Sistemi</p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Düğün Adı
            </label>
            <input
              type="text"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              placeholder="Örn: Ahmet & Ayşe Düğünü"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Etkinlik ID
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
                placeholder="Otomatik oluşturulacak"
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
              <button
                onClick={generateEventId}
                className="px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                Oluştur
              </button>
            </div>
          </div>

          {eventId && (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-6 text-center">
                <div id="qr-code" className="flex justify-center mb-4">
                  <QRCodeSVG value={uploadUrl} size={200} />
                </div>
                <p className="text-sm text-gray-600 mb-2">Misafirler bu QR kodu okutarak fotoğraf yükleyebilir</p>
                <div className="flex gap-2 justify-center">
                  <button
                    onClick={downloadQR}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    İndir
                  </button>
                  <button
                    onClick={() => copyToClipboard(uploadUrl)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Share2 className="w-4 h-4" />
                    Kopyala
                  </button>
                </div>
              </div>

              <div className="bg-blue-50 rounded-lg p-4">
                <h3 className="font-semibold text-blue-800 mb-2">Admin Paneli</h3>
                <p className="text-sm text-blue-600 mb-2">Yüklenen fotoğrafları görüntülemek için:</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={adminUrl}
                    readOnly
                    className="flex-1 px-3 py-2 text-sm border border-blue-200 rounded bg-white"
                  />
                  <button
                    onClick={() => copyToClipboard(adminUrl)}
                    className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm"
                  >
                    Kopyala
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QRCodeGenerator; 