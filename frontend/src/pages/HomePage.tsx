import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Users, TrendingUp, Clock } from 'lucide-react';
import { Post, Community } from '@/types';
import PostLayout from '@/components/layout/PostLayout';
import { formatNumber, cn } from '@/utils';

const HomePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'trending' | 'recent'>('all');

  // Demo data
  const demoPosts: Post[] = [
    {
      _id: '1',
      title: 'How to build a MERN stack application?',
      content: 'I\'m new to web development and want to learn how to build a full-stack application using MongoDB, Express.js, React, and Node.js. Can someone guide me through the process?',
      author: {
        _id: 'user1',
        username: 'john_doe',
        email: 'john@example.com',
        profilePicture: 'https://api.dicebear.com/7.x/avataaars/svg?seed=john',
        isEmailVerified: true,
        reputation: 150,
        badges: [],
        preferences: {
          theme: 'light',
          notifications: {
            email: true,
            push: true
          }
        },
        lastLogin: new Date().toISOString(),
        createdAt: new Date().toISOString()
      },
      community: {
        _id: 'comm1',
        name: 'webdev',
        displayName: 'Web Development',
        description: 'Everything about web development',
        rules: [],
        creator: {
          _id: 'user1',
          username: 'john_doe',
          email: 'john@example.com',
          profilePicture: 'https://api.dicebear.com/7.x/avataaars/svg?seed=john',
          isEmailVerified: true,
          reputation: 150,
          badges: [],
          preferences: {
            theme: 'light',
            notifications: {
              email: true,
              push: true
            }
          },
          lastLogin: new Date().toISOString(),
          createdAt: new Date().toISOString()
        },
        moderators: [],
        members: [],
        memberCount: 1250,
        postCount: 89,
        isPrivate: false,
        isActive: true,
        tags: ['webdev', 'programming', 'javascript'],
        settings: {
          allowPosts: true,
          allowReplies: true,
          allowImages: true,
          requireApproval: false
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      voteScore: 25,
      replyCount: 8,
      isBookmarked: false,
      images: [],
      userVote: null,
      upvotes: [
        { user: 'user1', votedAt: new Date().toISOString() },
        { user: 'user2', votedAt: new Date().toISOString() },
        { user: 'user3', votedAt: new Date().toISOString() }
      ],
      downvotes: [],
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
      updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      bookmarks: []
    },
    {
      _id: '2',
      title: 'Best practices for React state management in 2024',
      content: 'With so many state management solutions available (Redux, Zustand, Context API, etc.), what are the current best practices for managing state in React applications?',
      author: {
        _id: 'user2',
        username: 'sarah_dev',
        email: 'sarah@example.com',
        profilePicture: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah',
        isEmailVerified: true,
        reputation: 320,
        badges: [],
        preferences: {
          theme: 'light',
          notifications: {
            email: true,
            push: true
          }
        },
        lastLogin: new Date().toISOString(),
        createdAt: new Date().toISOString()
      },
      community: {
        _id: 'comm1',
        name: 'webdev',
        displayName: 'Web Development',
        description: 'Everything about web development',
        rules: [],
        creator: {
          _id: 'user1',
          username: 'john_doe',
          email: 'john@example.com',
          profilePicture: 'https://api.dicebear.com/7.x/avataaars/svg?seed=john',
          isEmailVerified: true,
          reputation: 150,
          badges: [],
          preferences: {
            theme: 'light',
            notifications: {
              email: true,
              push: true
            }
          },
          lastLogin: new Date().toISOString(),
          createdAt: new Date().toISOString()
        },
        moderators: [],
        members: [],
        memberCount: 1250,
        postCount: 89,
        isPrivate: false,
        isActive: true,
        tags: ['webdev', 'programming', 'javascript'],
        settings: {
          allowPosts: true,
          allowReplies: true,
          allowImages: true,
          requireApproval: false
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      voteScore: 23,
      replyCount: 12,
      isBookmarked: true,
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
      updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      images: [],
      upvotes: [],
      downvotes: [],
      bookmarks: []
    },
    {
      _id: '3',
      title: 'New TypeScript 5.0 features you should know',
      content: 'TypeScript 5.0 has introduced several exciting new features. Here\'s a comprehensive overview of what\'s new and how you can leverage these features in your projects.',
      author: {
        _id: 'user3',
        username: 'typescript_guru',
        email: 'guru@example.com',
        profilePicture: 'https://api.dicebear.com/7.x/avataaars/svg?seed=typescript',
        isEmailVerified: true,
        reputation: 850,
        badges: [],
        preferences: {
          theme: 'light',
          notifications: {
            email: true,
            push: true
          }
        },
        lastLogin: new Date().toISOString(),
        createdAt: new Date().toISOString()
      },
      community: {
        _id: 'comm2',
        name: 'typescript',
        displayName: 'TypeScript',
        description: 'TypeScript programming language discussions',
        rules: [],
        creator: {
          _id: 'user3',
          username: 'typescript_guru',
          email: 'guru@example.com',
          profilePicture: 'https://api.dicebear.com/7.x/avataaars/svg?seed=typescript',
          isEmailVerified: true,
          reputation: 850,
          badges: [],
          preferences: {
            theme: 'light',
            notifications: {
              email: true,
              push: true
            }
          },
          lastLogin: new Date().toISOString(),
          createdAt: new Date().toISOString()
        },
        moderators: [],
        members: [],
        memberCount: 890,
        postCount: 45,
        isPrivate: false,
        isActive: true,
        tags: ['typescript', 'programming', 'javascript'],
        settings: {
          allowPosts: true,
          allowReplies: true,
          allowImages: true,
          requireApproval: false
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      voteScore: 45,
      replyCount: 6,
      isBookmarked: false,
      createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
      updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      images: [],
      upvotes: [],
      downvotes: [],
      bookmarks: []
    }
  ];

  const demoCommunities: Community[] = [
    {
      _id: 'comm1',
      name: 'webdev',
      displayName: 'Web Development',
      description: 'Everything about web development',
      icon: 'https://api.dicebear.com/7.x/initials/svg?seed=webdev',
      rules: [],
      creator: {
        _id: 'user1',
        username: 'john_doe',
        email: 'john@example.com',
        profilePicture: 'https://api.dicebear.com/7.x/avataaars/svg?seed=john',
        isEmailVerified: true,
        reputation: 150,
        badges: [],
        preferences: {
          theme: 'light',
          notifications: {
            email: true,
            push: true
          }
        },
        lastLogin: new Date().toISOString(),
        createdAt: new Date().toISOString()
      },
      moderators: [],
      members: [],
      memberCount: 1250,
      postCount: 89,
      isPrivate: false,
      isActive: true,
      tags: ['webdev', 'programming', 'javascript'],
      settings: {
        allowPosts: true,
        allowReplies: true,
        allowImages: true,
        requireApproval: false
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      _id: 'comm2',
      name: 'typescript',
      displayName: 'TypeScript',
      description: 'TypeScript programming language discussions',
      icon: 'https://api.dicebear.com/7.x/initials/svg?seed=typescript',
      rules: [],
      creator: {
        _id: 'user3',
        username: 'typescript_guru',
        email: 'guru@example.com',
        profilePicture: 'https://api.dicebear.com/7.x/avataaars/svg?seed=typescript',
        isEmailVerified: true,
        reputation: 850,
        badges: [],
        preferences: {
          theme: 'light',
          notifications: {
            email: true,
            push: true
          }
        },
        lastLogin: new Date().toISOString(),
        createdAt: new Date().toISOString()
      },
      moderators: [],
      members: [],
      memberCount: 890,
      postCount: 45,
      isPrivate: false,
      isActive: true,
      tags: ['typescript', 'programming', 'javascript'],
      settings: {
        allowPosts: true,
        allowReplies: true,
        allowImages: true,
        requireApproval: false
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      _id: 'comm3',
      name: 'react',
      displayName: 'React',
      description: 'React.js library discussions and help',
      icon: 'https://api.dicebear.com/7.x/initials/svg?seed=react',
      rules: [],
      creator: {
        _id: 'user2',
        username: 'sarah_dev',
        email: 'sarah@example.com',
        profilePicture: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah',
        isEmailVerified: true,
        reputation: 320,
        badges: [],
        preferences: {
          theme: 'light',
          notifications: {
            email: true,
            push: true
          }
        },
        lastLogin: new Date().toISOString(),
        createdAt: new Date().toISOString()
      },
      moderators: [],
      members: [],
      memberCount: 2100,
      postCount: 156,
      isPrivate: false,
      isActive: true,
      tags: ['react', 'javascript', 'frontend'],
      settings: {
        allowPosts: true,
        allowReplies: true,
        allowImages: true,
        requireApproval: false
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  // Comment out API calls
  // const { data: postsData, isLoading: postsLoading } = useQuery(
  //   ['posts', activeTab],
  //   () => {
  //     const filters: PostFilters = {
  //       sort: activeTab === 'trending' ? 'trending' : activeTab === 'recent' ? 'newest' : 'newest',
  //       limit: 20
  //     };
  //     return postsService.getPosts(filters);
  //   },
  //   {
  //     keepPreviousData: true,
  //   }
  // );

  // const { data: communitiesData, isLoading: communitiesLoading } = useQuery(
  //   'communities',
  //   () => communitiesService.getCommunities({ limit: 5, sort: 'popular' }),
  //   {
  //     keepPreviousData: true,
  //   }
  // );

  const posts = demoPosts;
  const communities = demoCommunities;
  const postsLoading = false;
  const communitiesLoading = false;

  const tabs = [
    { id: 'all', name: 'All Posts', icon: MessageSquare },
    { id: 'trending', name: 'Trending', icon: TrendingUp },
    { id: 'recent', name: 'Recent', icon: Clock },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-lg p-8 mb-8 text-white">
        <h1 className="text-3xl font-bold mb-4">Welcome to Bolo.com</h1>
        <p className="text-lg opacity-90 mb-6">
          Connect with communities, share knowledge, and learn from others.
        </p>
        <div className="flex flex-wrap gap-4">
          <Link
            to="/communities"
            className="btn btn-secondary p-2"
          >
            <Users className="h-4 w-4 mr-2" />
            Explore Communities
          </Link>
          <Link
            to="/trending"
            className="btn btn-ghost border-white text-white hover:bg-white hover:text-primary-600 p-2"
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            See Trending
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-3">
          {/* Tabs */}
          <div className="flex space-x-1 mb-6 bg-secondary-100 dark:bg-secondary-800 p-1 rounded-lg">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={cn(
                    'flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors',
                    activeTab === tab.id
                      ? 'bg-white dark:bg-secondary-700 text-primary-600 shadow-sm'
                      : 'text-secondary-600 hover:text-secondary-900 dark:text-secondary-400 dark:hover:text-secondary-100'
                  )}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {tab.name}
                </button>
              );
            })}
          </div>

          {/* Posts */}
          {postsLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="card p-6">
                  <div className="animate-pulse">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="skeleton h-10 w-10 rounded-full"></div>
                      <div className="space-y-2">
                        <div className="skeleton h-4 w-32"></div>
                        <div className="skeleton h-3 w-20"></div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="skeleton h-6 w-3/4"></div>
                      <div className="skeleton h-4 w-full"></div>
                      <div className="skeleton h-4 w-2/3"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : posts.length > 0 ? (
            <div className="space-y-4">
              {posts.map((post: Post) => (
                <PostLayout 
                  key={post._id} 
                  post={post} 
                  onVote={(voteType) => {
                    // Voting functionality will be implemented later
                    console.log('Vote:', voteType, 'for post:', post._id);
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <MessageSquare className="h-12 w-12 text-secondary-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-secondary-900 dark:text-secondary-100 mb-2">
                No posts yet
              </h3>
              <p className="text-secondary-600 dark:text-secondary-400">
                Be the first to start a conversation!
              </p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="space-y-6">
            {/* Popular Communities */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">
                Popular Communities
              </h3>
              {communitiesLoading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex items-center space-x-3">
                      <div className="skeleton h-8 w-8 rounded-full"></div>
                      <div className="space-y-1">
                        <div className="skeleton h-4 w-24"></div>
                        <div className="skeleton h-3 w-16"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {communities.map((community: Community) => (
                    <Link
                      key={community._id}
                      to={`/communities/${community._id}`}
                      className="flex items-center space-x-3 p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
                    >
                      <div className="avatar avatar-sm">
                        <img
                          src={community.icon || `https://api.dicebear.com/7.x/initials/svg?seed=${community.name}`}
                          alt={community.displayName}
                          className="rounded-full"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {community.displayName}
                        </p>
                        <p className="text-xs text-secondary-500">
                          {formatNumber(community.memberCount)} members
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Stats */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">
                Quick Stats
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-secondary-600 dark:text-secondary-400">Total Posts</span>
                  <span className="text-sm font-medium text-foreground">
                    {formatNumber(demoPosts.length)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-secondary-600 dark:text-secondary-400">Communities</span>
                  <span className="text-sm font-medium text-foreground">
                    {formatNumber(demoCommunities.length)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};



export default HomePage;
