<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        <title inertia>{{ config('app.name', 'Laravel') }}</title>

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap" rel="stylesheet" />

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite('resources/js/app.jsx')
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
        @if (env('FRESHCHAT_TOKEN'))
        <script>
            window.addEventListener('load', function () {
                try {
                    var s = document.createElement('script');
                    s.async = true;
                    s.src = 'https://wchat.freshchat.com/js/widget.js';
                    s.onload = function () {
                        if (window.fcWidget && typeof window.fcWidget.init === 'function') {
                            window.fcWidget.init({
                                token: '{{ env('FRESHCHAT_TOKEN') }}',
                                host: 'https://wchat.freshchat.com'
                            });
                            @auth
                            try {
                                window.fcWidget.user.setProperties({
                                    firstName: @json(auth()->user()->first_name ?? auth()->user()->name ?? ''),
                                    lastName: @json(auth()->user()->last_name ?? ''),
                                    email: @json(auth()->user()->email ?? ''),
                                    externalId: @json(auth()->id()),
                                });
                            } catch (e) {}
                            @endauth
                        }
                    };
                    document.head.appendChild(s);
                } catch (e) {}
            });
        </script>
        @endif
    </body>
</html>
