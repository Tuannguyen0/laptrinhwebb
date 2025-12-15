import { useState, useMemo } from 'react';
import { useApp } from './AppContext';
import { Header } from './Header';
import {
  Eye,
  EyeOff,
  Trash2,
  AlertTriangle,
  BarChart3,
  Users,
  FileText,
  TrendingUp,
  Lock,
  Unlock,
} from 'lucide-react';

export const AdminPage = () => {
  const {
    posts,
    users,
    comments,
    togglePostVisibility,
    toggleCommentVisibility,
    toggleUserBlock,
    navigateTo,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'posts' | 'comments' | 'users' | 'stats'>('stats');

  const reportedPosts = useMemo(
    () => posts.filter((p) => p.reports.length > 0),
    [posts]
  );

  const stats = useMemo(() => {
    const totalPosts = posts.length;
    const totalUsers = users.filter((u) => u.role === 'user').length;
    const totalComments = comments.length;
    const hotPosts = [...posts]
      .sort((a, b) => b.likes.length - a.likes.length)
      .slice(0, 5);

    return {
      totalPosts,
      totalUsers,
      totalComments,
      totalReports: reportedPosts.length,
      hotPosts,
    };
  }, [posts, users, comments, reportedPosts]);

  const getAuthor = (authorId: string) => {
    return users.find((u) => u.id === authorId);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center text-white">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-gray-900">Trang quản trị</h1>
            <p className="text-gray-600">Kiểm duyệt nội dung và quản lý người dùng</p>
          </div>
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          <button
            onClick={() => setActiveTab('stats')}
            className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
              activeTab === 'stats'
                ? 'bg-purple-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <BarChart3 className="w-4 h-4 inline mr-2" />
            Thống kê
          </button>
          <button
            onClick={() => setActiveTab('posts')}
            className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
              activeTab === 'posts'
                ? 'bg-purple-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <FileText className="w-4 h-4 inline mr-2" />
            Bài viết ({reportedPosts.length})
          </button>
          <button
            onClick={() => setActiveTab('comments')}
            className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
              activeTab === 'comments'
                ? 'bg-purple-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Bình luận
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
              activeTab === 'users'
                ? 'bg-purple-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Users className="w-4 h-4 inline mr-2" />
            Người dùng
          </button>
        </div>

        {activeTab === 'stats' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-600" />
                  </div>
                  <p className="text-gray-600">Tổng bài viết</p>
                </div>
                <p className="text-gray-900">{stats.totalPosts}</p>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <Users className="w-5 h-5 text-green-600" />
                  </div>
                  <p className="text-gray-600">Người dùng</p>
                </div>
                <p className="text-gray-900">{stats.totalUsers}</p>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-purple-600" />
                  </div>
                  <p className="text-gray-600">Bình luận</p>
                </div>
                <p className="text-gray-900">{stats.totalComments}</p>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-orange-600" />
                  </div>
                  <p className="text-gray-600">Báo cáo</p>
                </div>
                <p className="text-gray-900">{stats.totalReports}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-gray-900 mb-4">Top 5 bài viết hot nhất</h2>
              <div className="space-y-3">
                {stats.hotPosts.map((post, index) => {
                  const author = getAuthor(post.authorId);
                  return (
                    <div
                      key={post.id}
                      className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                      onClick={() => navigateTo('post-detail', post.id)}
                    >
                      <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center text-white">
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-gray-900 truncate">{post.title}</p>
                        <p className="text-gray-500">
                          {author?.username} • {post.likes.length} lượt thích
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'posts' && (
          <div className="bg-white rounded-xl shadow-sm">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-gray-900">Quản lý bài viết</h2>
              {reportedPosts.length > 0 && (
                <p className="text-orange-600 mt-1">
                  {reportedPosts.length} bài viết có báo cáo
                </p>
              )}
            </div>
            <div className="divide-y divide-gray-200">
              {posts.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Chưa có bài viết nào</p>
              ) : (
                posts.map((post) => {
                  const author = getAuthor(post.authorId);
                  return (
                    <div key={post.id} className="p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-gray-900">{post.title}</h3>
                            {post.isHidden && (
                              <span className="px-2 py-1 bg-red-100 text-red-600 rounded">
                                Đã ẩn
                              </span>
                            )}
                            {post.reports.length > 0 && (
                              <span className="px-2 py-1 bg-orange-100 text-orange-600 rounded flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" />
                                {post.reports.length} báo cáo
                              </span>
                            )}
                          </div>
                          <p className="text-gray-600 mb-2">
                            Bởi {author?.username} • {formatDate(post.createdAt)}
                          </p>
                          {post.reports.length > 0 && (
                            <div className="mt-3 p-3 bg-orange-50 rounded-lg">
                              <p className="text-orange-900 mb-2">Lý do báo cáo:</p>
                              <ul className="text-orange-700 space-y-1">
                                {post.reports.map((report, idx) => (
                                  <li key={idx}>• {report.reason}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => togglePostVisibility(post.id)}
                            className={`p-2 rounded-lg transition-colors ${
                              post.isHidden
                                ? 'bg-green-100 text-green-600 hover:bg-green-200'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                            title={post.isHidden ? 'Hiện' : 'Ẩn'}
                          >
                            {post.isHidden ? (
                              <Eye className="w-5 h-5" />
                            ) : (
                              <EyeOff className="w-5 h-5" />
                            )}
                          </button>
                          <button
                            onClick={() => navigateTo('post-detail', post.id)}
                            className="px-4 py-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                          >
                            Xem
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {activeTab === 'comments' && (
          <div className="bg-white rounded-xl shadow-sm">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-gray-900">Quản lý bình luận</h2>
            </div>
            <div className="divide-y divide-gray-200">
              {comments.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Chưa có bình luận nào</p>
              ) : (
                comments.map((comment) => {
                  const author = getAuthor(comment.authorId);
                  const post = posts.find((p) => p.id === comment.postId);
                  return (
                    <div key={comment.id} className="p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <p className="text-gray-900">{author?.username}</p>
                            {comment.isHidden && (
                              <span className="px-2 py-1 bg-red-100 text-red-600 rounded">
                                Đã ẩn
                              </span>
                            )}
                          </div>
                          <p className="text-gray-600 mb-2">{formatDate(comment.createdAt)}</p>
                          <p className="text-gray-700 mb-2">{comment.content}</p>
                          <p className="text-gray-500">
                            Trên bài: {post?.title}
                          </p>
                        </div>
                        <button
                          onClick={() => toggleCommentVisibility(comment.id)}
                          className={`p-2 rounded-lg transition-colors ${
                            comment.isHidden
                              ? 'bg-green-100 text-green-600 hover:bg-green-200'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                          title={comment.isHidden ? 'Hiện' : 'Ẩn'}
                        >
                          {comment.isHidden ? (
                            <Eye className="w-5 h-5" />
                          ) : (
                            <EyeOff className="w-5 h-5" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="bg-white rounded-xl shadow-sm">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-gray-900">Quản lý người dùng</h2>
            </div>
            <div className="divide-y divide-gray-200">
              {users
                .filter((u) => u.role === 'user')
                .map((user) => {
                  const userPosts = posts.filter((p) => p.authorId === user.id);
                  const userComments = comments.filter((c) => c.authorId === user.id);
                  return (
                    <div key={user.id} className="p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white">
                            {user.username.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <p className="text-gray-900">{user.username}</p>
                              {user.isBlocked && (
                                <span className="px-2 py-1 bg-red-100 text-red-600 rounded">
                                  Đã khóa
                                </span>
                              )}
                            </div>
                            <p className="text-gray-600">{user.email}</p>
                            <p className="text-gray-500">
                              {userPosts.length} bài viết • {userComments.length} bình luận
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => toggleUserBlock(user.id)}
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                            user.isBlocked
                              ? 'bg-green-100 text-green-600 hover:bg-green-200'
                              : 'bg-red-100 text-red-600 hover:bg-red-200'
                          }`}
                        >
                          {user.isBlocked ? (
                            <>
                              <Unlock className="w-4 h-4" />
                              Mở khóa
                            </>
                          ) : (
                            <>
                              <Lock className="w-4 h-4" />
                              Khóa
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
