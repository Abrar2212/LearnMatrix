import React from 'react';
import FriendList from '../../components/friends/FriendList';
import Navbar from '../../components/navbar/navbar';
import './FriendsPage.css';

const FriendsPage: React.FC = () => {
  return (
    <div className="friends-page">
      <Navbar />
      <FriendList />
    </div>
  );
};

export default FriendsPage;
