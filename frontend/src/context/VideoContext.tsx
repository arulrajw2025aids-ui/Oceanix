import React, { createContext, useContext, useState, type ReactNode } from 'react';

interface VideoContextType {
  isVideoEnabled: boolean;
  toggleVideo: () => void;
}

const VideoContext = createContext<VideoContextType | undefined>(undefined);

export function VideoProvider({ children }: { children: ReactNode }) {
  const [isVideoEnabled, setIsVideoEnabled] = useState(false);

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
