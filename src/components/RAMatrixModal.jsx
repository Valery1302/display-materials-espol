export default function RAMatrixModal({ subject, onClose }) {
  if (!subject) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
        <div className="bg-[#0B2545] text-white px-6 py-4 flex items-start justify-between sticky top-0">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-200">
              {subject.faculty} · {subject.degree} · {subject.code}
            </span>
            <h3 className="text-xl font-bold mt-0.5">{subject.name}</h3>
            <p className="text-xs text-slate-300 mt-1">
              Docente responsable: <strong className="text-white">{subject.teacherName}</strong> · Curso Canvas:{' '}
              <span className="font-mono">{subject.canvasCourseId}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-300 hover:text-white bg-white/10 hover:bg-white/20 rounded-lg px-2.5 py-1 text-sm font-semibold cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#0B2545] mb-3">
              Matriz de Resultados de Aprendizaje (RA)
            </h4>
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-100 text-slate-700 text-xs uppercase">
                  <tr>
                    <th className="px-4 py-2.5 w-24">Código</th>
                    <th className="px-4 py-2.5">Descripción del Resultado de Aprendizaje</th>
                    <th className="px-4 py-2.5 w-28 text-center">Nivel</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {subject.ras.map((ra) => (
                    <tr key={ra.code} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-bold text-[#1D4ED8]">{ra.code}</td>
                      <td className="px-4 py-3 text-slate-700">{ra.description}</td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            ra.level === 'Alto'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {ra.level}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#0B2545] mb-3">
              Módulos y Actividades Vinculadas en Canvas LMS
            </h4>
            <div className="space-y-3">
              {subject.canvasModules.map((mod) => (
                <div key={mod.id} className="border border-slate-200 rounded-xl p-4 bg-slate-50/70">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold text-slate-900 text-sm">{mod.title}</p>
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded ${
                        mod.status === 'Publicado'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {mod.status}
                    </span>
                  </div>
                  <ul className="space-y-1.5 mt-2">
                    {mod.activities.map((act) => (
                      <li
                        key={act.id}
                        className="flex flex-wrap items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200 text-xs"
                      >
                        <span className="text-slate-800 font-medium">{act.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600">{act.type}</span>
                          <span className="px-2 py-0.5 rounded bg-blue-100 text-[#1D4ED8] font-bold">
                            {act.alignedRA}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#0B2545] hover:bg-[#133863] text-white text-sm font-semibold cursor-pointer"
          >
            Cerrar detalle
          </button>
        </div>
      </div>
    </div>
  );
}