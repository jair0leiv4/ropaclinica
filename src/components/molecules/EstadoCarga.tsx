interface EstadoCargaProps {
  cargando: boolean;
  error: string | null;
  onReintentar?: () => void;
}

/** Molécula: indicador de carga o mensaje de error con botón "Reintentar" (devuelve null si no aplica). */
export default function EstadoCarga({ cargando, error, onReintentar }: EstadoCargaProps) {
  if (error) {
    return (
      <div className="alert alert-danger text-center" role="alert">
        {error}
        {onReintentar && (
          <button type="button" className="btn btn-sm btn-outline-danger ms-3" onClick={onReintentar}>Reintentar</button>
        )}
      </div>
    );
  }
  if (cargando) {
    return (
      <div className="text-center py-5" role="status">
        <div className="spinner-border text-secondary" aria-hidden="true" />
        <p className="mt-2 text-secondary mb-0">Cargando…</p>
      </div>
    );
  }
  return null;
}
