import { LottieIcon } from './LottieIcon';

interface MilestoneModalProps {
  message: string | null;
  onClose: () => void;
}

export function MilestoneModal({ message, onClose }: MilestoneModalProps) {
  if (!message) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 bg-[#02040a]/75 backdrop-blur-md z-[85] flex items-center justify-center p-4"
    >
      <div className="w-full max-w-[420px] text-center bg-[#0a0f1d]/[0.97] border border-white/[0.12] rounded-[20px] p-6 shadow-[0_30px_80px_rgba(0,0,0,0.8)]">
        <LottieIcon name="rocketGrowth" loop className="w-[130px] h-[130px] mx-auto" />
        <h3 className="text-[20px] font-extrabold text-[#f5c451] mt-1.5">
          Profit Milestone Unlocked!
        </h3>
        <p className="muted my-2 mb-[18px] text-[13.5px]">{message}</p>
        <button type="button" onClick={onClose} className="btn-primary">
          Continue Trading
        </button>
      </div>
    </div>
  );
}
