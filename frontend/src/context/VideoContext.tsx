import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

interface VideoContextType {
  isVideoEnabled: boolean;
  toggleVideo: () => void;
}

const VideoContext = createContext<VideoContextType | undefined>(undefined);

export function VideoProvider({ children }: { children: ReactNode }) {
  const [isVideoEnabled, setIsVideoEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('oceanix_video_enabled');
    return saved !== null ? JSON.parse(saved) : false;
  });

  useEffect(() => {
    localStorage.setItem('oceanix_video_enabled', JSON.stringify(isVideoEnabled));
  }, [isVideoEnabled]);

  const toggleVideo = () => setIsVideoEnabled(prev => !prev);

  return (
    <VideoContext.Provider value={{ isVideoEnabled, toggleVideo }}>
      {children}
    </VideoContext.Provider>
  );
}

export function useVideo() {
  const context = useContext(VideoContext);
  if (context === undefined) {
    throw new Error('useVideo must be used within a VideoProvider');
  }
  return context;
}
