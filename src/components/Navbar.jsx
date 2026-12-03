import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="bg-[#0B2545] text-white shadow-md border-b border-blue-900/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#1D4ED8] flex items-center justify-center font-bold text-lg tracking-tight shadow-inner">
            DM
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight">Display Materials</h1>
              <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/20 text-blue-200 border border-blue-400/30">
                ESPOL · FIEC
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Plataforma de Visualización Académica y Resultados de Aprendizaje (RA)
            </p>
          </div>
        </div>

        {user && (
          <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-blue-900">
            <div className="text-left sm:text-right">
              <p className="text-sm font-semibold text-white leading-tight">{user.name}</p>
              <span
                className={`inline-block mt-0.5 text-[11px] font-medium px-2 py-0.5 rounded-full ${
                  user.role === 'admin'
                    ? 'bg-amber-400/20 text-amber-200 border border-amber-400/30'
                    : 'bg-emerald-400/20 text-emerald-200 border border-emerald-400/30'
                }`}
              >
                {user.roleLabel}
              </span>
            </div>

            <button
              onClick={logout}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/15 transition cursor-pointer"
            >
              Cerrar sesión
            </button>
          </div>
        )}
      </div>
    </header>
  );
}