import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { X, Upload, Users, Lock, Globe } from 'lucide-react';
import { FaImage, FaUsers, FaLock, FaGlobe } from 'react-icons/fa';
import { communitiesService } from '@/services/communities';
import { CreateCommunityData } from '@/types';
import { cn } from '@/utils';
import toast from 'react-hot-toast';

interface CreateCommunityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const CreateCommunityModal: React.FC<CreateCommunityModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [iconPreview, setIconPreview] = useState<string | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [iconFile, setIconFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch
  } = useForm<CreateCommunityData & { rules: string[] }>();

  const isPrivate = watch('isPrivate');

  const handleClose = () => {
    reset();
    setBannerPreview(null);
    setIconPreview(null);
    setBannerFile(null);
    setIconFile(null);
    onClose();
  };

  const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setBannerFile(file);
      const reader = new FileReader();
      reader.onload = () => setBannerPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleIconChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIconFile(file);
      const reader = new FileReader();
      reader.onload = () => setIconPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: CreateCommunityData & { rules: string[] }) => {
    setIsLoading(true);
    try {
      const communityData: CreateCommunityData = {
        name: data.name,
        displayName: data.displayName,
        description: data.description,
        isPrivate: data.isPrivate || false,
        rules: data.rules?.map(rule => ({ title: rule as unknown as string, description: '' })) || []
      };

      await communitiesService.createCommunity(communityData, bannerFile || undefined, iconFile || undefined);
      
      toast.success('Community created successfully!');
      handleClose();
      onSuccess?.();
    } catch (error) {
      console.error('Error creating community:', error);
      toast.error('Failed to create community');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={handleClose} />
      
      <div className="relative bg-white dark:bg-secondary-800 rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-secondary-200 dark:border-secondary-700">
          <h2 className="text-xl font-semibold text-foreground">Create Community</h2>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          {/* Community Name */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Community Name *
            </label>
            <input
              {...register('name', {
                required: 'Community name is required',
                minLength: { value: 2, message: 'Name must be at least 2 characters' },
                maxLength: { value: 50, message: 'Name cannot exceed 50 characters' },
                pattern: {
                  value: /^[a-zA-Z0-9_-]+$/,
                  message: 'Name can only contain letters, numbers, underscores, and hyphens'
                }
              })}
              type="text"
              placeholder="e.g., technology"
              className={cn(
                'input',
                errors.name && 'border-danger-500 focus:ring-danger-500'
              )}
            />
            {errors.name && (
              <p className="mt-1 text-sm text-danger-600">{errors.name.message}</p>
            )}
            <p className="mt-1 text-xs text-secondary-500">
              This will be used in the URL: /communities/technology
            </p>
          </div>

          {/* Display Name */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Display Name *
            </label>
            <input
              {...register('displayName', {
                required: 'Display name is required',
                minLength: { value: 2, message: 'Display name must be at least 2 characters' },
                maxLength: { value: 100, message: 'Display name cannot exceed 100 characters' }
              })}
              type="text"
              placeholder="e.g., Technology"
              className={cn(
                'input',
                errors.displayName && 'border-danger-500 focus:ring-danger-500'
              )}
            />
            {errors.displayName && (
              <p className="mt-1 text-sm text-danger-600">{errors.displayName.message}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Description *
            </label>
            <textarea
              {...register('description', {
                required: 'Description is required',
                minLength: { value: 10, message: 'Description must be at least 10 characters' },
                maxLength: { value: 500, message: 'Description cannot exceed 500 characters' }
              })}
              placeholder="Describe your community..."
              rows={4}
              className={cn(
                'textarea',
                errors.description && 'border-danger-500 focus:ring-danger-500'
              )}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-danger-600">{errors.description.message}</p>
            )}
          </div>

          {/* Privacy Setting */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-3">
              Privacy Setting
            </label>
            <div className="space-y-2">
              <label className="flex items-center space-x-3 p-3 border border-secondary-200 dark:border-secondary-700 rounded-lg cursor-pointer hover:bg-secondary-50 dark:hover:bg-secondary-700">
                <input
                  {...register('isPrivate')}
                  type="radio"
                  value="false"
                  className="text-primary-600"
                />
                <FaGlobe className="h-5 w-5 text-green-500" />
                <div>
                  <p className="font-medium text-foreground">Public</p>
                  <p className="text-sm text-secondary-500">Anyone can view and join</p>
                </div>
              </label>
              
              <label className="flex items-center space-x-3 p-3 border border-secondary-200 dark:border-secondary-700 rounded-lg cursor-pointer hover:bg-secondary-50 dark:hover:bg-secondary-700">
                <input
                  {...register('isPrivate')}
                  type="radio"
                  value="true"
                  className="text-primary-600"
                />
                <FaLock className="h-5 w-5 text-orange-500" />
                <div>
                  <p className="font-medium text-foreground">Private</p>
                  <p className="text-sm text-secondary-500">Only approved members can join</p>
                </div>
              </label>
            </div>
          </div>

          {/* Images */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Banner */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Banner Image
              </label>
              <div className="space-y-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleBannerChange}
                  className="hidden"
                  id="banner-upload"
                />
                <label
                  htmlFor="banner-upload"
                  className="flex items-center justify-center w-full h-32 border-2 border-dashed border-secondary-300 dark:border-secondary-600 rounded-lg cursor-pointer hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors"
                >
                  {bannerPreview ? (
                    <img src={bannerPreview} alt="Banner preview" className="w-full h-full object-cover rounded-lg" />
                  ) : (
                    <div className="text-center">
                      <FaImage className="h-8 w-8 text-secondary-400 mx-auto mb-2" />
                      <p className="text-sm text-secondary-500">Upload banner</p>
                    </div>
                  )}
                </label>
              </div>
            </div>

            {/* Icon */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Community Icon
              </label>
              <div className="space-y-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleIconChange}
                  className="hidden"
                  id="icon-upload"
                />
                <label
                  htmlFor="icon-upload"
                  className="flex items-center justify-center w-32 h-32 border-2 border-dashed border-secondary-300 dark:border-secondary-600 rounded-full cursor-pointer hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors"
                >
                  {iconPreview ? (
                    <img src={iconPreview} alt="Icon preview" className="w-full h-full object-cover rounded-full" />
                  ) : (
                    <div className="text-center">
                      <FaUsers className="h-8 w-8 text-secondary-400" />
                    </div>
                  )}
                </label>
              </div>
            </div>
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
                'Create Community'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateCommunityModal;
