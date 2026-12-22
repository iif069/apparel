'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Music } from 'lucide-react';

interface BackgroundMusicProps {
  soundEnabled: boolean;
}

export function BackgroundMusic({ soundEnabled }: BackgroundMusicProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userEnabledRef = useRef(false);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  useEffect(() => {
    // Inisialisasi audio musik latar edisi Ramadan (the_mountain-ramadan-485571.mp3; bg-music.mp3 tetap disimpan sebagai cadangan)
    // Musik hanya berputar saat pengunjung mengklik tombol BGM dan website sedang aktif di layar
    const audio = new Audio('/bg-music-ramadan.mp3');
    audio.loop = true;
    audio.volume = 0.22; // Volume lembut & elegan standar ambient lounge
    audioRef.current = audio;

    const pausePlayback = () => {
      if (!audio.paused) {
        audio.pause();
      }
      setIsPlaying(false);
    };

    const resumeIfAllowed = () => {
      if (
        !userEnabledRef.current ||
        !soundEnabledRef.current ||
        document.visibilityState !== 'visible'
      ) {
        return;
      }
      if (audio.paused) {
        audio
          .play()
          .then(() => {
            setIsPlaying(true);
          })
          .catch(() => {
            userEnabledRef.current = false;
            setIsPlaying(false);
          });
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState !== 'visible') {
        pausePlayback();
      } else if (typeof document.hasFocus !== 'function' || document.hasFocus()) {
        resumeIfAllowed();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('freeze', pausePlayback);
    window.addEventListener('pagehide', pausePlayback);
    window.addEventListener('blur', pausePlayback);
    window.addEventListener('focus', resumeIfAllowed);
    window.addEventListener('pageshow', resumeIfAllowed);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('freeze', pausePlayback);
      window.removeEventListener('pagehide', pausePlayback);
      window.removeEventListener('blur', pausePlayback);
      window.removeEventListener('focus', resumeIfAllowed);
      window.removeEventListener('pageshow', resumeIfAllowed);
      audio.pause();
      audio.src = '';
    };
  }, []);

  // Jeda musik jika suara dinonaktifkan
  useEffect(() => {
    if (!audioRef.current) return;
    if (!soundEnabled) {
      userEnabledRef.current = false;
      if (!audioRef.current.paused) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
    }
  }, [soundEnabled]);

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      userEnabledRef.current = false;
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      userEnabledRef.current = true;
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          userEnabledRef.current = false;
          setIsPlaying(false);
        });
    }
  };

  return (
    <button
      type="button"
      onClick={toggleMusic}
      title={isPlaying ? 'Jeda Musik Latar' : 'Putar Musik Latar'}
      aria-pressed={isPlaying}
      className={`press shrink-0 whitespace-nowrap select-none flex items-center justify-center gap-1.5 sm:gap-2 min-h-[44px] h-11 px-3 sm:px-4 rounded-full bg-surface text-ink border transition-colors cursor-pointer shadow-sm ${
        isPlaying
          ? 'border-brand/40 shadow-soft'
          : 'border-line hover:border-brand/40'
      }`}
      aria-label={isPlaying ? 'Jeda musik latar' : 'Putar musik latar'}
    >
      {/* Visualizer Bar Equalizer berdenyut saat musik aktif */}
      {isPlaying ? (
        <div className="flex items-end gap-0.5 h-3.5 w-3.5 shrink-0">
          <span className="w-0.5 h-3 bg-brand rounded-full animate-music-bar-1" />
          <span className="w-0.5 h-2 bg-brand rounded-full animate-music-bar-2" />
          <span className="w-0.5 h-3 bg-brand rounded-full animate-music-bar-3" />
        </div>
      ) : (
        <Music className="w-4 h-4 text-muted shrink-0" />
      )}

      <span className="text-xs sm:text-[13px] font-bold text-ink">
        Musik
      </span>

      {/* Ikon Speaker Mute/Unmute */}
      <span className="text-muted transition-colors shrink-0">
        {isPlaying ? <Volume2 className="w-3.5 h-3.5 text-brand" /> : <VolumeX className="w-3.5 h-3.5 text-muted" />}
      </span>
    </button>
  );
}
