import { useState, useMemo } from 'react';
import { useApp } from './AppContext';
import { Header } from './Header';
import { Heart, MessageCircle, Edit2, UserCheck, Users } from 'lucide-react';

export const ProfilePage = () => {
  const { currentUser, posts, users, comments, following, navigateTo, updateUserProfile } =
    useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState(currentUser?.username || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [activeTab, setActiveTab] = useState<'posts' | 'following'>('posts');

  const myPosts = useMemo(
    () => posts.filter((p) => p.authorId === currentUser?.id),
    [posts, currentUser]
  );

  const followingUsers = useMemo(() => {
    if (!currentUser) return [];
    const followingIds = following[currentUser.id] || [];
    return users.filter((u) => followingIds.includes(u.id));
  }, [following, users, currentUser]);

  const getPostComments = (postId: string) => {
    return comments.filter((c) => c.postId === postId && !c.isHidden);
  };

  const handleSaveProfile = () => {
    updateUserProfile({ username, bio });
    setIsEditing(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  if (!currentUser) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-sm p-8 mb-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl">
                {currentUser.username.charAt(0).toUpperCase()}
              </div>
              <div>
                {isEditing ? (
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-2"
                  />
                ) : (
                  <h1 className="text-gray-900">{currentUser.username}</h1>
                )}
                <p className="text-gray-500">{currentUser.email}</p>
                <p className="text-gray-500">
                  Tham gia: {formatDate(currentUser.createdAt)}
                </p>
              </div>
            </div>

            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Edit2 className="w-4 h-4" />
                Chỉnh sửa
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setUsername(currentUser.username);
                    setBio(currentUser.bio || '');
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Hủy
                </button>
                <button
                  onClick={handleSaveProfile}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Lưu
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-gray-700 mb-2">Giới thiệu</label>
            {isEditing ? (
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={3}
                placeholder="Viết vài dòng về bản thân..."
              />
            ) : (
              <p className="text-gray-600">{currentUser.bio || 'Chưa có giới thiệu'}</p>
            )}
          </div>

          <div className="flex gap-6 mt-6 pt-6 border-t border-gray-200">
            <div className="text-center">
              <p className="text-gray-900">{myPosts.length}</p>
              <p className="text-gray-500">Bài viết</p>
            </div>
            <div className="text-center">
              <p className="text-gray-900">{followingUsers.length}</p>
              <p className="text-gray-500">Đang theo dõi</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex gap-2 mb-6 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('posts')}
              className={`px-4 py-2 -mb-px border-b-2 transition-colors ${
                activeTab === 'posts'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Bài viết của tôi
            </button>
            <button
              onClick={() => setActiveTab('following')}
              className={`px-4 py-2 -mb-px border-b-2 transition-colors ${
                activeTab === 'following'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Đang theo dõi
            </button>
          </div>

          {activeTab === 'posts' ? (
            <div className="space-y-4">
              {myPosts.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  Bạn chưa có bài viết nào
                </p>
              ) : (
                myPosts.map((post) => {
                  const postComments = getPostComments(post.id);
                  return (
                    <div
                      key={post.id}
                      className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 cursor-pointer transition-colors"
                      onClick={() => navigateTo('post-detail', post.id)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-gray-900 flex-1">{post.title}</h3>
                        {post.isHidden && (
                          <span className="px-3 py-1 bg-red-100 text-red-600 rounded-full">
                            Đã ẩn
                          </span>
                        )}
                      </div>
                      <p className="text-gray-500 mb-3">
                        {formatDate(post.createdAt)}
                      </p>
                      <div className="flex items-center gap-4 text-gray-500">
                        <div className="flex items-center gap-1">
                          <Heart className="w-4 h-4" />
                          <span>{post.likes.length}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MessageCircle className="w-4 h-4" />
                          <span>{postComments.length}</span>
                        </div>
                        {post.reports.length > 0 && (
                          <span className="text-orange-600">
                            {post.reports.length} báo cáo
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {followingUsers.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  Bạn chưa theo dõi ai
                </p>
              ) : (
                followingUsers.map((user) => {
                  const userPosts = posts.filter((p) => p.authorId === user.id);
                  return (
                    <div key={user.id} className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg">
                      <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-teal-600 rounded-full flex items-center justify-center text-white">
                        {user.username.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <p className="text-gray-900">{user.username}</p>
                        <p className="text-gray-500">{userPosts.length} bài viết</p>
                      </div>
                      <UserCheck className="w-5 h-5 text-blue-600" />
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
