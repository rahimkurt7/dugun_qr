import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, Download, Sparkles, Heart, Camera, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const QRCodeGenerator = () => {
  const [copied, setCopied] = useState(false);

  // Sabit event ID ve isim
  const eventId = 'dugun2024';
  const eventName = 'Ali & Kübra Nişan Töreni';
  
  // URL'ler
  const uploadUrl = `${window.location.origin}/upload`;
  const adminUrl = `${window.location.origin}/admin`;

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('Link kopyalandı!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Kopyalama başarısız!');
    }
  };

  const downloadQRCode = () => {
    const svg = document.querySelector('#qr-code svg');
    if (svg) {
      const svgData = new XMLSerializer().serializeToString(svg);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        
        const pngFile = canvas.toDataURL('image/png');
        const downloadLink = document.createElement('a');
        downloadLink.download = 'ali-kubra-qr-kodu.png';
        downloadLink.href = pngFile;
        downloadLink.click();
      };
      
      img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-400 via-purple-500 to-indigo-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-2xl w-full">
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
              Misafirlerimiz için QR Kod
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              Bu QR kodu misafirlerinizle paylaşın. Telefonlarıyla tarayarak fotoğraf, video ve ses kayıtlarını gönderebilirler.
            </p>
          </div>
        </div>

        {/* QR Code */}
        <div className="text-center mb-6">
          <div id="qr-code" className="inline-block p-4 bg-white rounded-2xl shadow-lg">
            <QRCodeSVG
              value={uploadUrl}
              size={200}
              level="H"
              includeMargin={true}
              className="mx-auto"
            />
          </div>
        </div>

        {/* Links */}
        <div className="space-y-4 mb-6">
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl">
            <div className="flex items-center gap-3">
              <Camera className="w-5 h-5 text-blue-500" />
              <div>
                <p className="font-medium text-gray-800">Misafir Yükleme Sayfası</p>
                <p className="text-sm text-gray-600">{uploadUrl}</p>
              </div>
            </div>
            <button
              onClick={() => copyToClipboard(uploadUrl)}
              className="p-2 text-blue-500 hover:text-blue-700 transition-colors"
              title="Kopyala"
            >
              <Copy className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl">
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-green-500" />
              <div>
                <p className="font-medium text-gray-800">Admin Paneli</p>
                <p className="text-sm text-gray-600">{adminUrl}</p>
              </div>
            </div>
            <Link
              to="/admin"
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm"
            >
              Aç
            </Link>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={downloadQRCode}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-xl hover:from-pink-600 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            <Download className="w-5 h-5" />
            QR Kodu İndir
          </button>
          
          <button
            onClick={() => copyToClipboard(uploadUrl)}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            <Copy className="w-5 h-5" />
            {copied ? 'Kopyalandı!' : 'Linki Kopyala'}
          </button>
        </div>

        {/* Event Info */}
        <div className="mt-6 p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl">
          <div className="text-center">
            <h3 className="font-semibold text-gray-800 mb-2">Etkinlik Bilgileri</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Etkinlik ID:</p>
                <p className="font-mono text-gray-800">{eventId}</p>
              </div>
              <div>
                <p className="text-gray-600">Etkinlik Adı:</p>
                <p className="font-medium text-gray-800">{eventName}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRCodeGenerator; 