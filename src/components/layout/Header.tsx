import React from 'react';
import { motion } from 'framer-motion';
import { Bell, Search, LogOut, Moon, Sun, Menu } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLayout } from '../../contexts/LayoutContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { StoreSelector } from '../stores/StoreSelector';

export const Header: React.FC = () => {
  const { profile, logout } = useAuth();
  const { toggleSidebar } = useLayout();
  const [isDark, setIsDark] = React.useState(true);

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <header className="bg-gray-900/80 backdrop-blur-sm border-b border-gray-800 px-4 sm:px-6 py-3 sticky top-0 z-30">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center">
          {/* Hamburger Menu for Mobile */}
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleSidebar}
            className="lg:hidden mr-2 p-2"
          >
            <Menu className="w-5 h-5" />
          </Button>

          {/* Store Selector */}
          <StoreSelector />
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-2 sm:space-x-4">
          {/* Theme Toggle */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleTheme}
            className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-gray-800"
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </motion.button>

          {/* Notifications */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="relative p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-gray-800"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full flex items-center justify-center">
              <span className="text-xs text-white">3</span>
            </span>
          </motion.button>

          {/* User Menu */}
          <div className="flex items-center space-x-2">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-white">{profile?.name}</p>
              <p className="text-xs text-gray-400 capitalize">{profile?.role?.replace('_', ' ')}</p>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={logout}
              className="p-2"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};
