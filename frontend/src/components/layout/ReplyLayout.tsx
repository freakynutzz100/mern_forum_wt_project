import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, MessageSquare, CheckCircle, Flag, MoreHorizontal } from 'lucide-react';
import { FaThumbsUp, FaThumbsDown, FaCheckCircle, FaFlag, FaEllipsisH } from 'react-icons/fa';
import { Reply } from '@/types';
import { formatRelativeTime, formatNumber } from '@/utils';
import { cn } from '@/utils';

interface ReplyLayoutProps {
  reply: Reply;
  showFullContent?: boolean;
  onVote?: (voteType: 'upvote' | 'downvote' | 'remove') => void;
  onAccept?: () => void;
  onReport?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onReply?: () => void;
  isNested?: boolean;
  className?: string;
}

const ReplyLayout: React.FC<ReplyLayoutProps> = ({
  reply,
  showFullContent = false,
  onVote,
  onAccept,
  onReport,
  onEdit,
  onDelete,
  onReply,
  isNested = false,
  className
}) => {
  const handleVote = (voteType: 'upvote' | 'downvote' | 'remove') => {
    onVote?.(voteType);
  };

  const getVoteButtonClass = (type: 'upvote' | 'downvote') => {
    const isActive = reply.userVote === type;
    return cn(
      'flex items-center space-x-1 px-2 py-1 rounded transition-colors',
      isActive
        ? type === 'upvote'
          ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
          : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
        : 'text-secondary-500 hover:bg-secondary-100 dark:hover:bg-secondary-800'
    );
  };

  return (
    <div className={cn(
      'border-l-2 border-secondary-200 dark:border-secondary-700 pl-4',
      isNested && 'ml-6',
      reply.isAccepted && 'border-l-green-500 bg-green-50 dark:bg-green-900/10',
      className
    )}>
      <div className="card p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-3">
            <div className="avatar avatar-sm">
              <img
                src={reply.author.profilePicture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${reply.author.username}`}
                alt={reply.author.username}
                className="rounded-full"
              />
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <Link
                  to={`/users/${reply.author._id}`}
                  className="text-sm font-medium text-foreground hover:text-primary-600"
                >
                  {reply.isAnonymous ? 'Anonymous' : reply.author.username}
                </Link>
                <span className="text-xs text-secondary-500">•</span>
                <span className="text-xs text-secondary-500">
                  {formatRelativeTime(reply.createdAt)}
                </span>
                
                {reply.isAccepted && (
                  <>
                    <span className="text-xs text-secondary-500">•</span>
                    <div className="flex items-center space-x-1 text-green-600">
                      <FaCheckCircle className="h-3 w-3" />
                      <span className="text-xs font-medium">Accepted Answer</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Actions Menu */}
          <div className="flex items-center space-x-1">
            {onAccept && !reply.isAccepted && (
              <button
                onClick={onAccept}
                className="p-1 text-secondary-500 hover:text-green-600 hover:bg-green-100 dark:hover:bg-green-900 rounded transition-colors"
                title="Accept this answer"
              >
                <FaCheckCircle className="h-4 w-4" />
              </button>
            )}
            
            <button
              onClick={onReport}
              className="p-1 text-secondary-500 hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-900 rounded transition-colors"
              title="Report this reply"
            >
              <FaFlag className="h-4 w-4" />
            </button>
            
            <div className="relative">
              <button className="p-1 text-secondary-500 hover:bg-secondary-100 dark:hover:bg-secondary-800 rounded transition-colors">
                <FaEllipsisH className="h-4 w-4" />
              </button>
              {/* Dropdown menu would go here */}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="mb-4">
          <div className="prose prose-sm max-w-none dark:prose-invert">
            {showFullContent ? (
              <div dangerouslySetInnerHTML={{ __html: reply.content }} />
            ) : (
              <p className="text-secondary-600 dark:text-secondary-400">
                {reply.content}
              </p>
            )}
          </div>

          {/* Images */}
          {reply.images && reply.images.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              {reply.images.map((image, index) => (
                <div key={index} className="relative">
                  <img
                    src={image.url}
                    alt={image.caption || `Reply image ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                  {image.caption && (
                    <p className="mt-1 text-xs text-secondary-500">{image.caption}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Mentions */}
          {reply.mentions && reply.mentions.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {reply.mentions.map((mention) => (
                <Link
                  key={mention._id}
                  to={`/users/${mention._id}`}
                  className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                >
                  @{mention.username}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-secondary-200 dark:border-secondary-700">
          {/* Vote Section */}
          <div className="flex items-center space-x-1">
            <button
              onClick={() => handleVote('upvote')}
              className={getVoteButtonClass('upvote')}
            >
              <FaThumbsUp className="h-3 w-3" />
              <span className="text-xs">{formatNumber(reply.voteScore)}</span>
            </button>
            
            <button
              onClick={() => handleVote('downvote')}
              className={getVoteButtonClass('downvote')}
            >
              <FaThumbsDown className="h-3 w-3" />
            </button>
          </div>

          {/* Other Actions */}
          <div className="flex items-center space-x-4">
            {onReply && (
              <button
                onClick={onReply}
                className="flex items-center space-x-1 text-secondary-500 hover:text-primary-600 transition-colors"
              >
                <MessageSquare className="h-3 w-3" />
                <span className="text-xs">Reply</span>
              </button>
            )}
            
            {reply.replyCount > 0 && (
              <div className="flex items-center space-x-1 text-secondary-500">
                <MessageSquare className="h-3 w-3" />
                <span className="text-xs">{formatNumber(reply.replyCount)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Nested Replies */}
        {reply.replies && reply.replies.length > 0 && (
          <div className="mt-4 space-y-3">
            {reply.replies.map((nestedReply) => (
              <ReplyLayout
                key={nestedReply._id}
                reply={nestedReply}
                onVote={onVote}
                onAccept={onAccept}
                onReport={onReport}
                onEdit={onEdit}
                onDelete={onDelete}
                onReply={onReply}
                isNested={true}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReplyLayout;
