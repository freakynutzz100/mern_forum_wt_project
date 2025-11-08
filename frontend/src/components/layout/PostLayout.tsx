import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, MessageSquare, Bookmark, Share2, Flag, MoreHorizontal, ArrowBigUp, ArrowBigDown } from 'lucide-react';
import { Post } from '@/types';
import { formatRelativeTime, formatNumber } from '@/utils';
import { cn } from '@/utils';

interface PostLayoutProps {
  post: Post;
  showFullContent?: boolean;
  onVote?: (voteType: 'upvote' | 'downvote' | 'remove') => void;
  onBookmark?: () => void;
  onShare?: () => void;
  onReport?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  className?: string;
}

const PostLayout: React.FC<PostLayoutProps> = ({
  post,
  showFullContent = false,
  onVote,
  onBookmark,
  onShare,
  onReport,
  onEdit,
  onDelete,
  className
}) => {
  const handleVote = (voteType: 'upvote' | 'downvote' | 'remove') => {
    onVote?.(voteType);
  };

  return (
    <article className={cn('card p-6 hover:shadow-medium transition-shadow', className)}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="avatar avatar-sm">
            <img
              src={post.author.profilePicture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author.username}`}
              alt={post.author.username}
              className="rounded-full"
            />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <Link
                to={`/users/${post.author._id}`}
                className="text-sm font-medium text-foreground hover:text-primary-600"
              >
                {post.author.username}
              </Link>
              <span className="text-xs text-secondary-500">•</span>
              <Link
                to={`/communities/${post.community._id}`}
                className="text-xs text-primary-600 hover:text-primary-700 font-medium"
              >
                {post.community.displayName}
              </Link>
              <span className="text-xs text-secondary-500">•</span>
              <span className="text-xs text-secondary-500">
                {formatRelativeTime(post.createdAt)}
              </span>
            </div>
          </div>
        </div>


      </div>

      {/* Content */}
      <div className="mb-4">
        {/* Vote Section */}
        <div className="flex items-start gap-4">
          <div className="flex flex-col items-center">
            <button
              onClick={() => handleVote('upvote')}
              className={cn(
                'p-1 text-secondary-500 hover:text-primary-600 transition-colors',
                post.userVote === 'upvote' && 'text-primary-600'
              )}
            >
              <ArrowBigUp className="h-6 w-6" />
            </button>
            <span className={cn(
              'text-sm font-medium my-1',
              post.userVote === 'upvote' && 'text-primary-600',
              post.userVote === 'downvote' && 'text-red-600'
            )}>
              {formatNumber(post.voteScore)}
            </span>
            <button
              onClick={() => handleVote('downvote')}
              className={cn(
                'p-1 text-secondary-500 hover:text-red-600 transition-colors',
                post.userVote === 'downvote' && 'text-red-600'
              )}
            >
              <ArrowBigDown className="h-6 w-6" />
            </button>
          </div>

          <div className="flex-1">
            <Link to={`/posts/${post._id}`} className="block">
              <h2 className="text-xl font-semibold text-foreground mb-3 hover:text-primary-600 transition-colors">
                {post.title}
              </h2>
            </Link>
            
            <div className="prose prose-sm max-w-none dark:prose-invert">
              {showFullContent ? (
                <div dangerouslySetInnerHTML={{ __html: post.content }} />
              ) : (
                <p className="text-secondary-600 dark:text-secondary-400 line-clamp-3">
                  {post.content}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Images */}
        {post.images && post.images.length > 0 && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
            {post.images.slice(0, 4).map((image, index) => (
              <div key={index} className="relative">
                <img
                  src={image.url}
                  alt={image.caption || `Post image ${index + 1}`}
                  className="w-full h-48 object-cover rounded-lg"
                />
                {image.caption && (
                  <p className="mt-2 text-sm text-secondary-500">{image.caption}</p>
                )}
              </div>
            ))}
            {post.images.length > 4 && (
              <div className="relative">
                <div className="w-full h-48 bg-secondary-100 dark:bg-secondary-800 rounded-lg flex items-center justify-center">
                  <span className="text-sm text-secondary-500">
                    +{post.images.length - 4} more images
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Bottom Actions */}
      <div className="flex items-center justify-end space-x-4 pt-4 border-t border-secondary-200 dark:border-secondary-700">
        <Link
          to={`/posts/${post._id}`}
          className="flex items-center space-x-1 text-secondary-500 hover:text-primary-600 transition-colors"
        >
          <MessageSquare className="h-4 w-4" />
          <span className="text-sm">{formatNumber(post.replyCount)}</span>
        </Link>

        <button
          onClick={onBookmark}
          className={cn(
            'p-2 rounded-lg transition-colors',
            post.isBookmarked
              ? 'text-primary-600 bg-primary-100 dark:bg-primary-900'
              : 'text-secondary-500 hover:bg-secondary-100 dark:hover:bg-secondary-800'
          )}
        >
          <Bookmark className="h-4 w-4" />
        </button>
        
        <button
          onClick={onShare}
          className="p-2 text-secondary-500 hover:bg-secondary-100 dark:hover:bg-secondary-800 rounded-lg transition-colors"
        >
          <Share2 className="h-4 w-4" />
        </button>
        
        <div className="relative">
          <button className="p-2 text-secondary-500 hover:bg-secondary-100 dark:hover:bg-secondary-800 rounded-lg transition-colors">
            <MoreHorizontal className="h-4 w-4" />
          </button>
          {/* Dropdown menu would go here */}
        </div>
      </div>

      {/* Accepted Answer Indicator */}
      {post.acceptedReply && (
        <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-sm font-medium text-green-700 dark:text-green-300">
              This question has an accepted answer
            </span>
          </div>
        </div>
      )}
    </article>
  );
};

export default PostLayout;
