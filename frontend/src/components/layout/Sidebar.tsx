import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Users, TrendingUp, Clock, Star, Plus } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/utils';

const Sidebar: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  const navigation = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Communities', href: '/communities', icon: Users },
    { name: 'Trending', href: '/trending', icon: TrendingUp },
    { name: 'Recent', href: '/recent', icon: Clock },
  ];

  const isActive = (href: string) => {
    if (href === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(href);
  };

  return (
    <aside className="hidden lg:block w-64 bg-card border-r border-border min-h-screen">
      <div className="p-6">
        <nav className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  'flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                  isActive(item.href)
                    ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300'
                    : 'text-secondary-700 hover:bg-secondary-100 hover:text-secondary-900 dark:text-secondary-300 dark:hover:bg-secondary-800 dark:hover:text-secondary-100'
                )}
              >
                <Icon className="h-5 w-5 mr-3" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {isAuthenticated && (
          <div className="mt-8">
            <div className="px-3 py-2">
              <h3 className="text-xs font-semibold text-secondary-500 uppercase tracking-wider">
                Quick Actions
              </h3>
            </div>
            <nav className="mt-2 space-y-1">
              <Link
                to="/create-community"
                className="flex items-center px-3 py-2 text-sm font-medium text-secondary-700 rounded-lg hover:bg-secondary-100 hover:text-secondary-900 dark:text-secondary-300 dark:hover:bg-secondary-800 dark:hover:text-secondary-100 transition-colors"
              >
                <Plus className="h-5 w-5 mr-3" />
                Create Community
              </Link>
            </nav>
          </div>
        )}

        {/* Popular Communities */}
        <div className="mt-8">
          <div className="px-3 py-2">
            <h3 className="text-xs font-semibold text-secondary-500 uppercase tracking-wider">
              Your Communities
            </h3>
          </div>
          <nav className="mt-2 space-y-1">
            <Link
              to="/communities/tech"
              className="flex items-center px-3 py-2 text-sm text-secondary-700 rounded-lg hover:bg-secondary-100 hover:text-secondary-900 dark:text-secondary-300 dark:hover:bg-secondary-800 dark:hover:text-secondary-100 transition-colors"
            >
              <div className="h-6 w-6 rounded-full bg-blue-500 mr-3 flex items-center justify-center">
                <span className="text-xs font-bold text-white">T</span>
              </div>
              Technology
            </Link>
            <Link
              to="/communities/programming"
              className="flex items-center px-3 py-2 text-sm text-secondary-700 rounded-lg hover:bg-secondary-100 hover:text-secondary-900 dark:text-secondary-300 dark:hover:bg-secondary-800 dark:hover:text-secondary-100 transition-colors"
            >
              <div className="h-6 w-6 rounded-full bg-green-500 mr-3 flex items-center justify-center">
                <span className="text-xs font-bold text-white">P</span>
              </div>
              Programming
            </Link>
            <Link
              to="/communities/design"
              className="flex items-center px-3 py-2 text-sm text-secondary-700 rounded-lg hover:bg-secondary-100 hover:text-secondary-900 dark:text-secondary-300 dark:hover:bg-secondary-800 dark:hover:text-secondary-100 transition-colors"
            >
              <div className="h-6 w-6 rounded-full bg-purple-500 mr-3 flex items-center justify-center">
                <span className="text-xs font-bold text-white">D</span>
              </div>
              Design
            </Link>
          </nav>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
