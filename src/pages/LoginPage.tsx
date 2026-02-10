import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Loader2, CheckCircle } from 'lucide-react';

export function LoginPage() {
    const { signInWithGoogle, signInWithEmail } = useAuth();
    const [email, setEmail] = useState('');
    const [sending, setSending] = useState(false);
    const [magicLinkSent, setMagicLinkSent] = useState(false);
    const [error, setError] = useState('');

    const handleEmailLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) return;
        setError('');
        setSending(true);
        const result = await signInWithEmail(email);
        setSending(false);
        if (result.error) {
            setError(result.error);
        } else {
            setMagicLinkSent(true);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Logo + Title */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-white text-xl font-bold shadow-lg shadow-primary-500/25 mb-5">
                        360
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">360 Coordinates</h1>
                    <p className="text-sm text-gray-500 mt-1">Task Manager · Sign in to continue</p>
                </div>

                {/* Card */}
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
                    {magicLinkSent ? (
                        <div className="text-center py-4">
                            <CheckCircle size={48} className="mx-auto text-success-500 mb-4" />
                            <h2 className="text-lg font-semibold text-gray-900 mb-2">Check your email</h2>
                            <p className="text-sm text-gray-500 mb-4">
                                We sent a magic link to <strong className="text-gray-700">{email}</strong>.
                                <br />Click the link in the email to sign in.
                            </p>
                            <button
                                onClick={() => { setMagicLinkSent(false); setEmail(''); }}
                                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                            >
                                Use a different email
                            </button>
                        </div>
                    ) : (
                        <>
                            {/* Google Sign In */}
                            <button
                                onClick={signInWithGoogle}
                                className="w-full flex items-center justify-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all shadow-sm"
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                </svg>
                                Continue with Google
                            </button>

                            {/* Divider */}
                            <div className="relative my-6">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-gray-200"></div>
                                </div>
                                <div className="relative flex justify-center text-xs">
                                    <span className="bg-white px-3 text-gray-400 font-medium">OR</span>
                                </div>
                            </div>

                            {/* Email Magic Link */}
                            <form onSubmit={handleEmailLogin} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                                        Email address
                                    </label>
                                    <div className="relative">
                                        <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="you@company.com"
                                            required
                                            className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-colors"
                                        />
                                    </div>
                                </div>

                                {error && (
                                    <p className="text-sm text-danger-600 bg-danger-50 px-3 py-2 rounded-lg">
                                        {error}
                                    </p>
                                )}

                                <button
                                    type="submit"
                                    disabled={sending || !email}
                                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-primary-500 rounded-xl hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                                >
                                    {sending ? (
                                        <>
                                            <Loader2 size={16} className="animate-spin" />
                                            Sending magic link...
                                        </>
                                    ) : (
                                        'Send Magic Link'
                                    )}
                                </button>
                            </form>

                            <p className="text-xs text-gray-400 text-center mt-5">
                                No password needed. We'll send a secure login link to your email.
                            </p>
                        </>
                    )}
                </div>

                {/* Footer */}
                <p className="text-xs text-gray-400 text-center mt-6">
                    360 Coordinates Task Manager · Built for your team
                </p>
            </div>
        </div>
    );
}
