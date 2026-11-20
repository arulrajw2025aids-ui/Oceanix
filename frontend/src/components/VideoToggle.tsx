import React from 'react';
import { Video, VideoOff } from 'lucide-react';
import { useVideo } from '../context/VideoContext';

export default function VideoToggle() {
  const { isVideoEnabled, toggleVideo } = useVideo();

  return (
    <button
      onClick={toggleVideo}
      className="fixed bottom-6 right-6 z-50 p-3 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white border border-white/20 shadow-xl backdrop-blur-md transition-all group"
      title={isVideoEnabled ? "Disable Background Video" : "Enable Background Video"}
    >
      {isVideoEnabled ? (
        <Video className="w-5 h-5 text-sky-400 group-hover:scale-110 transition-transform" />
      ) : (
        <VideoOff className="w-5 h-5 text-slate-400 group-hover:scale-110 transition-transform" />
      )}
    </button>
  );
}
