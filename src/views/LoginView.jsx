import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { MOCK_USERS } from '../data/mockData';

export default function LoginView() {
  const { loginWithCredentials, quickLogin } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const result = loginWithCredentials(email, password);
    if (!result.ok) {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-between">
      <div className="bg-[#0B2545] text-white py-4 px-6 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#1D4ED8] flex items-center justify-center font-bold">
              DM
            </div>
            <div>
              <span className="font-bold text-base tracking-tight">Display Materials</span>
              <span className="ml-2 text-xs text-blue-200">ESPOL · FIEC</span>
            </div>
          </div>
          <span className="text-xs text-slate-300 hidden sm:inline">
            Control de Acceso Basado en Atribuciones
          </span>
        </div>
      </div>

      <main className="max-w-5xl w-full mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-4">
          <span className="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-blue-100 text-[#0B2545]">
            Acceso Institucional
          </span>
          <h2 className="text-3xl font-extrabold text-[#0B2545] leading-tight">
            Visualización Académica y Resultados de Aprendizaje
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            Consulta asignaturas, matrices de Resultados de Aprendizaje (RA) y actividades vinculadas a
            Canvas LMS según las atribuciones de tu perfil institucional.
          </p>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Acceso rápido con usuarios de demostración
            </p>
            <div className="space-y-2">
              {MOCK_USERS.map((demo) => (
                <div
                  key={demo.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 hover:border-blue-300 bg-slate-50/70 transition"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-900">{demo.name}</p>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          demo.role === 'admin'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {demo.role === 'admin' ? 'Administrador' : 'Profesor'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {demo.email} · Clave: <span className="font-mono">{demo.password}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => quickLogin(demo.id)}
                    className="shrink-0 px-3 py-1.5 rounded-lg bg-[#1D4ED8] hover:bg-blue-800 text-white text-xs font-semibold transition cursor-pointer"
                  >
                    Entrar
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 sm:p-8">
            <h3 className="text-xl font-bold text-[#0B2545]">Iniciar sesión</h3>
            <p className="text-xs text-slate-500 mt-1">
              Ingresa tus credenciales institucionales para acceder a tu panel asignado.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1">
                  Correo institucional
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="usuario@espol.edu.ec"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700 mb-1">
                  Contraseña
                </label>
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-[#0B2545] hover:bg-[#133863] text-white font-semibold text-sm transition cursor-pointer"
              >
                Ingresar a la plataforma
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-slate-100 text-[11px] text-slate-500">
              Sesión protegida por rol: los docentes visualizan únicamente sus cursos asignados y
              planificación académica audita las carreras y matrices RA.
            </div>
          </div>
        </div>
      </main>

      <footer className="py-4 text-center text-xs text-slate-500 border-t border-slate-200 bg-white">
        ESPOL · Facultad de Ingeniería en Electricidad y Computación (FIEC) · Grupo 6
      </footer>
    </div>
  );
}