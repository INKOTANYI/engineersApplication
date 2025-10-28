import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    return (
        <div className="relative min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(35rem_35rem_at_120%_-10%,rgba(30,64,175,0.10),transparent),radial-gradient(30rem_30rem_at_-10%_10%,rgba(37,99,235,0.12),transparent)]"></div>

            <div className="relative z-10 mx-auto flex min-h-screen max-w-5xl flex-col items-center px-4 py-8 sm:justify-center sm:py-10">
                <div className="mb-6 sm:mb-8">
                    <Link href="/" className="flex items-center gap-3">
                        <ApplicationLogo className="h-10 w-10 fill-current text-blue-700" />
                        <span className="text-lg font-semibold text-gray-900">Engineering Market Solution</span>
                    </Link>
                </div>

                <div className="w-full">{children}</div>
            </div>
        </div>
    );
}
