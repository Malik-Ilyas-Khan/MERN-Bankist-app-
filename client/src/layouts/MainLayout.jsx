import { useState } from 'react';
import { useSelector } from 'react-redux';
import Navbar from '../componentes/layouts/Navbar';
import NotificationToast from '../componentes/common/NotificationToast';
import ProfileModal from '../componentes/dashboard/ProfileModal';

export default function MainLayout({ children }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const { balance, interestRate } = useSelector((state) => state.banking);

  return (
    <div className="min-h-screen bg-[#f3f3f3] font-['Segoe_UI',Tahoma,Geneva,Verdana,sans-serif] text-[#444]">
      <Navbar onOpenProfile={() => setProfileOpen(true)} />
      <div className="pb-12">{children}</div>
      <NotificationToast />
      {profileOpen && (
        <ProfileModal
          user={user}
          balance={balance}
          interestRate={interestRate}
          onClose={() => setProfileOpen(false)}
        />
      )}
    </div>
  );
}