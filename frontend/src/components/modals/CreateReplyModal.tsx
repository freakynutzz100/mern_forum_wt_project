import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { X, Upload, Image } from 'lucide-react';
import { FaImage } from 'react-icons/fa';
import { repliesService } from '@/services/replies';
import { CreateReplyData } from '@/types';
import { cn } from '@/utils';
import toast from 'react-hot-toast';

interface CreateReplyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  postId: string;
  parentReplyId?: string;
  postTitle?: string;
}

const CreateReplyModal: React.FC<CreateReplyModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  postId,
  parentReplyId,
  postTitle
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<CreateReplyData>();

  const handleClose = () => {
    reset();
    setImagePreviews([]);
    setImageFiles([]);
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

  const onSubmit = async (data: CreateReplyData) => {
    setIsLoading(true);
    try {
      const replyData: CreateReplyData = {
        ...data,
        post: postId,
        parentReply: parentReplyId
      };

      await repliesService.createReply(replyData, imageFiles);
      
      toast.success('Reply posted successfully!');
      handleClose();
      onSuccess?.();
    } catch (error) {
      console.error('Error creating reply:', error);
      toast.error('Failed to post reply');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={handleClose} />
      
      <div className="relative bg-white dark:bg-secondary-800 rounded-lg shadow-xl max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-secondary-200 dark:border-secondary-700">
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              {parentReplyId ? 'Reply to Comment' : 'Reply to Post'}
            </h2>
            {postTitle && (
              <p className="text-sm text-secondary-500">in "{postTitle}"</p>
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
          {/* Content */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Your Reply *
            </label>
            <textarea
              {...register('content', {
                required: 'Reply content is required',
                minLength: { value: 1, message: 'Reply cannot be empty' },
                maxLength: { value: 5000, message: 'Reply cannot exceed 5000 characters' }
              })}
              placeholder="Share your thoughts..."
              rows={6}
              className={cn(
                'textarea',
                errors.content && 'border-danger-500 focus:ring-danger-500'
              )}
            />
            {errors.content && (
              <p className="mt-1 text-sm text-danger-600">{errors.content.message}</p>
            )}
            <p className="mt-1 text-xs text-secondary-500">
              You can use @username to mention someone
            </p>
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
                className="flex items-center justify-center w-full h-24 border-2 border-dashed border-secondary-300 dark:border-secondary-600 rounded-lg cursor-pointer hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors"
              >
                <div className="text-center">
                  <FaImage className="h-6 w-6 text-secondary-400 mx-auto mb-1" />
                  <p className="text-sm text-secondary-500">Upload images (max 3)</p>
                </div>
              </label>
              
              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-3 gap-3">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="relative">
                      <img
                        src={preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-20 object-cover rounded-lg"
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
              Reply anonymously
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
                  Posting...
                </div>
              ) : (
                'Post Reply'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateReplyModal;
