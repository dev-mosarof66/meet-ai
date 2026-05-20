import { Outlet } from 'react-router'
import { AppSidebar } from '@/components/common/app-sidebar'

function Layout() {
    return (
        <div className="flex min-h-screen bg-background">
            <AppSidebar />
            <main className="flex-1 w-full pb-20 md:pb-0">
                <Outlet />
            </main>
        </div>
    )
}

export default Layout