import { useState, useMemo } from 'react';
import { useApp } from './AppContext';
import { Header } from './Header';
import { Heart, MessageCircle, Edit, Trash2, Flag, UserPlus, UserCheck, ArrowLeft } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export const PostDetail = () => {
  const {
    selectedPostId,
    posts,
    users,
    comments,
    currentUser,
    following,
    navigateTo,
    toggleLike,
    addComment,
    deleteComment,
    deletePost,
    toggleFollow,
    reportPost,
  } = useApp();

  const [commentText, setCommentText] = useState('');
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');

  const post = posts.find((p) => p.id === selectedPostId);
  const author = users.find((u) => u.id === post?.authorId);
  const postComments = useMemo(
    () => comments.filter((c) => c.postId === selectedPostId && !c.isHidden),
    [comments, selectedPostId]
  );

  const isFollowing = useMemo(() => {
    if (!currentUser || !post) return false;
    const userFollowing = following[currentUser.id] || [];
    return userFollowing.includes(post.authorId);
  }, [following, currentUser, post]);

  const isLiked = post?.likes.includes(currentUser?.id || '');

  if (!post) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <p className="text-gray-500">Bài viết không tồn tại</p>
        </div>
      </div>
    );
  }

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (commentText.trim()) {
      addComment(post.id, commentText);
      setCommentText('');
    }
  };

  const handleDelete = () => {
    if (confirm('Bạn có chắc muốn xóa bài viết này?')) {
      deletePost(post.id);
      navigateTo('home');
    }
  };

  const handleReport = () => {
    if (reportReason.trim()) {
      reportPost(post.id, reportReason);
      setShowReportModal(false);
      setReportReason('');
      alert('Đã gửi báo cáo. Quản trị viên sẽ xem xét.');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('vi-VN');
  };

  const getCommentAuthor = (authorId: string) => {
    return users.find((u) => u.id === authorId);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-8">
        <button
          onClick={() => navigateTo('home')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại
        </button>

        <article className="bg-white rounded-xl shadow-sm p-8 mb-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white">
                {author?.username.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-gray-900">{author?.username}</p>
                <p className="text-gray-500">{formatDate(post.createdAt)}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {currentUser?.id === post.authorId ? (
                <>
                  <button
                    onClick={() => navigateTo('edit', undefined, post.id)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Sửa"
                  >
                    <Edit className="w-5 h-5" />
                  </button>
                  <button
                    onClick={handleDelete}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Xóa"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => toggleFollow(post.authorId)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      isFollowing
                        ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {isFollowing ? (
                      <>
                        <UserCheck className="w-4 h-4" />
                        Đang theo dõi
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        Theo dõi
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => setShowReportModal(true)}
                    className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Báo cáo"
                  >
                    <Flag className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </div>

          <h1 className="text-gray-900 mb-4">{post.title}</h1>

          <div className="flex flex-wrap gap-2 mb-6">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="prose max-w-none mb-6">
            <ReactMarkdown>{post.content}</ReactMarkdown>
          </div>

          <div className="flex items-center gap-6 pt-6 border-t border-gray-200">
            <button
              onClick={() => toggleLike(post.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                isLiked
                  ? 'bg-red-50 text-red-600'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
              <span>{post.likes.length} Thích</span>
            </button>
            <div className="flex items-center gap-2 text-gray-600">
              <MessageCircle className="w-5 h-5" />
              <span>{postComments.length} Bình luận</span>
            </div>
          </div>
        </article>

        {/* Comments Section */}
        <div className="bg-white rounded-xl shadow-sm p-8">
          <h2 className="text-gray-900 mb-6">Bình luận ({postComments.length})</h2>

          <form onSubmit={handleAddComment} className="mb-8">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows={3}
              placeholder="Viết bình luận của bạn..."
            />
            <div className="flex justify-end mt-3">
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!commentText.trim()}
              >
                Gửi bình luận
              </button>
            </div>
          </form>

          <div className="space-y-4">
            {postComments.length === 0 ? (
              <p className="text-gray-500 text-center py-8">Chưa có bình luận nào</p>
            ) : (
              postComments.map((comment) => {
                const commentAuthor = getCommentAuthor(comment.authorId);
                return (
                  <div key={comment.id} className="flex gap-3 p-4 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-teal-600 rounded-full flex items-center justify-center text-white flex-shrink-0">
                      {commentAuthor?.username.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-gray-900">{commentAuthor?.username}</p>
                        {(currentUser?.id === comment.authorId ||
                          currentUser?.role === 'admin') && (
                          <button
                            onClick={() => deleteComment(comment.id)}
                            className="text-red-600 hover:text-red-700"
                            title="Xóa"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <p className="text-gray-500 mb-2">{formatDate(comment.createdAt)}</p>
                      <p className="text-gray-700">{comment.content}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full">
            <h3 className="text-gray-900 mb-4">Báo cáo bài viết</h3>
            <textarea
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows={4}
              placeholder="Lý do báo cáo..."
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setShowReportModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handleReport}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                disabled={!reportReason.trim()}
              >
                Gửi báo cáo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
