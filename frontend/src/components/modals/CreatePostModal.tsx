import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { X, Upload, Hash, Image, MessageSquare, Megaphone, HelpCircle } from 'lucide-react';
import { FaImage, FaQuestionCircle, FaComments, FaBullhorn } from 'react-icons/fa';
import { postsService } from '@/services/posts';
import { CreatePostData } from '@/types';
import { cn } from '@/utils';
import toast from 'react-hot-toast';

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  communityId?: string;
  communityName?: string;
}

const CreatePostModal: React.FC<CreatePostModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  communityId,
  communityName
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch
  } = useForm<CreatePostData>();

  const postType = watch('type');

  const handleClose = () => {
    reset();
    setImagePreviews([]);
    setImageFiles([]);
    setTags([]);
    setTagInput('');
    onClose();
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setImageFiles(files);
      const previews = files.map(file => URL.createObjectURL(file));
      setImagePreviews(previews);
    }
  };

  const addTag = () => {
    if (tagInput.trim() && tags.length < 10) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const removeTag = (index: number) => {
    setTags(tags.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: CreatePostData) => {
    if (!communityId) {
      toast.error('Community is required');
      return;
    }

    setIsLoading(true);
    try {
      const postData: CreatePostData = {
        ...data,
        community: communityId,
        tags: tags
      };

      await postsService.createPost(postData, imageFiles);
      
      toast.success('Post created successfully!');
      handleClose();
      onSuccess?.();
    } catch (error) {
      console.error('Error creating post:', error);
      toast.error('Failed to create post');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={handleClose} />
      
      <div className="relative bg-white dark:bg-secondary-800 rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-secondary-200 dark:border-secondary-700">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Create Post</h2>
            {communityName && (
              <p className="text-sm text-secondary-500">in {communityName}</p>
            )}
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          {/* Post Type */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-3">
              Post Type
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { value: 'discussion', label: 'Discussion', icon: FaComments, desc: 'Start a conversation' },
                { value: 'question', label: 'Question', icon: FaQuestionCircle, desc: 'Ask for help' },
                { value: 'announcement', label: 'Announcement', icon: FaBullhorn, desc: 'Share news' },
                { value: 'poll', label: 'Poll', icon: MessageSquare, desc: 'Get opinions' }
              ].map((type) => {
                const Icon = type.icon;
                return (
                  <label
                    key={type.value}
                    className={cn(
                      'flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer transition-colors',
                      postType === type.value
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900'
                        : 'border-secondary-200 dark:border-secondary-700 hover:bg-secondary-50 dark:hover:bg-secondary-700'
                    )}
                  >
                    <input
                      {...register('type')}
                      type="radio"
                      value={type.value}
                      className="sr-only"
                    />
                    <Icon className="h-6 w-6 mb-2 text-primary-600" />
                    <span className="text-sm font-medium text-foreground">{type.label}</span>
                    <span className="text-xs text-secondary-500 text-center">{type.desc}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Title *
            </label>
            <input
              {...register('title', {
                required: 'Title is required',
                minLength: { value: 5, message: 'Title must be at least 5 characters' },
                maxLength: { value: 200, message: 'Title cannot exceed 200 characters' }
              })}
              type="text"
              placeholder="What's on your mind?"
              className={cn(
                'input',
                errors.title && 'border-danger-500 focus:ring-danger-500'
              )}
            />
            {errors.title && (
              <p className="mt-1 text-sm text-danger-600">{errors.title.message}</p>
            )}
          </div>

          {/* Content */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Content *
            </label>
            <textarea
              {...register('content', {
                required: 'Content is required',
                minLength: { value: 10, message: 'Content must be at least 10 characters' },
                maxLength: { value: 10000, message: 'Content cannot exceed 10000 characters' }
              })}
              placeholder="Share your thoughts, ask questions, or start a discussion..."
              rows={8}
              className={cn(
                'textarea',
                errors.content && 'border-danger-500 focus:ring-danger-500'
              )}
            />
            {errors.content && (
              <p className="mt-1 text-sm text-danger-600">{errors.content.message}</p>
            )}
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Tags
            </label>
            <div className="space-y-3">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  placeholder="Add a tag..."
                  className="input flex-1"
                />
                <button
                  type="button"
                  onClick={addTag}
                  className="btn btn-outline"
                  disabled={!tagInput.trim() || tags.length >= 10}
                >
                  <Hash className="h-4 w-4" />
                </button>
              </div>
              
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag, index) => (
                    <span
                      key={index}
                      className="badge badge-primary flex items-center space-x-1"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() => removeTag(index)}
                        className="ml-1 hover:text-danger-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              
              <p className="text-xs text-secondary-500">
                {tags.length}/10 tags. Press Enter to add.
              </p>
            </div>
          </div>

          {/* Images */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Images
            </label>
            <div className="space-y-3">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
                className="hidden"
                id="image-upload"
              />
              <label
                htmlFor="image-upload"
                className="flex items-center justify-center w-full h-32 border-2 border-dashed border-secondary-300 dark:border-secondary-600 rounded-lg cursor-pointer hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors"
              >
                <div className="text-center">
                  <FaImage className="h-8 w-8 text-secondary-400 mx-auto mb-2" />
                  <p className="text-sm text-secondary-500">Upload images (max 5)</p>
                </div>
              </label>
              
              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="relative">
                      <img
                        src={preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setImagePreviews(imagePreviews.filter((_, i) => i !== index));
                          setImageFiles(imageFiles.filter((_, i) => i !== index));
                        }}
                        className="absolute -top-2 -right-2 bg-danger-500 text-white rounded-full p-1 hover:bg-danger-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Anonymous Option */}
          <div className="flex items-center space-x-2">
            <input
              {...register('isAnonymous')}
              type="checkbox"
              id="anonymous"
              className="rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
            />
            <label htmlFor="anonymous" className="text-sm text-foreground">
              Post anonymously
            </label>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-secondary-200 dark:border-secondary-700">
            <button
              type="button"
              onClick={handleClose}
              className="btn btn-outline"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Creating...
                </div>
              ) : (
                'Create Post'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePostModal;
