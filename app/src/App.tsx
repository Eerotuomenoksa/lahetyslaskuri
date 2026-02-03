import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Upload, Clock, Calendar, Type, Palette, Play, RotateCcw, Music, Info, Volume2, VolumeX } from 'lucide-react';

const backgroundMusicTracks = [
  { id: 'ambient', name: 'Ambient Rauha', description: 'Rauhallinen ambient-musiikki' },
  { id: 'piano', name: 'Piano Klassikko', description: 'Pehmeää pianomusiikkia' },
  { id: 'nature', name: 'Luontoäänet', description: 'Metsän ja veden ääniä' },
  { id: 'meditation', name: 'Meditointi', description: 'Syvärentouttava meditaatiomusiikki' },
  { id: 'lofi', name: 'Lo-Fi Chill', description: 'Rentouttava lo-fi musiikki' },
];

function App() {
  const [targetDate, setTargetDate] = useState<string>('');
  const [targetTime, setTargetTime] = useState<string>('');
  const [eventTitle, setEventTitle] = useState<string>('');
  const [eventInfo, setEventInfo] = useState<string>('');
  const [eventImage, setEventImage] = useState<string | null>(null);
  const [showSeconds, setShowSeconds] = useState<boolean>(false);
  const [backgroundColor, setBackgroundColor] = useState<string>('#f8f9fa');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number } | null>(null);
  const [isExpired, setIsExpired] = useState<boolean>(false);
  const [selectedMusic, setSelectedMusic] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const colors = [
    { name: 'Valkoinen', value: '#ffffff' },
    { name: 'Vaaleanharmaa', value: '#f8f9fa' },
    { name: 'Hiekka', value: '#f5f0e8' },
    { name: 'Vaaleansininen', value: '#e8f4f8' },
    { name: 'Vaaleanvihreä', value: '#f0f5e8' },
    { name: 'Vaaleanpunainen', value: '#f8f0f0' },
    { name: 'Tummanharmaa', value: '#2d3436' },
    { name: 'Tummansininen', value: '#1a2a3a' },
  ];

  const isDark = (bg: string) => {
    const hex = bg.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness < 128;
  };

  const textColor = isDark(backgroundColor) ? 'text-white' : 'text-gray-800';
  const subTextColor = isDark(backgroundColor) ? 'text-gray-300' : 'text-gray-600';
  const cardBg = isDark(backgroundColor) ? 'bg-white/10' : 'bg-white';
  const inputBg = isDark(backgroundColor) ? 'bg-white/20 border-white/30 text-white placeholder:text-white/60' : '';

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const target = new Date(`${targetDate}T${targetTime}`).getTime();
      const difference = target - now;

      if (difference <= 0) {
        setIsExpired(true);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        if (audioRef.current) {
          audioRef.current.pause();
          setIsPlaying(false);
        }
        return;
      }

      setIsExpired(false);
      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, targetDate, targetTime]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEventImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleMusic = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const startTimer = () => {
    if (targetDate && targetTime) {
      setIsRunning(true);
      if (selectedMusic && audioRef.current) {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(null);
    setIsExpired(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  };

  const formatNumber = (num: number) => num.toString().padStart(2, '0');

  const getMusicFile = (id: string) => {
    const musicFiles: Record<string, string> = {
      'ambient': '/music/ambient.mp3',
      'piano': '/music/piano.mp3',
      'nature': '/music/nature.mp3',
      'meditation': '/music/meditation.mp3',
      'lofi': '/music/lofi.mp3',
    };
    return musicFiles[id] || '';
  };

  return (
    <div 
      className="min-h-screen transition-colors duration-300"
      style={{ backgroundColor }}
    >
      {/* Audio element */}
      {selectedMusic && (
        <audio
          ref={audioRef}
          src={getMusicFile(selectedMusic)}
          loop
          onEnded={() => setIsPlaying(false)}
        />
      )}

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className={`text-3xl font-light text-center mb-8 ${textColor}`}>
          Verkkolähetyslaskuri
        </h1>

        {!isRunning ? (
          <Card className={`${cardBg} backdrop-blur-sm shadow-lg`}>
            <CardHeader>
              <CardTitle className={`text-xl font-light ${textColor}`}>
                Asetukset
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Date and Time */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className={`flex items-center gap-2 ${textColor}`}>
                    <Calendar className="w-4 h-4" />
                    Päivämäärä
                  </Label>
                  <Input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className={inputBg}
                  />
                </div>
                <div className="space-y-2">
                  <Label className={`flex items-center gap-2 ${textColor}`}>
                    <Clock className="w-4 h-4" />
                    Kellonaika
                  </Label>
                  <Input
                    type="time"
                    value={targetTime}
                    onChange={(e) => setTargetTime(e.target.value)}
                    className={inputBg}
                  />
                </div>
              </div>

              {/* Event Title */}
              <div className="space-y-2">
                <Label className={`flex items-center gap-2 ${textColor}`}>
                  <Type className="w-4 h-4" />
                  Tapahtuman otsikko
                </Label>
                <Input
                  type="text"
                  placeholder="Kirjoita tapahtuman nimi..."
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  className={inputBg}
                />
              </div>

              {/* Event Info */}
              <div className="space-y-2">
                <Label className={`flex items-center gap-2 ${textColor}`}>
                  <Info className="w-4 h-4" />
                  Lisätiedot
                </Label>
                <Textarea
                  placeholder="Kirjoita lisätietoja tapahtumasta..."
                  value={eventInfo}
                  onChange={(e) => setEventInfo(e.target.value)}
                  className={`min-h-[80px] ${inputBg}`}
                />
              </div>

              {/* Image Upload */}
              <div className="space-y-2">
                <Label className={`flex items-center gap-2 ${textColor}`}>
                  <Upload className="w-4 h-4" />
                  Tapahtumakuva
                </Label>
                <div className="flex items-center gap-4">
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className={isDark(backgroundColor) ? 'border-white/30 text-white hover:bg-white/10' : ''}
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Valitse kuva
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  {eventImage && (
                    <span className={`text-sm ${subTextColor}`}>Kuva ladattu</span>
                  )}
                </div>
                {eventImage && (
                  <img
                    src={eventImage}
                    alt="Tapahtuma"
                    className="mt-2 max-h-40 rounded-lg object-cover"
                  />
                )}
              </div>

              {/* Background Music */}
              <div className="space-y-3">
                <Label className={`flex items-center gap-2 ${textColor}`}>
                  <Music className="w-4 h-4" />
                  Odotusmusiikki
                </Label>
                <RadioGroup
                  value={selectedMusic}
                  onValueChange={setSelectedMusic}
                  className="grid grid-cols-1 gap-2"
                >
                  {backgroundMusicTracks.map((track) => (
                    <div
                      key={track.id}
                      className={`flex items-center space-x-3 p-3 rounded-lg border transition-all ${
                        isDark(backgroundColor)
                          ? 'border-white/20 hover:bg-white/5'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <RadioGroupItem value={track.id} id={track.id} />
                      <Label
                        htmlFor={track.id}
                        className={`flex-1 cursor-pointer m-0 ${textColor}`}
                      >
                        <span className="font-medium">{track.name}</span>
                        <span className={`block text-sm ${subTextColor}`}>
                          {track.description}
                        </span>
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
                {selectedMusic && (
                  <p className={`text-sm ${subTextColor}`}>
                    Musiikki alkaa automaattisesti kun laskuri käynnistyy
                  </p>
                )}
              </div>

              {/* Show Seconds Toggle */}
              <div className="flex items-center justify-between">
                <Label className={`flex items-center gap-2 ${textColor}`}>
                  <Clock className="w-4 h-4" />
                  Näytä sekunnit
                </Label>
                <Switch
                  checked={showSeconds}
                  onCheckedChange={setShowSeconds}
                />
              </div>

              {/* Background Color */}
              <div className="space-y-2">
                <Label className={`flex items-center gap-2 ${textColor}`}>
                  <Palette className="w-4 h-4" />
                  Taustaväri
                </Label>
                <div className="flex flex-wrap gap-2">
                  {colors.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => setBackgroundColor(color.value)}
                      className={`w-10 h-10 rounded-full border-2 transition-all ${
                        backgroundColor === color.value
                          ? 'border-blue-500 scale-110'
                          : 'border-gray-300'
                      }`}
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>

              {/* Start Button */}
              <Button
                onClick={startTimer}
                disabled={!targetDate || !targetTime}
                className="w-full"
                size="lg"
              >
                <Play className="w-5 h-5 mr-2" />
                Käynnistä laskuri
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="text-center">
            {eventImage && (
              <img
                src={eventImage}
                alt="Tapahtuma"
                className="mx-auto mb-8 max-h-64 rounded-lg shadow-lg object-cover"
              />
            )}
            
            {eventTitle && (
              <h2 className={`text-2xl md:text-4xl font-light mb-4 ${textColor}`}>
                {eventTitle}
              </h2>
            )}

            {eventInfo && (
              <p className={`text-lg mb-8 max-w-2xl mx-auto ${subTextColor}`}>
                {eventInfo}
              </p>
            )}

            {/* Music Controls */}
            {selectedMusic && (
              <div className="flex justify-center gap-2 mb-6">
                <Button
                  onClick={toggleMusic}
                  variant="outline"
                  size="sm"
                  className={isDark(backgroundColor) ? 'border-white/30 text-white hover:bg-white/10' : ''}
                >
                  {isPlaying ? (
                    <>
                      <span className="w-2 h-2 mr-2 rounded-full bg-green-500 animate-pulse" />
                      Tauota musiikki
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 mr-2" />
                      Jatka musiikkia
                    </>
                  )}
                </Button>
                <Button
                  onClick={toggleMute}
                  variant="outline"
                  size="sm"
                  className={isDark(backgroundColor) ? 'border-white/30 text-white hover:bg-white/10' : ''}
                >
                  {isMuted ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </Button>
              </div>
            )}

            {isExpired ? (
              <div className={`text-4xl md:text-6xl font-light ${textColor} mb-8`}>
                Lähetys on alkanut!
              </div>
            ) : (
              <div className="flex flex-wrap justify-center gap-4 mb-8">
                {timeLeft && timeLeft.days > 0 && (
                  <div className={`${cardBg} backdrop-blur-sm rounded-lg p-6 shadow-lg min-w-[120px]`}>
                    <div className={`text-4xl md:text-6xl font-light ${textColor}`}>
                      {formatNumber(timeLeft.days)}
                    </div>
                    <div className={`text-sm mt-2 ${subTextColor}`}>
                      {timeLeft.days === 1 ? 'päivä' : 'päivää'}
                    </div>
                  </div>
                )}
                {timeLeft && (timeLeft.days > 0 || timeLeft.hours > 0) && (
                  <div className={`${cardBg} backdrop-blur-sm rounded-lg p-6 shadow-lg min-w-[120px]`}>
                    <div className={`text-4xl md:text-6xl font-light ${textColor}`}>
                      {formatNumber(timeLeft.hours)}
                    </div>
                    <div className={`text-sm mt-2 ${subTextColor}`}>
                      {timeLeft.hours === 1 ? 'tunti' : 'tuntia'}
                    </div>
                  </div>
                )}
                <div className={`${cardBg} backdrop-blur-sm rounded-lg p-6 shadow-lg min-w-[120px]`}>
                  <div className={`text-4xl md:text-6xl font-light ${textColor}`}>
                    {formatNumber(timeLeft?.minutes || 0)}
                  </div>
                  <div className={`text-sm mt-2 ${subTextColor}`}>
                    {timeLeft?.minutes === 1 ? 'minuutti' : 'minuuttia'}
                  </div>
                </div>
                {showSeconds && (
                  <div className={`${cardBg} backdrop-blur-sm rounded-lg p-6 shadow-lg min-w-[120px]`}>
                    <div className={`text-4xl md:text-6xl font-light ${textColor}`}>
                      {formatNumber(timeLeft?.seconds || 0)}
                    </div>
                    <div className={`text-sm mt-2 ${subTextColor}`}>
                      {timeLeft?.seconds === 1 ? 'sekunti' : 'sekuntia'}
                    </div>
                  </div>
                )}
              </div>
            )}

            <Button
              onClick={resetTimer}
              variant="outline"
              size="lg"
              className={isDark(backgroundColor) ? 'border-white/30 text-white hover:bg-white/10' : ''}
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              Palaa asetuksiin
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
