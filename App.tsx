
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ble } from './services/bleService';
import { DeviceData, LocationData, STATUS_MAP } from './types';
import { INITIAL_CONFIG } from './constants';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const HeartIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
);

const WatchIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 2h6M9 22h6" />
  </svg>
);

const App: React.FC = () => {
  const [status, setStatus] = useState<DeviceData>({ status: 'GUVENLI', gForce: 0, bpm: 0, timestamp: Date.now() });
  const [history, setHistory] = useState<DeviceData[]>([]);
  const [location, setLocation] = useState<LocationData>({ latitude: null, longitude: null, accuracy: null });
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [thresholds, setThresholds] = useState(INITIAL_CONFIG);

  const historyLimit = 40;

  const handleData = useCallback((raw: string) => {
    // Format: "DURUM,GFORCE,BPM"
    const [st, g, b] = raw.split(',');
    const newData: DeviceData = {
      status: st.trim(),
      gForce: parseFloat(g) || 0,
      bpm: parseInt(b) || 0,
      timestamp: Date.now()
    };
    setStatus(newData);
    setHistory(prev => [...prev.slice(-(historyLimit - 1)), newData]);
  }, []);

  const handleConnect = async () => {
    setLoading(true);
    try {
      await ble.connect(handleData, () => setConnected(false));
      setConnected(true);
    } catch (e) {
      alert("Bağlantı başarısız: " + (e as any).message);
    } finally {
      setLoading(false);
    }
  };

  const syncConfig = async () => {
    try {
      await ble.sendConfig(thresholds.lowerLimit, thresholds.upperLimit);
      alert("Hassasiyet ayarları güncellendi.");
    } catch (e) {
      alert("Güncelleme başarısız.");
    }
  };

  useEffect(() => {
    if (navigator.geolocation) {
      const id = navigator.geolocation.watchPosition(
        (p) => setLocation({ latitude: p.coords.latitude, longitude: p.coords.longitude, accuracy: p.coords.accuracy }),
        null,
        { enableHighAccuracy: true }
      );
      return () => navigator.geolocation.clearWatch(id);
    }
  }, []);

  const isEmergency = status.status === "YARDIM CAGRISI!" || status.status === "DUSME TESPIT!";
  const statusInfo = STATUS_MAP[status.status] || { label: "BAĞLANTI YOK", color: "text-slate-400", bgColor: "bg-slate-100" };

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isEmergency ? 'emergency-bg' : 'bg-slate-50'}`}>
      
      {/* Header */}
      <nav className="bg-white/80 backdrop-blur-md border-b sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${isEmergency ? 'bg-rose-500 text-white' : 'bg-blue-600 text-white'}`}>
              <WatchIcon />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Akıllı Saat <span className="text-blue-600">Takip</span></h1>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Profesyonel Güvenlik</p>
            </div>
          </div>
          
          <button 
            onClick={connected ? () => ble.disconnect() : handleConnect}
            className={`px-6 py-2.5 rounded-xl font-bold transition-all shadow-sm active:scale-95 ${
              connected ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {loading ? 'Bağlanıyor...' : (connected ? 'Bağlantıyı Kes' : 'Saate Bağlan')}
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto p-6 space-y-6">
        
        {/* Durum Paneli */}
        <section className={`p-8 rounded-[2.5rem] shadow-xl border-4 transition-all duration-700 ${statusInfo.bgColor} ${isEmergency ? 'border-rose-400 scale-[1.02]' : 'border-white'}`}>
          <div className="text-center space-y-2">
            <p className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em]">SİSTEM DURUMU</p>
            <h2 className={`text-4xl md:text-6xl font-black ${statusInfo.color} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
              {statusInfo.label}
            </h2>
          </div>
        </section>

        {/* Metrik Kartları */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">ANLIK NABIZ</p>
              <div className="flex items-baseline gap-1">
                <span className="text-5xl font-black text-slate-800">{status.bpm}</span>
                <span className="text-slate-400 font-bold">BPM</span>
              </div>
            </div>
            <div className={`p-4 rounded-2xl ${status.bpm > 0 ? 'bg-rose-50 text-rose-500 animate-pulse' : 'bg-slate-50 text-slate-300'}`}>
              <HeartIcon />
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">G-KUVVETİ</p>
              <div className="flex items-baseline gap-1">
                <span className="text-5xl font-black text-slate-800">{status.gForce.toFixed(2)}</span>
                <span className="text-slate-400 font-bold">G</span>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-blue-50 text-blue-500">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
            </div>
          </div>
        </div>

        {/* Grafik Bölümü */}
        <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 h-80">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
              Nabız Geçmişi
            </h3>
            <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Canlı Akış</span>
          </div>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="timestamp" hide />
              <YAxis domain={[40, 180]} stroke="#cbd5e1" fontSize={12} />
              <Tooltip 
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
              />
              <Line type="monotone" dataKey="bpm" stroke="#2563eb" strokeWidth={4} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Konum ve Ayarlar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Konum Kartı */}
          <div className="lg:col-span-2 bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 space-y-6">
            <h3 className="font-bold text-slate-800 flex items-center gap-2 underline decoration-blue-200 decoration-4 underline-offset-4">
              Konum Bilgisi (GPS)
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-2xl">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Enlem</p>
                <p className="text-lg font-bold text-slate-700 font-mono">{location.latitude?.toFixed(6) || '---'}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Boylam</p>
                <p className="text-lg font-bold text-slate-700 font-mono">{location.longitude?.toFixed(6) || '---'}</p>
              </div>
            </div>
            {location.latitude && (
              <a 
                href={`https://www.google.com/maps?q=${location.latitude},${location.longitude}`}
                target="_blank"
                className="block w-full py-4 bg-emerald-500 text-white text-center rounded-2xl font-bold hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-100"
              >
                Haritada Görüntüle
              </a>
            )}
          </div>

          {/* Ayarlar Kartı */}
          <div className="bg-slate-900 p-8 rounded-[2rem] shadow-xl text-white space-y-6">
            <h3 className="font-bold text-blue-400 tracking-wide uppercase text-xs">Düşme Hassasiyeti</h3>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase">
                  <span>Serbest Düşme</span>
                  <span className="text-blue-400">{thresholds.lowerLimit} G</span>
                </div>
                <input 
                  type="range" min="1" max="10" step="0.1" 
                  value={thresholds.lowerLimit}
                  onChange={(e) => setThresholds({...thresholds, lowerLimit: parseFloat(e.target.value)})}
                  className="w-full accent-blue-500 bg-slate-800 rounded-lg h-2 appearance-none"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase">
                  <span>Darbe Şiddeti</span>
                  <span className="text-rose-400">{thresholds.upperLimit} G</span>
                </div>
                <input 
                  type="range" min="15" max="50" step="1" 
                  value={thresholds.upperLimit}
                  onChange={(e) => setThresholds({...thresholds, upperLimit: parseFloat(e.target.value)})}
                  className="w-full accent-rose-500 bg-slate-800 rounded-lg h-2 appearance-none"
                />
              </div>

              <button 
                onClick={syncConfig}
                disabled={!connected}
                className={`w-full py-4 rounded-2xl font-black text-sm transition-all shadow-lg ${
                  connected ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-900/40' : 'bg-slate-800 text-slate-600 cursor-not-allowed'
                }`}
              >
                AYARLARI GÖNDER
              </button>
            </div>
          </div>

        </div>
      </main>

      <footer className="p-12 text-center text-slate-300 text-xs font-bold uppercase tracking-[0.3em]">
        Akıllı Saat v2.0 • Güvenlik Teknolojileri
      </footer>
    </div>
  );
};

export default App;
