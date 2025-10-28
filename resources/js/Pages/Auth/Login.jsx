import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('login'), {
            replace: true,
            preserveScroll: true,
            onFinish: () => reset('password'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Log in" />

            <div className="mx-auto w-full max-w-6xl overflow-hidden rounded-3xl shadow-2xl">
                <div className="grid grid-cols-1 lg:grid-cols-2">
                    <div
                        className="relative hidden min-h-[560px] lg:block"
                        style={{
                            backgroundImage: "linear-gradient(rgba(30,58,138,0.35), rgba(29,78,216,0.35)), url('/images/image8.jpg')",
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            backgroundColor: '#1E3A8A',
                            filter: 'saturate(1.05) contrast(1.02)'
                        }}
                    >
                        <div className="absolute inset-0 flex items-center justify-center p-6">
                            <div className="rounded-2xl bg-white/90 px-6 py-4 text-center shadow-xl">
                                <h2 className="text-xl font-semibold text-blue-900">Engineering Market Solution</h2>
                                <p className="text-sm text-blue-700">Connect talent with engineering opportunities</p>
                            </div>
                        </div>
                    </div>
                    <div className="relative flex min-h-[560px] items-center justify-center bg-blue-50 p-4 sm:p-8">
                        <div className="w-full max-w-md rounded-3xl border border-blue-100 bg-white p-6 shadow-2xl ring-1 ring-blue-100 transition-all duration-300 sm:p-8">
                            <div className="mb-6 flex rounded-lg bg-white p-1 text-sm font-medium shadow-sm">
                                <div className="flex-1 rounded-md bg-blue-700 px-4 py-2 text-center text-white">Login</div>
                                <Link href={route('register')} className="flex-1 rounded-md px-4 py-2 text-center text-gray-700 hover:text-gray-900">Register</Link>
                            </div>

                            {status && (
                                <div className="mb-4 rounded-md border border-blue-200 bg-blue-50 p-3 text-sm font-medium text-blue-700">{status}</div>
                            )}

                            <h1 className="mb-1 text-center text-2xl font-semibold text-gray-900">Login</h1>
                            <p className="mb-6 text-center text-sm text-gray-500">Enter your credentials to continue</p>

                            <form onSubmit={submit} className="space-y-4">
                                <div>
                                    <InputLabel htmlFor="email" value="Email" />
                                    <TextInput
                                        id="email"
                                        type="email"
                                        name="email"
                                        value={data.email}
                                        className="mt-1 block h-11 w-full rounded-full shadow-sm transition-all duration-200 focus:shadow-md"
                                        autoComplete="username"
                                        isFocused={true}
                                        onChange={(e) => setData('email', e.target.value)}
                                    />
                                    <InputError message={errors.email} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="password" value="Password" />
                                    <TextInput
                                        id="password"
                                        type="password"
                                        name="password"
                                        value={data.password}
                                        className="mt-1 block h-11 w-full rounded-full shadow-sm transition-all duration-200 focus:shadow-md"
                                        autoComplete="current-password"
                                        onChange={(e) => setData('password', e.target.value)}
                                    />
                                    <InputError message={errors.password} className="mt-2" />
                                </div>

                                <div className="flex items-center justify-between">
                                    <label className="flex items-center">
                                        <Checkbox
                                            name="remember"
                                            checked={data.remember}
                                            onChange={(e) => setData('remember', e.target.checked)}
                                        />
                                        <span className="ms-2 text-xs uppercase tracking-wider text-gray-400">Remember me</span>
                                    </label>
                                    {canResetPassword && (
                                        <Link href={route('password.request')} className="text-sm font-medium text-teal-600 hover:text-teal-700">Forgot password?</Link>
                                    )}
                                </div>

                                <PrimaryButton className="mt-2 w-full justify-center rounded-full py-3 shadow hover:shadow-md" disabled={processing}>
                                    {processing ? 'Signing in…' : 'Sign in'}
                                </PrimaryButton>

                                <div className="text-center text-sm text-gray-600">
                                    Don’t have an account?{' '}
                                    <Link href={route('register')} className="font-medium text-blue-700 hover:text-blue-800">Register</Link>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </GuestLayout>
    );
}

