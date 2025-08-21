import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, User, Shield } from 'lucide-react';
import { useUsers } from '../../contexts/UserContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface InviteUserFormProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InviteUserForm: React.FC<InviteUserFormProps> = ({ isOpen, onClose }) => {
  const { inviteUser } = useUsers();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'store_manager' | 'cashier'>('cashier');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setMessage('');
    
    const { error: inviteError } = await inviteUser(email, name, role);
    
    if (inviteError) {
      setError(inviteError.message || 'Failed to send invitation.');
    } else {
      setMessage(`Invitation sent successfully to ${email}.`);
      // Clear form after a delay
      setTimeout(() => {
        setEmail('');
        setName('');
        setRole('cashier');
        setMessage('');
        onClose();
      }, 2000);
    }
    setIsLoading(false);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="bg-gray-800 rounded-2xl max-w-lg w-full border border-gray-700"
        >
          <div className="flex items-center justify-between p-6 border-b border-gray-700">
            <h3 className="text-xl font-bold text-white">Invite New User</h3>
            <Button variant="ghost" size="sm" onClick={onClose} className="p-2">
              <X className="w-5 h-5" />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <Input
              label="Full Name"
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              icon={<User className="w-4 h-4" />}
              required
            />
            <Input
              label="Email Address"
              type="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<Mail className="w-4 h-4" />}
              required
            />
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Role</label>
              <div className="relative">
                 <Shield className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <select
                  name="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as any)}
                  className="block w-full rounded-lg border border-gray-600 bg-gray-800 text-white pl-10 pr-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                >
                  <option value="cashier">Cashier</option>
                  <option value="store_manager">Store Manager</option>
                </select>
              </div>
            </div>

            {error && <p className="text-sm text-red-400">{error}</p>}
            {message && <p className="text-sm text-green-400">{message}</p>}
          </form>

          <div className="flex justify-end space-x-3 p-6 border-t border-gray-700 bg-gray-800/50">
            <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
            <Button variant="primary" glow type="submit" onClick={handleSubmit} loading={isLoading}>
              {isLoading ? 'Sending...' : 'Send Invitation'}
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
