import { useState, useEffect } from 'react';
import { useApp } from './AppContext';
import { Header } from './Header';
import { ArrowLeft, Eye, Image as ImageIcon, Search } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export const WritePost = () => {
  const { currentUser, currentPage, editingPostId, posts, navigateTo, createPost, updatePost } =
    useApp();

  const isEditing = currentPage === 'edit';
  const editPost = isEditing ? posts.find((p) => p.id === editingPostId) : null;

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [imageSearchQuery, setImageSearchQuery] = useState('');
  const [selectedImages, setSelectedImages] = useState<string[]>([]);

  useEffect(() => {
    if (editPost) {
      setTitle(editPost.title);
      setContent(editPost.content);
      setTags(editPost.tags.join(', '));
    }
  }, [editPost]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentUser) return;

    const tagArray = tags
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t);

    if (isEditing && editPost) {
      updatePost(editPost.id, {
        title,
        content,
        tags: tagArray,
      });
      navigateTo('post-detail', editPost.id);
    } else {
      createPost({
        authorId: currentUser.id,
        title,
        content,
        tags: tagArray,
      });
      navigateTo('home');
    }
  };

  const handleSearchImages = async () => {
    if (!imageSearchQuery.trim()) return;
    
    // Simulate loading multiple images
    const queries = [imageSearchQuery, `${imageSearchQuery} background`, `${imageSearchQuery} nature`];
    const images: string[] = [];
    
    for (let i = 0; i < 3; i++) {
      const imgUrl = `https://images.unsplash.com/photo-${Math.random().toString(36).substring(7)}?w=800&h=600&fit=crop`;
      images.push(imgUrl);
    }
    
    setSelectedImages(images);
  };

  const insertImageIntoContent = (imageUrl: string) => {
    const imageMarkdown = `\n\n![Hình ảnh](${imageUrl})\n\n`;
    setContent(content + imageMarkdown);
    setShowImagePicker(false);
    setImageSearchQuery('');
    setSelectedImages([]);
  };

  const quickInsertImage = () => {
    const placeholder = '\n\n![Mô tả hình ảnh](URL_HÌNH_ẢNH)\n\n';
    setContent(content + placeholder);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-6xl mx-auto px-4 py-8">
        <button
          onClick={() => navigateTo('home')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại
        </button>

        <div className="bg-white rounded-xl shadow-sm p-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-gray-900">{isEditing ? 'Chỉnh sửa bài viết' : 'Viết bài mới'}</h1>
            <div className="flex gap-2">
              <button
                onClick={() => setShowImagePicker(true)}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <ImageIcon className="w-4 h-4" />
                Thêm ảnh
              </button>
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Eye className="w-4 h-4" />
                {showPreview ? 'Chế độ soạn thảo' : 'Xem trước'}
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-gray-700 mb-2">Tiêu đề</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Nhập tiêu đề bài viết..."
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-2">
                Nội dung (hỗ trợ Markdown)
              </label>
              {showPreview ? (
                <div className="border border-gray-300 rounded-lg p-6 min-h-[400px] bg-gray-50">
                  <div className="prose max-w-none">
                    <ReactMarkdown>{content || '*Chưa có nội dung*'}</ReactMarkdown>
                  </div>
                </div>
              ) : (
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono"
                  rows={16}
                  placeholder="# Tiêu đề chính&#10;&#10;## Tiêu đề phụ&#10;&#10;Nội dung bài viết của bạn...&#10;&#10;![Mô tả ảnh](URL_hình_ảnh)&#10;&#10;- Điểm 1&#10;- Điểm 2&#10;&#10;**Chữ in đậm**&#10;*Chữ in nghiêng*&#10;&#10;```javascript&#10;const code = 'example';&#10;```"
                  required
                />
              )}
              <p className="text-gray-500 mt-2">
                Gợi ý: Sử dụng # cho tiêu đề, ** cho in đậm, * cho in nghiêng, ![alt](url) cho hình ảnh
              </p>
            </div>

            <div>
              <label className="block text-gray-700 mb-2">
                Tags (phân cách bằng dấu phẩy)
              </label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="ReactJS, JavaScript, Tutorial"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {isEditing ? 'Cập nhật' : 'Đăng bài'}
              </button>
            </div>
          </form>
        </div>
      </main>

      {/* Image Picker Modal */}
      {showImagePicker && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 max-w-4xl w-full max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-gray-900">Thêm hình ảnh vào bài viết</h3>
              <button
                onClick={() => {
                  setShowImagePicker(false);
                  setImageSearchQuery('');
                  setSelectedImages([]);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 mb-3">
                Nhập URL hình ảnh trực tiếp:
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="https://example.com/image.jpg"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const input = e.target as HTMLInputElement;
                      if (input.value) {
                        insertImageIntoContent(input.value);
                      }
                    }
                  }}
                />
                <button
                  onClick={(e) => {
                    const input = (e.target as HTMLButtonElement).previousElementSibling as HTMLInputElement;
                    if (input.value) {
                      insertImageIntoContent(input.value);
                    }
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Chèn
                </button>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <p className="text-gray-600 mb-4">
                Hoặc chèn cú pháp Markdown trực tiếp vào nội dung:
              </p>
              <div className="bg-gray-50 p-4 rounded-lg font-mono">
                ![Mô tả hình ảnh](URL_hình_ảnh)
              </div>
              <button
                onClick={quickInsertImage}
                className="mt-3 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                Chèn template vào nội dung
              </button>
            </div>

            <div className="border-t border-gray-200 pt-6 mt-6">
              <p className="text-gray-600 mb-3">
                Gợi ý nguồn hình ảnh miễn phí:
              </p>
              <ul className="text-gray-600 space-y-1">
                <li>• <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Unsplash.com</a> - Ảnh chất lượng cao</li>
                <li>• <a href="https://pexels.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Pexels.com</a> - Ảnh và video miễn phí</li>
                <li>• <a href="https://pixabay.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Pixabay.com</a> - Hình ảnh miễn phí bản quyền</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};