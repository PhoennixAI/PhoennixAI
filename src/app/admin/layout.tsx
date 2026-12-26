import type { Metadata } from 'next';
import '@/styles/admin.css';
import { AdminToastProvider } from '@/components/admin/AdminToastProvider';

export const metadata: Metadata = {
  title: 'Admin Control Plane | PhoennixAI CMS',
  robots: {
    index: false,
    follow: false,
  },
};

const FOUC_THEME_SCRIPT = `
try {
  var pref = localStorage.getItem("phoennix_admin_theme");
  var scheme = pref === "light" || pref === "dark" ? pref : "light dark";
  var meta = document.querySelector('meta[name="color-scheme"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "color-scheme";
    document.head.appendChild(meta);
  }
  meta.content = scheme;
  var shell = document.querySelector(".admin-shell");
  if (shell) {
    shell.setAttribute("data-admin-theme", pref === "light" || pref === "dark" ? pref : "system");
  }
} catch (e) {}
`.trim();

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-shell" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: FOUC_THEME_SCRIPT }} />
      <AdminToastProvider>{children}</AdminToastProvider>
    </div>
  );
}
