
import { useNavigate } from 'react-router-dom';

export default function TransferCard() {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => navigate('/transfer')}
      className="group flex min-h-[155px] flex-col items-center justify-center rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#ffc532] hover:shadow-lg"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-100 text-3xl font-bold text-[#b8870d] transition duration-300 group-hover:bg-[#ffc532] group-hover:text-[#172033]">
        ↗
      </div>

      <span className="mt-4 text-sm font-extrabold text-[#172033]">
        Transfer Money
      </span>

      <span className="mt-1 text-center text-xs text-gray-400">
        Send money securely
      </span>
    </button>
  );
}
