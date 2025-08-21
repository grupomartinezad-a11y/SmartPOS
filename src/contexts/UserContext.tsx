import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth, Profile } from './AuthContext';

interface UserContextType {
  users: Profile[];
  isLoading: boolean;
  inviteUser: (email: string, name: string, role: 'store_manager' | 'cashier') => Promise<{ error: any | null }>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const useUsers = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUsers must be used within a UserProvider');
  }
  return context;
};

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile, session } = useAuth();
  const [users, setUsers] = useState<Profile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (profile?.company_id) {
      setIsLoading(true);
      const fetchUsers = async () => {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('company_id', profile.company_id!);
        
        if (error) {
          console.error('Error fetching users:', error);
        } else {
          setUsers(data || []);
        }
        setIsLoading(false);
      };
      fetchUsers();
    } else if (!profile) {
      setIsLoading(false);
      setUsers([]);
    }
  }, [profile]);

  const inviteUser = useCallback(async (email: string, name: string, role: 'store_manager' | 'cashier') => {
    if (!session || !profile?.company_id) {
      return { error: { message: "Not authenticated or no company found." } };
    }

    try {
      // The redirectTo URL is where the user will be sent after clicking the invite link
      const redirectTo = `${window.location.origin}/update-password`;

      const { data, error } = await supabase.functions.invoke('invite-user', {
        body: {
          email,
          role,
          name,
          company_id: profile.company_id,
          redirectTo, // Pass the redirect URL to the function
        },
      });

      if (error) throw error;
      
      // Optimistically add the user to the list with 'pending' status
      const invitedUserProfile: Profile = {
        id: data.user.id,
        name: name,
        company_id: profile.company_id,
        role: role,
        status: 'pending',
        created_at: new Date().toISOString(),
        avatar_url: null,
      };
      setUsers(prev => [invitedUserProfile, ...prev]);

      return { error: null };
    } catch (error: any) {
      console.error("Error inviting user:", error);
      return { error };
    }
  }, [session, profile]);

  return (
    <UserContext.Provider value={{ users, isLoading, inviteUser }}>
      {children}
    </UserContext.Provider>
  );
};
