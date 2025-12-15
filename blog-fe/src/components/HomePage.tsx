import { useState, useMemo } from 'react';
import { useApp } from './AppContext';
import { Header } from './Header';
import { Heart, MessageCircle, TrendingUp, Clock, Image } from 'lucide-react';

export const HomePage = () => {
  const { posts, users, comments, navigateTo } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'new' | 'hot'>('new');

  const visiblePosts = posts.filter(p => !p.isHidden);

  const filteredPosts = useMemo(() => {
    let filtered = visiblePosts;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.tags.some((t) => t.toLowerCase().includes(query))
      );
    }

    // Sort posts
    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'hot') {
        return b.likes.length - a.likes.length;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return sorted;
  }, [visiblePosts, searchQuery, sortBy]);

  const getAuthor = (authorId: string) => {
    return users.find((u) => u.id === authorId);
  };

  const getPostComments = (postId: string) => {
    return comments.filter((c) => c.postId === postId && !c.isHidden);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) return 'Hôm nay';
    if (diffInDays === 1) return 'Hôm qua';
    if (diffInDays < 7) return `${diffInDays} ngày trước`;
    return date.toLocaleDateString('vi-VN');
  };

  const extractFirstImage = (content: string): string | null => {
    const imageRegex = /!\[.*?\]\((https?:\/\/[^\)]+)\)/;
    const match = content.match(imageRegex);
    return match ? match[1] : null;
  };

  const getExcerpt = (content: string): string => {
    // Remove markdown images
    const withoutImages = content.replace(/!\[.*?\]\(.*?\)/g, '');
    // Remove markdown headers
    const withoutHeaders = withoutImages.replace(/#+\s/g, '');
    // Remove code blocks
    const withoutCode = withoutHeaders.replace(/```[\s\S]*?```/g, '');
    // Get first 150 characters
    const excerpt = withoutCode.trim().substring(0, 150);
    return excerpt + (excerpt.length >= 150 ? '...' : '');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onSearch={setSearchQuery} searchQuery={searchQuery} />

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex gap-2">
            <button
              onClick={() => setSortBy('new')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                sortBy === 'new'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Clock className="w-4 h-4" />
              Mới nhất
            </button>
            <button
              onClick={() => setSortBy('hot')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                sortBy === 'hot'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              Hot nhất
            </button>
          </div>
        </div>

        {filteredPosts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">
              {searchQuery ? 'Không tìm thấy bài viết nào' : 'Chưa có bài viết nào'}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredPosts.map((post) => {
              const author = getAuthor(post.authorId);
              const postComments = getPostComments(post.id);
              const firstImage = extractFirstImage(post.content);
              const excerpt = getExcerpt(post.content);

              return (
                <article
                  key={post.id}
                  className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden cursor-pointer group"
                  onClick={() => navigateTo('post-detail', post.id)}
                >
                  {firstImage ? (
                    <div className="aspect-video w-full overflow-hidden bg-gray-100">
                      <img
                        src={firstImage}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  ) : (
                    <div className="aspect-video w-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                      <Image className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                  
                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white flex-shrink-0">
                        {author?.username.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-gray-900 truncate">{author?.username}</p>
                        <p className="text-gray-500">{formatDate(post.createdAt)}</p>
                      </div>
                    </div>

                    <h3 className="text-gray-900 mb-2 line-clamp-2">{post.title}</h3>
                    <p className="text-gray-600 mb-3 line-clamp-2">{excerpt}</p>

                    <div className="flex flex-wrap gap-2 mb-4">
                      {post.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                      {post.tags.length > 3 && (
                        <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full">
                          +{post.tags.length - 3}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-gray-500">
                      <div className="flex items-center gap-1">
                        <Heart className="w-4 h-4" />
                        <span>{post.likes.length}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MessageCircle className="w-4 h-4" />
                        <span>{postComments.length}</span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};