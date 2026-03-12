import React, { useEffect } from 'react';
import { useGame } from '../context/GameContext';
import './Notifications.css';

function Notifications() {
  const { notifications, dispatch } = useGame();

  useEffect(() => {
    if (notifications.length > 0) {
      const timer = setTimeout(() => {
        dispatch({ type: 'DISMISS_NOTIFICATION', payload: notifications[0].id });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [notifications, dispatch]);

  if (notifications.length === 0) return null;

  return (
    <div className="notifications-container">
      {notifications.map(notif => (
        <div key={notif.id} className={`notification ${notif.type} animate-slideUp`}>
          {notif.type === 'forge' && <span className="notif-icon">\u2726</span>}
          <span className="notif-message">{notif.message}</span>
          <button className="notif-dismiss" onClick={() => dispatch({ type: 'DISMISS_NOTIFICATION', payload: notif.id })}>
            \u2715
          </button>
        </div>
      ))}
    </div>
  );
}

export default Notifications;
