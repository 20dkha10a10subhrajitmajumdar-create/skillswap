import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import { Heart, MessageCircle, Share2, Plus, TrendingUp, Users, Globe, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import * as communityService from '../../services/communityService';
import { getMatches } from '../../services/userService';
import { followUser } from '../../services/userService';

export default function Community() {
  const { user } = useSelector(s => s.auth);
  const [posts, setPosts] = useState([]);
  const [groups, setGroups] = useState([]);
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [newPost, setNewPost] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [postsRes, groupsRes, matchesRes] = await Promise.allSettled([
          communityService.getPosts({ page: 1, limit: 10 }),
          communityService.getGroups(),
          getMatches(),
        ]);
        if (postsRes.status === 'fulfilled') setPosts(postsRes.value.data.data || []);
        if (groupsRes.status === 'fulfilled') setGroups(groupsRes.value.data.data?.slice(0, 3) || []);
        if (matchesRes.status === 'fulfilled') setSuggestedUsers(matchesRes.value.data.data?.slice(0, 3) || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handlePost = async () => {
    if (!newPost.trim()) return;
    setIsPosting(true);
    try {
      const { data } = await communityService.createPost({ content: newPost.trim() });
      setPosts(prev => [data.data.post, ...prev]);
      setNewPost('');
      toast.success('Post published!');
    } catch {
      toast.error('Failed to publish post');
    } finally {
      setIsPosting(false);
    }
  };

  const handleLike = async (postId) => {
    try {
      const { data } = await communityService.likePost(postId);
      setPosts(prev => prev.map(p =>
        p._id === postId ? { ...p, likes: data.data.liked
          ? [...(p.likes || []), user._id]
          : (p.likes || []).filter(id => id !== user._id) } : p
      ));
    } catch {
      toast.error('Failed to like post');
    }
  };

  const handleDelete = async (postId) => {
    try {
      await communityService.deletePost(postId);
      setPosts(prev => prev.filter(p => p._id !== postId));
      toast.success('Post deleted');
    } catch {
      toast.error('Failed to delete post');
    }
  };

  const handleJoinGroup = async (groupId, groupName) => {
    try {
      await communityService.joinGroup(groupId);
      toast.success(`Joined ${groupName}!`);
    } catch {
      toast.error('Failed to join group');
    }
  };

  const handleFollow = async (userId, name) => {
    try {
      await followUser(userId);
      toast.success(`Following ${name}!`);
    } catch {
      toast.error('Failed to follow user');
    }
  };

  const isLiked = (post) => (post.likes || []).includes(user?._id);
  const likeCount = (post) => (post.likes || []).length;
  const commentCount = (post) => (post.comments || []).length;

  const trending = ['Python Basics', 'Guitar for Beginners', 'UI/UX Masterclass', 'Spanish Immersion', 'Yoga Flow'];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-black text-[#1a2340]">Community</h1>
        <p className="text-gray-500 mt-1">Connect with fellow learners and share your journey</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Feed */}
        <div className="lg:col-span-2 space-y-5">
          {/* Compose */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="ink-card p-5">
            <div className="flex items-start gap-3">
              <Avatar user={user} size="md" />
              <div className="flex-1">
                <textarea
                  rows={3}
                  placeholder="Share an update, ask for advice, or celebrate a milestone..."
                  value={newPost}
                  onChange={e => setNewPost(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border-2 border-transparent focus:border-[#e8472a] outline-none text-sm resize-none transition-all"
                />
                <div className="flex items-center justify-end mt-3">
                  <Button size="sm" onClick={handlePost} loading={isPosting} disabled={!newPost.trim()} icon={<Plus size={14} />}>
                    Post
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Posts */}
          {loading && (
            <div className="space-y-4">
              {[1,2,3].map(i => <div key={i} className="h-48 bg-white rounded-2xl animate-pulse border border-gray-100" />)}
            </div>
          )}

          {!loading && posts.length === 0 && (
            <div className="text-center py-16 ink-card">
              <p className="text-gray-400 font-medium">No posts yet. Be the first to share!</p>
            </div>
          )}

          {!loading && posts.map((post, i) => (
            <motion.div key={post._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className="ink-card p-5">
              <div className="flex items-start gap-3 mb-4">
                <Avatar user={post.author} size="md" />
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-sm text-[#1a2340]">{post.author?.name}</p>
                    <span className="text-xs text-gray-400">@{post.author?.username}</span>
                    <span className="text-xs text-gray-400">·</span>
                    <span className="text-xs text-gray-400">
                      {post.createdAt ? formatDistanceToNow(new Date(post.createdAt), { addSuffix: true }) : ''}
                    </span>
                  </div>
                  {post.author?.occupation && <p className="text-xs text-gray-400">{post.author.occupation}</p>}
                </div>
                {post.author?._id?.toString() === user?._id?.toString() && (
                  <button onClick={() => handleDelete(post._id)}
                    className="p-1.5 rounded-full hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors cursor-pointer">
                    <Trash2 size={15} />
                  </button>
                )}
              </div>

              <p className="text-sm text-gray-700 leading-relaxed mb-4">{post.content}</p>

              {post.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {post.tags.map(tag => (
                    <span key={tag} className="text-xs text-[#e8472a] font-semibold cursor-pointer hover:underline">#{tag}</span>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-1 pt-3 border-t border-gray-100">
                <button onClick={() => handleLike(post._id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${
                    isLiked(post) ? 'text-[#e8472a] bg-[#e8472a]/10' : 'text-gray-500 hover:bg-gray-100'
                  }`}>
                  <Heart size={16} className={isLiked(post) ? 'fill-[#e8472a]' : ''} />
                  {likeCount(post)}
                </button>
                <button className="flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium text-gray-500 hover:bg-gray-100 transition-colors cursor-pointer">
                  <MessageCircle size={16} /> {commentCount(post)}
                </button>
                <button onClick={() => toast.success('Link copied!')}
                  className="flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium text-gray-500 hover:bg-gray-100 transition-colors cursor-pointer ml-auto">
                  <Share2 size={16} /> Share
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Trending */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
            className="ink-card p-5">
            <h3 className="font-black text-[#1a2340] flex items-center gap-2 mb-4">
              <TrendingUp size={18} className="text-[#e8472a]" /> Trending Topics
            </h3>
            <div className="space-y-2">
              {trending.map((topic, i) => (
                <button key={topic} className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer text-left">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-gray-400 w-5">{i + 1}</span>
                    <span className="text-sm font-semibold text-[#1a2340]">{topic}</span>
                  </div>
                  <span className="text-xs text-gray-400">{140 - i * 22} posts</span>
                </button>
              ))}
            </div>
          </motion.div>

          {/* Suggested users */}
          {suggestedUsers.length > 0 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
              className="ink-card p-5">
              <h3 className="font-black text-[#1a2340] flex items-center gap-2 mb-4">
                <Users size={18} className="text-[#e8472a]" /> People to Follow
              </h3>
              <div className="space-y-3">
                {suggestedUsers.map(u => (
                  <div key={u._id} className="flex items-center gap-3">
                    <Avatar user={u} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-xs text-[#1a2340] truncate">{u.name}</p>
                      <p className="text-[10px] text-gray-400 truncate">{u.skillsOffered?.[0]?.name || 'Skill swapper'}</p>
                    </div>
                    <button onClick={() => handleFollow(u._id, u.name)}
                      className="px-3 py-1 text-xs font-bold border-2 border-[#e8472a] text-[#e8472a] rounded-full hover:bg-[#e8472a] hover:text-white transition-all cursor-pointer">
                      Follow
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Community groups */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
            className="ink-card p-5">
            <h3 className="font-black text-[#1a2340] flex items-center gap-2 mb-4">
              <Globe size={18} className="text-[#e8472a]" /> Skill Groups
            </h3>
            {groups.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">No groups yet</p>
            ) : (
              <div className="space-y-2">
                {groups.map(group => (
                  <button key={group._id} onClick={() => handleJoinGroup(group._id, group.name)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-[#F3ECDB] transition-colors cursor-pointer text-left">
                    <span className="text-xl">🌐</span>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-[#1a2340]">{group.name}</p>
                      <p className="text-xs text-gray-400">{group.memberCount?.toLocaleString()} members</p>
                    </div>
                    <span className="text-xs font-bold text-[#e8472a]">Join</span>
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
