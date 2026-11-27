import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { removeNotification } from '../../features/notifications/notificationSlice';

export default function NotificationToast() {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.notifications.items);

  useEffect(() => {
    if (items.length === 0) return;
    const timer = setTimeout(() => {
      dispatch(removeNotification(items[0].id));
    }, 3500);
    return () => clearTimeout(timer);
  }, [items, dispatch]);

  if (items.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2">
      {items.map((note) => {
        const styleMap = {
          success: 'bg-gradient-to-tl from-[#39b385] to-[#9be15c] text-white',
          error: 'bg-gradient-to-tl from-[#e52a5a] to-[#ff585f] text-white',
          info: 'bg-[#444] text-white',
        };
        return (
          <div
            key={note.id}
            onClick={() => dispatch(removeNotification(note.id))}
            className={`${styleMap[note.type]} cursor-pointer rounded-xl px-5 py-3 text-sm font-medium shadow-lg transition-all duration-300`}
          >
            {note.message}
          </div>
        );
      })}
    </div>
  );
}