import { Component } from 'react';
import LucideIcon from './LucideIcon.jsx';

/**
 * Penangkap error render agar satu bagian rusak tidak mengosongkan seluruh halaman.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // Jejak error hanya untuk diagnosis lokal; tidak memengaruhi tampilan.
    if (typeof console !== 'undefined') {
      console.error('Calculus-Lab: kesalahan render', error, info);
    }
  }

  handleReload = () => {
    if (typeof window !== 'undefined') window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="mx-auto my-10 max-w-lg rounded-xl border border-hairline bg-bgCard p-6">
        <div className="flex items-center gap-2.5 text-ink">
          <LucideIcon name="TriangleAlert" size={18} className="text-amberTone" />
          <h2 className="text-base font-semibold">Terjadi kesalahan saat menampilkan bagian ini</h2>
        </div>
        <p className="mt-2 text-sm leading-6 text-inkSoft">
          Coba muat ulang halaman. Progres belajarmu tersimpan di browser ini dan tidak akan hilang.
        </p>
        <button
          type="button"
          onClick={this.handleReload}
          className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-hairlineStrong bg-bgRaised px-3.5 text-sm font-medium text-ink transition-colors duration-150 hover:border-accent/50 hover:text-accent"
        >
          <LucideIcon name="RotateCcw" size={15} />
          Muat ulang halaman
        </button>
      </div>
    );
  }
}
