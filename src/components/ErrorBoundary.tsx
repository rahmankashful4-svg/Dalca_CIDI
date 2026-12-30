import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Berlaku ralat luar jangka.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#042117] text-[#F7F5F0] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#062C1E] border border-[#C89D3C]/30 p-8 rounded-lg">
            <h2 className="font-display text-2xl text-[#E3BF68] mb-3">
              Ralat Sistem Sementara
            </h2>
            <p className="text-sm text-[#F7F5F0]/80 leading-relaxed mb-6">
              Paparan ini mengalami gangguan teknikal. Sila muat semula halaman atau hubungi kami terus di WhatsApp 60125444746.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-medium bg-[#8F1D21] text-white rounded hover:bg-[#A62429] transition-colors cursor-pointer"
            >
              Muat Semula Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
