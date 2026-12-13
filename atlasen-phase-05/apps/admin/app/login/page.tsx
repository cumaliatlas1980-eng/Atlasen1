import Link from 'next/link';
import '../admin.css';
import './login.css';

export default function AdminLoginPage() {
  return <main className="admin-login"><Link className="admin-login-brand" href="/">ATLASEN / OPERATIONS</Link><section><p className="eyebrow">SECURE ACCESS</p><h1>Access is<br /><i>not enabled.</i></h1><p>Yönetici kimlik doğrulama, MFA, kurtarma akışı, oturum yönetimi ve backend RBAC tamamlanmadan giriş formu etkinleştirilmeyecektir.</p><Link href="/">Sistem durumuna dön ↗</Link></section></main>;
}
