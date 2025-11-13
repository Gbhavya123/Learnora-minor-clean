import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api';

interface User {
    id: string;
    name: string;
    email: string;
    picture: string;
    role: 'student' | 'admin';
    xp: number;
    level: number;
    streak: number;
    country?: string;
    domain?: string;
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    isAuthenticated: boolean;
    login: (token: string) => Promise<void>;
    logout: () => void;
    refreshUser: () => Promise<void>;
    isProfileComplete: (userData?: User) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();
    const navigate = useNavigate();

    const isProfileComplete = (userData?: User) => {
        const data = userData || user;
        return !!(data && data.country && data.domain);
    };

    const login = async (googleToken: string) => {
        try {
            const response = await api.post('/auth/google', { token: googleToken });
            const { token, user: userData } = response.data;

            if (!token || !userData) {
                throw new Error('Invalid response from server');
            }

            localStorage.setItem('token', token);
            setUser(userData);
            toast({
                title: 'Welcome!',
                description: `Successfully signed in as ${userData.name}`,
            });

            // Small delay to ensure state is updated
            setTimeout(() => {
                // Admins go to admin dashboard, students go to dashboard or profile
                if (userData.role === 'admin') {
                    navigate('/admin');
                } else if (isProfileComplete(userData)) {
                    navigate('/dashboard');
                } else {
                    navigate('/profile');
                }
            }, 100);
        } catch (error: any) {
            console.error('Login error:', error);
            // Handle ApiError or regular Error
            const errorMessage = error.data?.message || error.message || 'Authentication failed. Please check your Google OAuth configuration.';
            toast({
                title: 'Authentication failed',
                description: errorMessage,
                variant: 'destructive',
            });
            // Don't navigate on error - let user try again
        }
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout');
        } catch (error) {
            // Continue with logout even if API call fails
        }
        localStorage.removeItem('token');
        setUser(null);
        navigate('/');
        toast({
            title: 'Logged out',
            description: 'You have been successfully logged out',
        });
    };

    const refreshUser = async () => {
        try {
            const response = await api.get('/auth/me');
            setUser(response.data.user);
        } catch (error) {
            // Handle error silently
        }
    };

    // Check if user is authenticated on mount
    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('token');
            if (token) {
                try {
                    const response = await api.get('/auth/me');
                    setUser(response.data.user);
                } catch (error) {
                    localStorage.removeItem('token');
                    setUser(null);
                }
            }
            setLoading(false);
        };
        checkAuth();
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                isAuthenticated: !!user,
                login,
                logout,
                refreshUser,
                isProfileComplete,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

