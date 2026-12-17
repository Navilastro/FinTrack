import { useEffect, useState } from 'react';

export default function DeleteConfirmModal({ asset, onCancel, onConfirm }) {
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setDeleting(false);
    setError('');
  }, [asset]);

  if (!asset) return null;

  async function handleConfirm() {
    setError('');
    setDeleting(true);
    try {
      await onConfirm(asset);
    } catch (err) {
      setError(err.message || 'Failed to delete asset');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="modal d-block ft-modal-backdrop" tabIndex="-1" role="dialog" aria-modal="true">
      <div className="modal-dialog modal-sm modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded-4">
          <div className="modal-header border-0 pb-0 px-4 pt-4">
            <h6 className="modal-title fw-bold">Remove Asset</h6>
            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={onCancel}
              disabled={deleting}
            ></button>
          </div>
          <div className="modal-body px-4 pt-2 pb-3">
            {error && (
              <div className="alert alert-danger py-2 px-3 small mb-2" role="alert">
                {error}
              </div>
            )}
            <p className="small text-muted mb-0">
              Are you sure you want to delete <strong className="text-dark">{asset.asset_name} ({asset.symbol})</strong> from your portfolio?
            </p>
          </div>
          <div className="modal-footer border-0 px-4 pb-4 pt-0">
            <button
              type="button"
              className="btn btn-sm btn-light border"
              onClick={onCancel}
              disabled={deleting}
            >
              Cancel
            </button>
            <button type="button" className="btn btn-sm btn-danger" onClick={handleConfirm} disabled={deleting}>
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
