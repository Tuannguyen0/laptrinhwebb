import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface User {
  id: string;
  email: string;
  username: string;
  role: 'user' | 'admin';
  bio?: string;
  avatar?: string;
  createdAt: string;
  isBlocked?: boolean;
}

export interface Post {
  id: string;
  authorId: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  likes: string[]; // user IDs
  isHidden?: boolean;
  reports: Report[];
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  content: string;
  createdAt: string;
  isHidden?: boolean;
}

export interface Report {
  userId: string;
  reason: string;
  createdAt: string;
}

interface AppContextType {
  currentUser: User | null;
  currentPage: string;
  selectedPostId: string | null;
  editingPostId: string | null;
  users: User[];
  posts: Post[];
  comments: Comment[];
  following: { [userId: string]: string[] }; // userId -> array of following userIds
  login: (email: string, password: string) => boolean;
  register: (email: string, username: string, password: string) => boolean;
  logout: () => void;
  navigateTo: (page: string, postId?: string, editPostId?: string) => void;
  createPost: (post: Omit<Post, 'id' | 'createdAt' | 'updatedAt' | 'likes' | 'reports'>) => void;
  updatePost: (postId: string, updates: Partial<Post>) => void;
  deletePost: (postId: string) => void;
  toggleLike: (postId: string) => void;
  addComment: (postId: string, content: string) => void;
  deleteComment: (commentId: string) => void;
  toggleFollow: (targetUserId: string) => void;
  reportPost: (postId: string, reason: string) => void;
  updateUserProfile: (updates: Partial<User>) => void;
  // Admin functions
  togglePostVisibility: (postId: string) => void;
  toggleCommentVisibility: (commentId: string) => void;
  toggleUserBlock: (userId: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};

const STORAGE_KEYS = {
  USERS: 'blog_users',
  POSTS: 'blog_posts',
  COMMENTS: 'blog_comments',
  FOLLOWING: 'blog_following',
  CURRENT_USER: 'blog_current_user',
  PASSWORDS: 'blog_passwords', // In real app, this would be hashed server-side
};

// Initialize with sample data
const initializeSampleData = () => {
  const existingUsers = localStorage.getItem(STORAGE_KEYS.USERS);
  if (!existingUsers) {
    const sampleUsers: User[] = [
      {
        id: 'admin-1',
        email: 'admin@blog.com',
        username: 'Admin',
        role: 'admin',
        bio: 'Quản trị viên nền tảng',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'user-1',
        email: 'nguyen@blog.com',
        username: 'Nguyễn Văn A',
        role: 'user',
        bio: 'Yêu thích viết về công nghệ và cuộc sống',
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'user-2',
        email: 'tran@blog.com',
        username: 'Trần Thị B',
        role: 'user',
        bio: 'Đam mê du lịch và nhiếp ảnh',
        createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];

    const samplePosts: Post[] = [
      {
        id: 'post-1',
        authorId: 'user-1',
        title: 'Hướng dẫn học ReactJS cho người mới bắt đầu',
        content: `# Giới thiệu về ReactJS

![React Programming](https://images.unsplash.com/photo-1653387137517-fbc54d488ed8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZWFjdCUyMHByb2dyYW1taW5nJTIwY29kZXxlbnwxfHx8fDE3NjU3NjUyOTR8MA&ixlib=rb-4.1.0&q=80&w=1080)

ReactJS là một thư viện JavaScript mạnh mẽ để xây dựng giao diện người dùng. Được phát triển bởi Facebook, React đã trở thành một trong những công cụ phổ biến nhất trong phát triển web hiện đại.

## Tại sao nên học React?

- **Component-based**: Xây dựng UI từ các component độc lập, tái sử dụng
- **Virtual DOM**: Hiệu suất cao nhờ cập nhật DOM thông minh
- **Cộng đồng lớn**: Nhiều thư viện, công cụ hỗ trợ
- **React Hooks**: Quản lý state và side effects dễ dàng

## Bắt đầu như thế nào?

1. Học JavaScript cơ bản
2. Hiểu về ES6+
3. Tìm hiểu về JSX
4. Thực hành với các project nhỏ

Chúc các bạn học tốt!`,
        tags: ['ReactJS', 'JavaScript', 'Frontend', 'Tutorial'],
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        likes: ['user-2'],
        reports: [],
      },
      {
        id: 'post-2',
        authorId: 'user-2',
        title: 'Top 10 địa điểm du lịch Việt Nam 2024',
        content: `# Khám phá Việt Nam

![Vietnam Beach](https://images.unsplash.com/photo-1708776480405-7ae14fe1d4c4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx2aWV0bmFtJTIwYmVhY2glMjBsYW5kc2NhcGV8ZW58MXx8fHwxNzY1NzY1Mjk1fDA&ixlib=rb-4.1.0&q=80&w=1080)

Việt Nam có rất nhiều địa điểm du lịch tuyệt đẹp. Dưới đây là top 10 điểm đến bạn không nên bỏ lỡ:

## 1. Vịnh Hạ Long
Kỳ quan thiên nhiên thế giới với hàng nghìn đảo đá vôi.

## 2. Phố cổ Hội An
Thành phố cổ kính với đèn lồng rực rỡ.

## 3. Sapa
Ruộng bậc thang đẹp như tranh vẽ.

## 4. Phú Quốc
Thiên đường biển đảo với bãi biển trong xanh.

## 5. Đà Lạt
Thành phố ngàn hoa với khí hậu mát mẻ quanh năm.

Hãy đến và trải nghiệm!`,
        tags: ['Du lịch', 'Việt Nam', 'Travel'],
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        likes: ['user-1', 'admin-1'],
        reports: [],
      },
      {
        id: 'post-3',
        authorId: 'user-1',
        title: 'Node.js và Express - Xây dựng REST API',
        content: `# Xây dựng REST API với Node.js và Express

![NodeJS Backend](https://images.unsplash.com/photo-1758474074380-3dcb8fc0ce31?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxub2RlanMlMjBiYWNrZW5kJTIwc2VydmVyfGVufDF8fHx8MTc2NTc2NTI5NXww&ixlib=rb-4.1.0&q=80&w=1080)

Node.js kết hợp Express là combo hoàn hảo để xây dựng backend cho ứng dụng web.

## Cài đặt

\`\`\`bash
npm init -y
npm install express
\`\`\`

## Tạo server đơn giản

\`\`\`javascript
const express = require('express');
const app = express();

app.get('/api/users', (req, res) => {
  res.json({ users: [] });
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});
\`\`\`

## Các HTTP Methods

- **GET**: Lấy dữ liệu
- **POST**: Tạo mới
- **PUT/PATCH**: Cập nhật
- **DELETE**: Xóa

Happy coding!`,
        tags: ['NodeJS', 'Express', 'Backend', 'API'],
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        likes: [],
        reports: [],
      },
    ];

    const sampleComments: Comment[] = [
      {
        id: 'comment-1',
        postId: 'post-1',
        authorId: 'user-2',
        content: 'Bài viết rất hữu ích! Cảm ơn bạn đã chia sẻ.',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'comment-2',
        postId: 'post-2',
        authorId: 'user-1',
        content: 'Sapa đẹp quá! Mình đã đi vào tháng trước rồi.',
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];

    const samplePasswords: { [email: string]: string } = {
      'admin@blog.com': 'admin123',
      'nguyen@blog.com': '123456',
      'tran@blog.com': '123456',
    };

    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(sampleUsers));
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(samplePosts));
    localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(sampleComments));
    localStorage.setItem(STORAGE_KEYS.FOLLOWING, JSON.stringify({}));
    localStorage.setItem(STORAGE_KEYS.PASSWORDS, JSON.stringify(samplePasswords));
  }
};

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [following, setFollowing] = useState<{ [userId: string]: string[] }>({});

  // Initialize data on mount
  useEffect(() => {
    initializeSampleData();
    
    const storedUsers = localStorage.getItem(STORAGE_KEYS.USERS);
    const storedPosts = localStorage.getItem(STORAGE_KEYS.POSTS);
    const storedComments = localStorage.getItem(STORAGE_KEYS.COMMENTS);
    const storedFollowing = localStorage.getItem(STORAGE_KEYS.FOLLOWING);
    const storedCurrentUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);

    if (storedUsers) setUsers(JSON.parse(storedUsers));
    if (storedPosts) setPosts(JSON.parse(storedPosts));
    if (storedComments) setComments(JSON.parse(storedComments));
    if (storedFollowing) setFollowing(JSON.parse(storedFollowing));
    if (storedCurrentUser) setCurrentUser(JSON.parse(storedCurrentUser));
  }, []);

  // Save to localStorage when data changes
  useEffect(() => {
    if (users.length > 0) localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (posts.length > 0) localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
  }, [posts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(comments));
  }, [comments]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FOLLOWING, JSON.stringify(following));
  }, [following]);

  const login = (email: string, password: string): boolean => {
    const passwords = JSON.parse(localStorage.getItem(STORAGE_KEYS.PASSWORDS) || '{}');
    
    if (passwords[email] === password) {
      const user = users.find(u => u.email === email);
      if (user && !user.isBlocked) {
        setCurrentUser(user);
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
        setCurrentPage('home');
        return true;
      }
    }
    return false;
  };

  const register = (email: string, username: string, password: string): boolean => {
    const passwords = JSON.parse(localStorage.getItem(STORAGE_KEYS.PASSWORDS) || '{}');
    
    if (passwords[email]) {
      return false; // Email already exists
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      email,
      username,
      role: 'user',
      createdAt: new Date().toISOString(),
    };

    passwords[email] = password;
    localStorage.setItem(STORAGE_KEYS.PASSWORDS, JSON.stringify(passwords));
    
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    setCurrentUser(newUser);
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(newUser));
    setCurrentPage('home');
    return true;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    setCurrentPage('home');
  };

  const navigateTo = (page: string, postId?: string, editPostId?: string) => {
    setCurrentPage(page);
    if (postId) setSelectedPostId(postId);
    if (editPostId) setEditingPostId(editPostId);
  };

  const createPost = (post: Omit<Post, 'id' | 'createdAt' | 'updatedAt' | 'likes' | 'reports'>) => {
    const newPost: Post = {
      ...post,
      id: `post-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      likes: [],
      reports: [],
    };
    setPosts([newPost, ...posts]);
  };

  const updatePost = (postId: string, updates: Partial<Post>) => {
    setPosts(posts.map(p => 
      p.id === postId 
        ? { ...p, ...updates, updatedAt: new Date().toISOString() }
        : p
    ));
  };

  const deletePost = (postId: string) => {
    setPosts(posts.filter(p => p.id !== postId));
    setComments(comments.filter(c => c.postId !== postId));
  };

  const toggleLike = (postId: string) => {
    if (!currentUser) return;
    
    setPosts(posts.map(p => {
      if (p.id === postId) {
        const likes = p.likes.includes(currentUser.id)
          ? p.likes.filter(id => id !== currentUser.id)
          : [...p.likes, currentUser.id];
        return { ...p, likes };
      }
      return p;
    }));
  };

  const addComment = (postId: string, content: string) => {
    if (!currentUser) return;
    
    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      postId,
      authorId: currentUser.id,
      content,
      createdAt: new Date().toISOString(),
    };
    setComments([...comments, newComment]);
  };

  const deleteComment = (commentId: string) => {
    setComments(comments.filter(c => c.id !== commentId));
  };

  const toggleFollow = (targetUserId: string) => {
    if (!currentUser) return;
    
    setFollowing(prev => {
      const userFollowing = prev[currentUser.id] || [];
      const newFollowing = userFollowing.includes(targetUserId)
        ? userFollowing.filter(id => id !== targetUserId)
        : [...userFollowing, targetUserId];
      
      return {
        ...prev,
        [currentUser.id]: newFollowing,
      };
    });
  };

  const reportPost = (postId: string, reason: string) => {
    if (!currentUser) return;
    
    setPosts(posts.map(p => {
      if (p.id === postId) {
        const report: Report = {
          userId: currentUser.id,
          reason,
          createdAt: new Date().toISOString(),
        };
        return { ...p, reports: [...p.reports, report] };
      }
      return p;
    }));
  };

  const updateUserProfile = (updates: Partial<User>) => {
    if (!currentUser) return;
    
    const updatedUser = { ...currentUser, ...updates };
    setCurrentUser(updatedUser);
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(updatedUser));
    
    setUsers(users.map(u => u.id === currentUser.id ? updatedUser : u));
  };

  // Admin functions
  const togglePostVisibility = (postId: string) => {
    setPosts(posts.map(p => 
      p.id === postId ? { ...p, isHidden: !p.isHidden } : p
    ));
  };

  const toggleCommentVisibility = (commentId: string) => {
    setComments(comments.map(c => 
      c.id === commentId ? { ...c, isHidden: !c.isHidden } : c
    ));
  };

  const toggleUserBlock = (userId: string) => {
    setUsers(users.map(u => 
      u.id === userId ? { ...u, isBlocked: !u.isBlocked } : u
    ));
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        currentPage,
        selectedPostId,
        editingPostId,
        users,
        posts,
        comments,
        following,
        login,
        register,
        logout,
        navigateTo,
        createPost,
        updatePost,
        deletePost,
        toggleLike,
        addComment,
        deleteComment,
        toggleFollow,
        reportPost,
        updateUserProfile,
        togglePostVisibility,
        toggleCommentVisibility,
        toggleUserBlock,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};