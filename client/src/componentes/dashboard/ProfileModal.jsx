// client/src/components/dashboard/ProfileModal.jsx
export default function ProfileModal({ user, balance, interestRate, onClose }) {
  if (!user) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#fcfcfc] p-6 text-[#444] shadow-xl">
        <div className="mb-4 flex items-center justify-between border-b border-[#eee] pb-3">
          <h3 className="text-lg font-semibold">Account Details</h3>
          <button
            onClick={onClose}
            className="cursor-pointer rounded-full px-2.5 py-1 text-sm font-bold hover:bg-neutral-200"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-[#888]">Account Holder</span>
            <span className="font-semibold">{user.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#888]">Account Number</span>
            <span className="rounded-full bg-[#f3f3f3] px-3 py-0.5 font-mono font-semibold">
              {user.accountNumber}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#888]">Email</span>
            <span className="font-medium">{user.email}</span>
          </div>
          {user.phone && (
            <div className="flex justify-between">
              <span className="text-[#888]">Phone</span>
              <span className="font-medium">{user.phone}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-[#888]">Status</span>
            <span className="font-semibold text-[#39b385] uppercase">{user.accountStatus}</span>
          </div>
          <div className="flex justify-between border-t border-[#eee] pt-3">
            <span className="text-[#888]">Available Balance</span>
            <span className="text-base font-semibold">{Number(balance).toFixed(2)}$</span>
          </div>
        </div>
      </div>
    </div>
  );
}