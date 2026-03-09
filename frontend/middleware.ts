import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
    const token = request.cookies.get('shopSphere_token')?.value
    const userCookie = request.cookies.get('shopSphere_user')?.value

    const isAuthPage = request.nextUrl.pathname.startsWith('/login') || request.nextUrl.pathname.startsWith('/register')
    const isUserPage = request.nextUrl.pathname.startsWith('/user')
    const isAdminPage = request.nextUrl.pathname.startsWith('/admin')
    const isDashboard = request.nextUrl.pathname === '/dashboard'

    // Redirect /dashboard to role-specific dashboard
    if (isDashboard && token && userCookie) {
        try {
            const user = JSON.parse(decodeURIComponent(userCookie))
            if (user.role === 'admin') {
                return NextResponse.redirect(new URL('/admin/dashboard', request.url))
            } else {
                return NextResponse.redirect(new URL('/user', request.url))
            }
        } catch (e) {
            return NextResponse.redirect(new URL('/login', request.url))
        }
    }

    // If on auth pages (login/register) and logged in, redirect to home
    if (isAuthPage && token) {
        return NextResponse.redirect(new URL('/', request.url))
    }

    // Protect user routes - Users ONLY
    if (isUserPage) {
        if (!token) {
            return NextResponse.redirect(new URL('/login', request.url))
        }

        try {
            if (userCookie) {
                const user = JSON.parse(decodeURIComponent(userCookie))
                // If user is admin, they shouldn't be in the user panel
                if (user.role === 'admin') {
                    console.log('🚫 Admin trying to access user panel, redirecting to admin dashboard')
                    return NextResponse.redirect(new URL('/admin/dashboard', request.url))
                }
            }
        } catch (e) {
            return NextResponse.redirect(new URL('/login', request.url))
        }
    }

    // Protect admin routes - Admins ONLY
    if (isAdminPage) {
        if (!token) {
            return NextResponse.redirect(new URL('/login', request.url))
        }

        try {
            if (userCookie) {
                const user = JSON.parse(decodeURIComponent(userCookie))
                // If user is not admin, they shouldn't be in the admin panel
                if (user.role !== 'admin') {
                    console.log('🚫 Regular user trying to access admin panel, redirecting to user dashboard')
                    return NextResponse.redirect(new URL('/user', request.url))
                }
            } else {
                return NextResponse.redirect(new URL('/login', request.url))
            }
        } catch (e) {
            return NextResponse.redirect(new URL('/login', request.url))
        }
    }

    return NextResponse.next()
}

export const config = {
    matcher: ['/user/:path*', '/admin/:path*', '/dashboard', '/login', '/register'],
}
