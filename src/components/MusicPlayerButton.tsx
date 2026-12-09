import { Music2, Pause, Play } from 'lucide-react';

interface MusicPlayerButtonProps {
  isPlaying: boolean;
  isOpened: boolean;
  onToggle: () => void;
}

export function MusicPlayerButton({
  isPlaying,
  isOpened,
  onToggle,
}: MusicPlayerButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isPlaying}
      aria-label={
        isPlaying
          ? 'Jeda musik instrumental Islami'
          : 'Putar musik instrumental Islami'
      }
      className={`fixed right-4 inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 text-xs font-semibold rounded-xl border transition-transform duration-150 active:scale-95 whitespace-nowrap shadow-[0_12px_28px_-10px_rgba(9,25,38,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99E52] ${
        isOpened
          ? 'bottom-20 lg:bottom-6 lg:right-6 z-40'
          : 'top-4 z-[55]'
      } ${
        isPlaying
          ? 'bg-[#0F273B]/95 text-[#FAF5EA] border-[#C99E52]/65 hover:bg-[#173752]'
          : 'bg-[#FDFBF6]/95 text-[#0F273B] border-[#C99E52]/60 hover:bg-[#F2E8D5]'
      }`}
    >
      <Music2
        className={`w-3.5 h-3.5 shrink-0 ${
          isPlaying ? 'text-[#DFBE7A]' : 'text-[#936829]'
        }`}
      />
      <span>{isPlaying ? 'Jeda Musik' : 'Putar Musik'}</span>
      {isPlaying ? (
        <Pause className="w-3.5 h-3.5 shrink-0 text-[#DFBE7A]" />
      ) : (
        <Play className="w-3.5 h-3.5 shrink-0 text-[#0F273B]" />
      )}
    </button>
  );
}
