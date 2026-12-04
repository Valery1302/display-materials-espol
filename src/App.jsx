import { AuthProvider, useAuth } from './context/AuthContext';
import { AcademicProvider } from './context/AcademicContext';
import Navbar from './components/Navbar';
import LoginView from './views/LoginView';
import AdminDashboard from './views/AdminDashboard';
import TeacherDashboard from './views/TeacherDashboard';

function AppContent() {
  const { user } = useAuth();

  if (!user) {
    return <LoginView />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1">
        {user.role === 'admin' ? (
          <AdminDashboard user={user} />
        ) : (
          <TeacherDashboard user={user} />
        )}
      </main>
      <footer className="py-4 text-center text-xs text-slate-500 border-t border-slate-200 bg-white">
        Display Materials · ESPOL FIEC · Arquitectura Frontend con Control de Acceso por Rol
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AcademicProvider>
        <AppContent />
      </AcademicProvider>
    </AuthProvider>
  );
}