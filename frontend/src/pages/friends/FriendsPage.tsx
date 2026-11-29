import React from 'react';
import FriendList from '../../components/friends/FriendList';
import './FriendsPage.css';

const FriendsPage: React.FC = () => {
  return (
    <div className="friends-page">
      <FriendList />
    </div>
  );
};

export default FriendsPage;
