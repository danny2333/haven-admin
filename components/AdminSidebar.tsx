"use client"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"

const NAV = [
  { href: "/admin",             label: "Dashboard",     icon: "◈" },
  { href: "/admin/users",        label: "Users",          icon: "👥" },
  { href: "/admin/waitlist",     label: "Waitlist",       icon: "🕊️", countKey: "waitlist" },
  { href: "/admin/codes",        label: "Invite Codes",   icon: "🎟️" },
  { href: "/admin/requests",     label: "Code Requests",  icon: "📬", countKey: "requests" },
  { href: "/admin/posts",        label: "Posts",          icon: "🌸" },
  { href: "/admin/dailies",      label: "Stories",        icon: "☀️" },
  { href: "/admin/blooms",       label: "Peeks",          icon: "🎬" },
  { href: "/admin/music",        label: "Music",          icon: "🎵" },
  { href: "/admin/journal",      label: "Journal",        icon: "📓" },
  { href: "/admin/communities",  label: "Communities",    icon: "🏘️" },
  { href: "/admin/reports",      label: "Reports",        icon: "🚨", countKey: "reports" },
  { href: "/admin/crashes",      label: "Crashes",        icon: "💥", countKey: "crashes" },
  { href: "/admin/analytics",    label: "Analytics",      icon: "📊" },
  { href: "/admin/activity",     label: "Activity",       icon: "📶" },
  { href: "/admin/feed-health",  label: "Feed Health",    icon: "🧭" },
  { href: "/admin/referrals",    label: "Referrals",      icon: "🏆" },
  { href: "/admin/ambassadors",  label: "Ambassadors",    icon: "🎓" },
  { href: "/admin/broadcast",    label: "Broadcast DM",   icon: "💌" },
  { href: "/admin/announcements",label: "Announcements",  icon: "📣" },
  { href: "/admin/settings",       label: "Settings",      icon: "⚙️" },
  { href: "/admin/system-health",  label: "System Health", icon: "🩺" },
]

type Counts = { waitlist: number; requests: number; reports: number; crashes: number }

export default function AdminSidebar({ counts }: { counts: Counts }) {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    await fetch("/api/logout", { method: "POST" })
    router.push("/login")
    router.refresh()
  }

  return (
    <aside className="w-56 bg-[#141414] border-r border-[#1f1f1f] flex flex-col fixed h-full">
      <div className="px-6 py-6 border-b border-[#1f1f1f]">
        <h1 className="text-2xl font-black text-[#e378ac] italic">haven</h1>
        <p className="text-xs text-gray-500 mt-0.5">admin</p>
      </div>

      <nav className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
        {NAV.map(item => {
          const active = pathname === item.href
          const badge = item.countKey ? counts[item.countKey as keyof Counts] : 0
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                active
                  ? "bg-[#e378ac]/10 text-[#e378ac]"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <span>{item.icon}</span>
              <span className="flex-1">{item.label}</span>
              {badge > 0 && !active && (
                <span className="bg-red-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-tight">
                  {badge > 99 ? "99+" : badge}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      <div className="px-3 py-4 border-t border-[#1f1f1f]">
        <button
          onClick={handleLogout}
          className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-gray-500 hover:text-red-400 hover:bg-red-400/5 transition"
        >
          Sign out
        </button>
      </div>
    </aside>
  )
}
